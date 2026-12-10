/* On-page assistant: answers questions about the portfolio.
   1. Retrieval: a small BM25 search over assets/kb.json (facts generated from src/content.mjs).
   2. Generation (optional): Qwen2.5 0.5B running in the visitor's browser through WebLLM + WebGPU.
      It only sees the retrieved facts and is told to answer from them alone.
   Without WebGPU, or before the model is loaded, it answers by showing the matching facts. */
(() => {
  'use strict';
  const box = document.querySelector('.ask');
  if (!box) return;
  const $ = (s, r = document) => r.querySelector(s);
  const data = JSON.parse($('#site-data').textContent);
  const L = data.i18n.ask, pageLang = data.lang;
  const WEBLLM = 'https://cdn.jsdelivr.net/npm/@mlc-ai/web-llm@0.2.89/+esm';
  const workerUrl = new URL('llm-worker.js', document.currentScript.src);
  const kbUrl = new URL('kb.json', document.currentScript.src);

  const fab = $('.ask-fab', box), panel = $('.ask-panel', box), log = $('.ask-log', box);
  const form = $('.ask-form', box), input = $('input', form), sendBtn = $('button', form);
  const mode = $('.ask-mode span', box), modeDot = $('.ask-mode i', box), sugg = $('.ask-sugg', box);

  /* ---------- Retrieval ---------- */
  const STOP = new Set(('a an and are as at be by can could did do does for from has have how i in is it its me my of on or roua s she that the this to was what when where which who why will with you your ' +
    'au aux avec ce ces cette dans de des du elle en est et il je la le les leur mais me mes mon ne nous on ou par pas pour qu que quel quelle quelles quels qui sa se ses son sur ta te tes ton un une vous y a été fait').split(' '));
  // A few bridges between how people ask and how the site words things.
  const SYN = {
    study: 'msc bsc universite university education', studied: 'msc bsc universite university education', degree: 'msc bsc', university: 'universite msc bsc', school: 'msc bsc universite', education: 'msc bsc universite',
    etudie: 'msc bsc universite', etudes: 'msc bsc universite', diplome: 'msc bsc', formation: 'msc bsc universite',
    resume: 'cv', cv: 'cv contact', hire: 'contact email', reach: 'contact email phone', call: 'phone', telephone: 'phone telephone', phone: 'phone', email: 'email contact', joindre: 'contact email telephone', contacter: 'contact email telephone',
    job: 'intern engineer experience', jobs: 'intern engineer experience', worked: 'intern engineer', work: 'intern engineer', career: 'intern engineer', current: 'present now', now: 'present',
    travaille: 'stagiaire ingenieure', poste: 'stagiaire ingenieure', actuellement: 'aujourd',
    speak: 'languages english french arabic dutch', languages: 'english french arabic dutch', langues: 'anglais francais arabe neerlandais', parle: 'anglais francais arabe neerlandais',
    llm: 'llm llms rag', rag: 'rag llm', agents: 'agent multi', ai: 'ai ia llm', ia: 'ia ai llm',
  };
  const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/c\+\+/g, ' cpp ').replace(/c#/g, ' csharp ');
  const stem = (w) => (w.length > 4 && w.endsWith('s') ? w.slice(0, -1) : w);
  const tokens = (s) => norm(s).split(/[^a-z0-9]+/).filter((w) => w && !STOP.has(w)).map(stem);
  const expand = (ts) => ts.flatMap((w) => (SYN[w] ? [w, ...tokens(SYN[w])] : [w]));

  const kbs = {};
  let kbPromise = null;
  const loadKb = () => kbPromise || (kbPromise = fetch(kbUrl).then((r) => r.json()).then((raw) => {
    for (const lang of Object.keys(raw)) {
      const docs = raw[lang].map((c) => { const tt = tokens(c.t); return { ...c, toks: [...tt, ...tt, ...tokens(c.x)] }; });
      const df = new Map();
      docs.forEach((d) => new Set(d.toks).forEach((w) => df.set(w, (df.get(w) || 0) + 1)));
      const avg = docs.reduce((s, d) => s + d.toks.length, 0) / docs.length;
      kbs[lang] = { docs, df, avg, n: docs.length };
    }
  }));
  const kbFetch = loadKb; // started on first open
  const KIND_W = { ov: 1.3, exp: 1.35, proj: 1.2, skill: 0.65 };
  // Broad questions ("tell me her skills", "projets ?") go straight to the overview entries.
  const TOPIC = {
    skill: 'skills', competence: 'skills', stack: 'skills', tool: 'skills', toolkit: 'skills', tech: 'skills', technologie: 'skills', know: 'skills', expertise: 'skills', outil: 'skills',
    experience: 'exp', job: 'exp', work: 'exp', career: 'exp', background: 'exp', employment: 'exp', parcours: 'exp', poste: 'exp', emploi: 'exp', travail: 'exp', carriere: 'exp',
    project: 'proj', projet: 'proj', portfolio: 'proj', built: 'proj', realisation: 'proj',
    education: 'edu', study: 'edu', studied: 'edu', studie: 'edu', degree: 'edu', diploma: 'edu', school: 'edu', university: 'edu', formation: 'edu', etude: 'edu', etudie: 'edu', diplome: 'edu', universite: 'edu',
  };
  const FILLER = new Set('tell list all give show about her hers overview summary main key some kind type sort describe explain more other please pls much many liste tout toute tous toutes montre parle dis donne quoi ses son sont etait resume principal principale principaux autre'.split(' '));
  function overview(q, kb) {
    const ts = tokens(q).filter((w) => w.length > 2);
    if (!ts.length || ts.some((w) => !TOPIC[w] && !FILLER.has(w))) return null;
    const gs = [...new Set(ts.map((w) => TOPIC[w]).filter(Boolean))];
    const docs = gs.map((g) => kb.docs.find((d) => d.g === g)).filter(Boolean);
    return docs.length ? docs : null;
  }
  function search(q, lang, k = 4) {
    const kb = kbs[lang]; if (!kb) return [];
    const ov = overview(q, kb); if (ov) return ov;
    const qt = [...new Set(expand(tokens(q)))];
    const scored = kb.docs.map((d) => {
      let s = 0;
      const tf = new Map(); d.toks.forEach((w) => tf.set(w, (tf.get(w) || 0) + 1));
      for (const w of qt) {
        const f = tf.get(w); if (!f) continue;
        const idf = Math.log(1 + (kb.n - kb.df.get(w) + 0.5) / (kb.df.get(w) + 0.5));
        s += idf * (f * 2.2) / (f + 1.2 * (0.25 + 0.75 * d.toks.length / kb.avg));
      }
      return { d, s: s * (KIND_W[d.k] || 1) };
    }).filter((x) => x.s > 0).sort((a, b) => b.s - a.s);
    if (!scored.length || scored[0].s < 1.2) return [];
    return scored.slice(0, k).filter((x) => x.s > scored[0].s * 0.35).map((x) => x.d);
  }
  const FR_HINT = /\b(qu|quel|quels|quelle|quelles|comment|pourquoi|est-ce|projets|compétences|competences|où|ou|parle|étudié|etudie|a-t-elle|elle|chez|les|des|une)\b|[éèêàùç]/i;
  const langOf = (q) => (FR_HINT.test(q) ? 'fr' : /\b(what|which|how|where|who|does|did|is|are|can|projects|skills)\b/i.test(q) ? 'en' : pageLang);

  /* ---------- Model ---------- */
  let engine = null, gpuOk = null, modelId = null, loading = false, busy = false;
  async function checkGpu() {
    if (gpuOk !== null) return gpuOk;
    try {
      const ad = navigator.gpu && await navigator.gpu.requestAdapter();
      gpuOk = !!ad;
      modelId = ad && ad.features && ad.features.has('shader-f16') ? 'Qwen2.5-0.5B-Instruct-q4f16_1-MLC' : 'Qwen2.5-0.5B-Instruct-q4f32_1-MLC';
    } catch { gpuOk = false; }
    return gpuOk;
  }
  const setMode = (txt, state) => { mode.textContent = txt; modeDot.dataset.state = state; };

  async function loadModel(card) {
    if (engine || loading) return;
    loading = true;
    const bar = card && $('.ask-bar i', card), note = card && $('.ask-prog', card);
    if (card) card.classList.add('is-loading');
    setMode(`${L.modeLoading} 0%`, 'loading');
    try {
      const webllm = await import(WEBLLM);
      const worker = new Worker(workerUrl, { type: 'module' });
      engine = await webllm.CreateWebWorkerMLCEngine(worker, modelId, {
        initProgressCallback: (r) => {
          const p = Math.round((r.progress || 0) * 100);
          setMode(`${L.modeLoading} ${p}%`, 'loading');
          if (bar) bar.style.width = `${p}%`;
          if (note) note.textContent = `${p}%`;
        },
      });
      setMode(L.modeReady, 'ready');
      if (card) card.remove();
      try { localStorage.setItem('rb-ask-model', '1'); } catch {}
    } catch (err) {
      engine = null;
      setMode(L.modeSearch, 'search');
      if (card) card.remove();
      say('bot', L.loadFail);
    } finally { loading = false; }
  }

  /* ---------- Chat log ---------- */
  function bubble(who, cls = '') {
    const m = document.createElement('div');
    m.className = `ask-msg ask-${who} ${cls}`.trim();
    log.append(m); log.scrollTop = log.scrollHeight;
    return m;
  }
  const toEnd = () => { log.scrollTop = log.scrollHeight; };
  // Show a finished answer from its question down, so long answers are read from the top.
  const reveal = (m) => { const q = m.previousElementSibling || m; log.scrollTop += q.getBoundingClientRect().top - log.getBoundingClientRect().top - 8; };
  function say(who, text) { const m = bubble(who); m.textContent = text; toEnd(); return m; }
  function sources(m, docs) {
    if (!docs.length) return;
    const wrap = document.createElement('div'); wrap.className = 'ask-src';
    const lab = document.createElement('span'); lab.className = 'mono'; lab.textContent = L.sources; wrap.append(lab);
    docs.slice(0, 3).forEach((d) => {
      const a = d.o ? document.createElement('button') : document.createElement('a');
      if (d.o) { a.type = 'button'; a.dataset.open = d.o; } else a.href = d.h;
      a.className = 'ask-src-link'; a.textContent = d.t;
      if (!d.o) a.addEventListener('click', () => { if (matchMedia('(max-width: 640px)').matches) toggle(false); });
      wrap.append(a);
    });
    m.append(wrap);
  }
  function searchAnswer(docs) {
    const m = bubble('bot');
    if (!docs.length) { m.textContent = L.nothing; toEnd(); return; }
    const p = document.createElement('p'); p.textContent = L.found; m.append(p);
    docs.slice(0, 3).forEach((d) => {
      const c = document.createElement('div'); c.className = 'ask-fact';
      const b = document.createElement('b'); b.textContent = d.t;
      const x = document.createElement('span'); x.textContent = d.x.length > 260 && d.k !== 'ov' ? `${d.x.slice(0, 257).replace(/\s+\S*$/, '')}…` : d.x;
      c.append(b, x); m.append(c);
    });
    sources(m, docs);
    reveal(m);
  }

  const SYSTEM = {
    en: 'You answer visitors’ questions on the portfolio website of Roua Bouhouch, an AI engineer. Use only the facts below. If the facts do not answer the question, say you could not find it on the site and suggest the contact form. Never invent employers, dates, numbers, skills or links. Answer in English, in at most three short sentences. Call her Roua.',
    fr: 'Tu réponds aux questions des visiteurs sur le site portfolio de Roua Bouhouch, ingénieure IA. Utilise uniquement les faits ci-dessous. Si les faits ne répondent pas à la question, dis que tu ne l’as pas trouvé sur le site et propose le formulaire de contact. N’invente jamais d’employeurs, de dates, de chiffres, de compétences ou de liens. Réponds en français, en trois phrases courtes au maximum. Appelle-la Roua.',
  };
  async function ask(q) {
    q = q.trim(); if (!q || busy) return;
    busy = true; sendBtn.disabled = true; sugg.hidden = true;
    say('me', q);
    await kbFetch();
    const lang = langOf(q);
    const docs = search(q, lang);
    if (!engine || !docs.length) { searchAnswer(docs); busy = false; sendBtn.disabled = false; return; }
    const m = bubble('bot', 'is-typing');
    const facts = docs.map((d) => `- ${d.t}: ${d.x}`).join('\n');
    try {
      const stream = await engine.chat.completions.create({
        messages: [{ role: 'system', content: `${SYSTEM[lang]}\n\nFacts:\n${facts}` }, { role: 'user', content: q }],
        temperature: 0.2, top_p: 0.9, max_tokens: 220, stream: true,
      });
      let text = '';
      for await (const ch of stream) {
        const d = ch.choices[0] && ch.choices[0].delta && ch.choices[0].delta.content;
        if (d) { if (!text) m.classList.remove('is-typing'); text += d; m.textContent = text; log.scrollTop = log.scrollHeight; }
      }
      m.classList.remove('is-typing');
      if (!text.trim()) { m.remove(); searchAnswer(docs); } else { sources(m, docs); toEnd(); }
    } catch {
      m.remove(); searchAnswer(docs);
    } finally { busy = false; sendBtn.disabled = false; }
  }

  /* ---------- Panel ---------- */
  let started = false;
  async function start() {
    if (started) return; started = true;
    kbFetch();
    say('bot', L.hello);
    const ok = await checkGpu();
    if (!ok) { setMode(L.modeSearch, 'search'); say('bot', L.noGpu).classList.add('ask-note'); return; }
    let cached = false;
    try { cached = localStorage.getItem('rb-ask-model') === '1'; } catch {}
    if (cached) { loadModel(null); return; } // already downloaded once: load quietly from the cache
    const card = bubble('bot', 'ask-card');
    const p = document.createElement('p'); p.textContent = L.modelText;
    const row = document.createElement('div'); row.className = 'ask-card-row';
    const go = document.createElement('button'); go.type = 'button'; go.className = 'btn btn-primary ask-go'; go.textContent = L.load;
    const no = document.createElement('button'); no.type = 'button'; no.className = 'ask-later'; no.textContent = L.later;
    const prog = document.createElement('div'); prog.className = 'ask-bar'; prog.innerHTML = '<i></i>';
    const pn = document.createElement('span'); pn.className = 'ask-prog mono';
    row.append(go, no, pn); card.append(p, row, prog);
    go.addEventListener('click', () => { go.disabled = true; no.hidden = true; loadModel(card); });
    no.addEventListener('click', () => card.remove());
  }
  function toggle(open) {
    const on = open ?? panel.hidden;
    panel.hidden = !on; fab.setAttribute('aria-expanded', String(on)); box.classList.toggle('is-open', on);
    if (on) { start(); setTimeout(() => input.focus({ preventScroll: true }), 60); } else fab.focus({ preventScroll: true });
  }
  fab.addEventListener('click', () => toggle());
  $('.ask-close', box).addEventListener('click', () => toggle(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !panel.hidden) toggle(false); });
  form.addEventListener('submit', (e) => { e.preventDefault(); const q = input.value; input.value = ''; ask(q); });
  sugg.addEventListener('click', (e) => { const c = e.target.closest('.ask-chip'); if (c) ask(c.textContent); });
  // Opening a project from a source link: close the panel on phones so the case study is visible.
  log.addEventListener('click', (e) => { if (e.target.closest('[data-open]') && matchMedia('(max-width: 640px)').matches) toggle(false); });
  setMode(L.modeSearch, 'search');
})();
