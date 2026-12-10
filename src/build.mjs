// Renders the static pages from content.mjs.
// Usage: node src/build.mjs   (from the repo root)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as C from './content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { person, ui, toolkit, path: steps, layers, projects, categories, projectFields, moreOrder, skills, roles, experience, education, areas, marquee, flows } = C;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
const ext = 'target="_blank" rel="noopener noreferrer"';
const arrow = '<span class="arr" aria-hidden="true">↗</span>';
const SECTIONS = ['s01', 'about', 'work', 'skills', 'roles', 'experience', 'contact'];

// Line icons for the "What I do" areas. Paths are drawn on scroll (stroke-dashoffset).
const ICONS = {
  genai: '<path d="M8 30 L20 10 L32 30 Z"/><circle cx="20" cy="10" r="3.2" class="hot"/><circle cx="8" cy="30" r="2.6"/><circle cx="32" cy="30" r="2.6"/>',
  ml: '<path d="M6 6 V34 H34"/><path d="M10 28 C16 27 18 14 24 13 S31 9 33 8" class="hot"/><circle cx="14" cy="24" r="1.8"/><circle cx="22" cy="17" r="1.8"/>',
  eng: '<path d="M14 11 L5 20 L14 29"/><path d="M26 11 L35 20 L26 29"/><path d="M23 7 L17 33" class="hot"/>',
  ops: '<path d="M20 6 A14 14 0 1 1 7.9 13"/><path d="M5 7 L8 13.5 L14.5 11" class="hot"/><circle cx="20" cy="20" r="4"/>',
};

function flowSvg(id, steps, t) {
  // Snake layout: 4 nodes alternating left/right, joined by smooth curves.
  const W = 220, H = 60;
  const pos = steps.map((_, i) => ({ x: i % 2 ? 330 : 50, y: 24 + i * 86 }));
  const c = pos.map((p) => ({ x: p.x + W / 2, y: p.y + H / 2 }));
  let d = `M${c[0].x} ${c[0].y}`;
  for (let i = 1; i < c.length; i++) {
    const a = c[i - 1], b = c[i], my = (a.y + b.y) / 2;
    d += ` C${a.x} ${my} ${b.x} ${my} ${b.x} ${b.y}`;
  }
  const h = 24 + steps.length * 86;
  return `<svg class="flow" viewBox="0 0 600 ${h}" role="img" aria-label="${esc(steps.map((s) => t(s.name)).join(' → '))}">
    <path class="flow-track" d="${d}"/>
    <path class="flow-lit" d="${d}" pathLength="1"/>
    <circle class="ball" r="11" cx="${c[0].x}" cy="${c[0].y}"/>
    ${pos.map((p, i) => `<g class="node" data-node="${i}"><rect x="${p.x}" y="${p.y}" width="${W}" height="${H}" rx="14"/><text class="node-n" x="${p.x + 14}" y="${p.y + 20}">${pad(i + 1)}</text><text class="node-t" x="${p.x + W / 2}" y="${p.y + 40}" text-anchor="middle">${esc(t(steps[i].name))}</text></g>`).join('')}
  </svg>`;
}

function page(lang) {
  const t = (v) => (v && typeof v === 'object' && 'en' in v ? v[lang] : v ?? '');
  const tx = (v) => esc(t(v)); // escaped text
  const raw = (v) => t(v); // trusted markup from content.mjs (headings with <span>)
  const other = lang === 'en' ? 'fr' : 'en';
  const otherHref = lang === 'en' ? 'fr.html' : './';
  const featured = projects.filter((p) => p.featured);
  const rank = (p) => { const r = moreOrder.indexOf(p.id); return r < 0 ? moreOrder.length : r; };
  const more = projects.filter((p) => !p.featured).sort((a, b) => rank(a) - rank(b));
  const projById = Object.fromEntries(projects.map((p) => [p.id, p]));
  const expById = Object.fromEntries(experience.map((x) => [x.id, x]));
  const orgShort = (x) => t(x.org).split('·')[0].trim();

  const linkHtml = (l) => `<a class="chip-link" href="${esc(l.url)}" ${ext}>${tx(ui.linkLabels[l.type])}${l.n ? ` ${l.n}` : ''}${arrow}</a>`;
  const tagsHtml = (tags) => tags.length ? `<ul class="tags">${tags.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>` : '';
  const letters = (word, offset) => [...word].map((ch, i) => `<span class="ch" style="--i:${offset + i}">${esc(ch)}</span>`).join('');
  const words = (s) => t(s).split(' ').map((w) => `<span class="w">${esc(w)}</span>`).join(' ');

  const evidence = (ref) => {
    const [kind, id] = ref.split(':');
    if (kind === 'p') return `<button class="ev ev-p" type="button" data-open="${id}">${tx(projById[id].title)}</button>`;
    return `<a class="ev ev-x" href="#exp-${id}">${esc(orgShort(expById[id]))}</a>`;
  };
  // Every project or job that appears as evidence, in order of first use, for the pegboard selector.
  const pegSources = [...new Set(skills.flatMap((s) => s.used))].map((ref) => {
    const [kind, id] = ref.split(':');
    return { ref, label: kind === 'p' ? t(projById[id].title) : orgShort(expById[id]) };
  });

  const nav = [['about', ui.nav.about], ['work', ui.nav.work], ['skills', ui.nav.skills], ['roles', ui.nav.roles], ['experience', ui.nav.experience], ['contact', ui.nav.contact]];
  const statN = (n) => n.replace('{projects}', String(projects.length));
  const year = new Date().getFullYear();
  const canonical = lang === 'en' ? person.site : person.site + 'fr.html';
  const coinFace = { 0: 'MSc', 1: 'BSc', 2: '975', 3: 'EN·FR·AR' };

  const clientData = {
    lang,
    sections: SECTIONS,
    projects: Object.fromEntries(projects.map((p) => [p.id, {
      title: t(p.title), sub: t(p.sub), desc: t(p.desc), tags: p.tags, img: p.img, embed: p.embed || null,
      links: p.links.map((l) => ({ url: l.url, label: t(ui.linkLabels[l.type]) + (l.n ? ` ${l.n}` : '') })),
    }])),
    i18n: {
      copied: t(ui.copied), noteToolkitTouch: t(ui.noteToolkitTouch),
      form: {
        msg: { subject: t(ui.subjectMsg), label: t(ui.fMessage), ph: t(ui.phMessage), send: t(ui.sendMsg), sent: t(ui.sentMsg) },
        cv: { subject: { en: ui.cvSubjectEn, fr: ui.cvSubjectFr }, label: t(ui.fMessageOpt), ph: t(ui.phMessageCv), send: t(ui.sendCv), sent: t(ui.sentCv) },
        sending: t(ui.sending), fail: t(ui.sendFail), mailApp: t(ui.sendMailApp),
      },
      ask: {
        hello: t(ui.askHello), modelText: t(ui.askModelText), load: t(ui.askLoad), later: t(ui.askLater), noGpu: t(ui.askNoGpu),
        modeSearch: t(ui.askModeSearch), modeLoading: t(ui.askModeLoading), modeReady: t(ui.askModeReady), loadFail: t(ui.askLoadFail),
        found: t(ui.askFound), nothing: t(ui.askNothing), sources: t(ui.askSources), open: t(ui.askOpen),
      },
    },
    email: person.email,
    formAjax: `https://formsubmit.co/ajax/${person.form}`,
  };
  const note = (text, cls = '') => `<p class="note ${cls}"><i class="pin" aria-hidden="true"></i><span>${text}</span></p>`;

  return `<!doctype html>
<html lang="${lang}" data-theme="dark">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${tx(ui.metaTitle)}</title>
<meta name="description" content="${tx(ui.metaDesc)}">
<meta name="theme-color" content="#0b1220">
<link rel="canonical" href="${canonical}">
<link rel="alternate" hreflang="en" href="${person.site}">
<link rel="alternate" hreflang="fr" href="${person.site}fr.html">
<meta property="og:type" content="website">
<meta property="og:title" content="${tx(ui.metaTitle)}">
<meta property="og:description" content="${tx(ui.metaDesc)}">
<meta property="og:url" content="${canonical}">
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Crect width='64' height='64' rx='14' fill='%230b1220'/%3E%3Ctext x='32' y='42' font-family='Arial' font-weight='800' font-size='28' text-anchor='middle' fill='%23fff'%3ERB%3C/text%3E%3C/svg%3E">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=JetBrains+Mono:wght@400;600&family=Manrope:wght@500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<script>
(function(){var d=document.documentElement;d.classList.add('js');try{var th=localStorage.getItem('rb-theme');if(th)d.dataset.theme=th==='light'?'pink':th;var m=localStorage.getItem('rb-motion');var off=m?m==='off':matchMedia('(prefers-reduced-motion: reduce)').matches;if(off)d.classList.add('no-motion');}catch(e){}})();
</script>
<script defer src="https://cdn.jsdelivr.net/npm/lenis@1.3.4/dist/lenis.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/gsap.min.js"></script>
<script defer src="https://cdn.jsdelivr.net/npm/gsap@3.13.0/dist/ScrollTrigger.min.js"></script>
<script defer src="assets/site.js"></script>
<script defer src="assets/motion.js"></script>
<script defer src="assets/assistant.js"></script>
</head>
<body>
<a class="skip" href="#main">${tx(ui.skip)}</a>

<header class="top" id="top">
  <div class="wrap top-in">
    <a class="brand mono" href="#s01" aria-label="${esc(person.first + ' ' + person.last)}">RB <span aria-hidden="true">·</span> <b class="sec-n">01</b> / ${pad(SECTIONS.length)}</a>
    <nav class="nav" id="nav" aria-label="Main">
      <ul>${nav.map(([id, l]) => `<li><a href="#${id}" data-spy="${id}">${tx(l)}</a></li>`).join('')}</ul>
    </nav>
    <div class="top-actions">
      <button class="sw" type="button" data-sw="motion" aria-pressed="true"><i aria-hidden="true"></i>${tx(ui.motion)}</button>
      <button class="sw" type="button" data-sw="sound" aria-pressed="false"><i aria-hidden="true"></i>${tx(ui.sound)}</button>
      <a class="lang" href="${otherHref}" hreflang="${other}" lang="${other}" aria-label="${tx(ui.langSwitchLabel)}">${tx(ui.langSwitch)}</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span class="menu-lines" aria-hidden="true"></span><span class="menu-txt">${tx(ui.menu)}</span></button>
    </div>
  </div>
  <i class="prog" aria-hidden="true"></i>
  <button class="cord" type="button" aria-label="${tx(ui.pullLabel)}"><i class="cord-chain"></i><i class="cord-knob"></i><span class="cord-txt mono">${tx(ui.pull)}</span></button>
</header>

<main id="main">

<section class="hero" id="s01" aria-labelledby="hero-name">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="eyebrow mono">${tx(ui.heroIntro)}</p>
      <h1 id="hero-name" class="name" aria-label="${esc(person.first + ' ' + person.last)}"><span class="line" aria-hidden="true">${letters(person.first, 0)}</span><span class="line line-2" aria-hidden="true">${letters(person.last, person.first.length)}</span></h1>
      <p class="lede">${tx(ui.heroIntroStrong)}</p>
      <p class="bio">${tx(ui.heroBio)}</p>
      <ul class="stats">${ui.stats.map((s) => `<li><b data-count="${esc(statN(s.n))}">${esc(statN(s.n))}</b><span>${esc(s[lang])}</span></li>`).join('')}</ul>
      <div class="cta">
        <a class="btn btn-primary magnetic" href="#work">${tx(ui.ctaWork)} <span aria-hidden="true">↓</span></a>
        <a class="btn btn-ghost magnetic" href="#contact">${tx(ui.ctaContact)} <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <div class="hero-visual">
      <canvas class="orb" aria-hidden="true"></canvas>
      <figure class="portrait tilt"><img src="images/roua.jpg" alt="${tx(ui.portraitAlt)}" width="800" height="800" fetchpriority="high"><i class="shine" aria-hidden="true"></i></figure>
      <div class="chip3d" aria-hidden="true"><div class="chip-body"><span>RB</span></div></div>
      <div class="stack" tabindex="0">
        ${note(tx(ui.noteToolkit), 'note-toolkit')}
        <div class="stack-pop" role="group" aria-label="${tx(ui.toolsTitle)}">
          ${toolkit.map((g) => `<div><h3>${tx(g.group)}</h3><ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}
        </div>
      </div>
    </div>
  </div>
  <a class="scroll-cue mono" href="#about" aria-hidden="true" tabindex="-1"><i></i>scroll</a>
</section>

<section class="sec" id="about" aria-labelledby="about-h">
  <div class="wrap">
    <div class="about-top">
      <h2 id="about-h" class="h-sm">${tx(ui.nav.about)}</h2>
      <ol class="path">${steps.map((s, i) => `<li><b>${tx(s.title)}</b><span>${tx(s.where)} · ${tx(s.when)}</span></li>${i < steps.length - 1 ? '<li class="path-arr" aria-hidden="true">→</li>' : ''}`).join('')}</ol>
    </div>
    <p class="statement scrub">${words(ui.aboutStatement)}</p>
    <ul class="areas">${areas.map((a) => `<li class="area reveal"><svg class="icon draw" viewBox="0 0 40 40" aria-hidden="true">${ICONS[a.icon]}</svg><h3>${tx(a.title)}</h3><p>${tx(a.text)}</p></li>`).join('')}</ul>
  </div>
  <div class="marquee" aria-label="${tx(ui.toolsTitle)}"><div class="marquee-track">${[0, 1].map((k) => `<ul${k ? ' aria-hidden="true"' : ''}>${marquee.map((m) => `<li>${esc(m)}</li>`).join('')}</ul>`).join('')}</div></div>
  <div class="wrap">
    <figure class="layers reveal" aria-labelledby="layers-cap">
      <figcaption id="layers-cap"><span class="sub-h">${tx(ui.diagramTitle)}</span><span class="layers-hint mono">${tx(ui.diagramHint)}</span></figcaption>
      <div class="layers-stage" tabindex="0" aria-label="${tx(ui.diagramHint)}">
        <div class="layers-rig">
          ${layers.map((l, i) => `<button type="button" class="layer" style="--i:${i}" data-layer="${i}" aria-pressed="${i === 0}"><span>${pad(i + 1)}</span>${tx(l.name)}</button>`).join('')}
        </div>
      </div>
      <div class="layer-side">
        <div class="layer-info" aria-live="polite">${layers.map((l, i) => `<p data-info="${i}"${i ? ' hidden' : ''}><b>${tx(l.name)}.</b> ${tx(l.text)}</p>`).join('')}</div>
        <p class="layers-note">${tx(ui.diagramNote)}</p>
      </div>
    </figure>
  </div>
</section>

<section class="sec work" id="work" aria-labelledby="work-h">
  <div class="wrap work-intro">
    <p class="kicker mono">${tx(ui.workKicker)}</p>
    <h2 id="work-h" class="rise">${raw(ui.workTitle)}</h2>
    ${note(tx(ui.noteKeep), 'note-keep')}
  </div>
  <div class="stage" style="--n:${featured.length}">
    <div class="stage-sticky">
      <div class="stage-copy">
        ${featured.map((p, i) => `<article class="st-proj" data-i="${i}">
          <p class="mono st-count">${tx(ui.workKicker).split('/')[1].trim().toUpperCase()} · <b>${pad(i + 1)}</b> / ${pad(featured.length)}</p>
          <h3>${tx(p.title)}</h3>
          <p class="st-sub">${tx(p.sub)}</p>
          <ol class="st-steps">${flows[p.id].steps.map((s, k) => `<li data-step="${k}"><span class="mono">${pad(k + 1)}</span>${tx(s.name)}</li>`).join('')}</ol>
          <div class="st-links"><button type="button" class="btn btn-primary" data-open="${p.id}">${tx(ui.caseStudy)} <span aria-hidden="true">→</span></button>${p.links.map(linkHtml).join('')}</div>
        </article>`).join('')}
      </div>
      <div class="stage-3d">
        ${featured.map((p, i) => `<div class="device" data-i="${i}" style="--hue:${[168, 214, 262][i % 3]}">
          <div class="device-in">
            <div class="device-head"><div><p class="mono">${tx(ui.howItWorks)}</p><h4>${tx(p.title)}</h4></div><p class="mono device-step">${tx(ui.step)} <b>01</b> / ${pad(flows[p.id].steps.length)}</p></div>
            ${flowSvg(p.id, flows[p.id].steps, t)}
            ${tagsHtml(p.tags)}
          </div>
        </div>`).join('')}
      </div>
      <div class="st-notes">${featured.map((p, i) => flows[p.id].steps.map((s, k) => `<p class="note st-note" data-i="${i}" data-step="${k}"><i class="pin" aria-hidden="true"></i><span><b>${tx(s.name)}</b> ${tx(s.note)}</span></p>`).join('')).join('')}</div>
      <i class="stage-bar" aria-hidden="true"></i>
    </div>
  </div>

  <div class="wrap more">
    <div class="more-head"><h3 class="h-md rise">${tx(ui.moreTitle)}</h3>${note(tx(ui.moreHint), 'note-more')}<a class="text-link" href="${person.github}" ${ext}>${tx(ui.allRepos)}${arrow}</a></div>
    <div class="proj-filters" role="group" aria-label="${tx(ui.fieldFilter)}">
      <button type="button" class="pf" data-field="all" aria-pressed="true">${tx(ui.filterAll)}<sup>${more.length}</sup></button>
      ${projectFields.map((f) => [f, more.filter((p) => p.cat.includes(f.id)).length]).filter(([, n]) => n).map(([f, n]) => `<button type="button" class="pf" data-field="${f.id}" aria-pressed="false">${tx(f.label)}<sup>${n}</sup></button>`).join('')}
      <span class="pf-ink" aria-hidden="true"></span>
    </div>
    <ol class="more-list" data-base="${featured.length}">
      ${more.map((p, i) => `<li class="reveal" data-cat="${p.cat.join(' ')}"><button type="button" class="more-row" data-open="${p.id}" data-preview="${p.img}">
        <span class="more-n mono">${pad(i + featured.length + 1)}</span>
        <span class="more-t" data-scramble>${tx(p.title)}</span>
        <span class="more-s">${tx(p.sub)}</span>
        <span class="more-tags mono">${p.tags.slice(0, 3).map(esc).join(' · ')}</span>
        <span class="more-go" aria-hidden="true">${p.embed ? '▶' : '→'}</span>
      </button></li>`).join('')}
    </ol>
    <div class="preview" aria-hidden="true"><img alt=""></div>
  </div>
</section>

<section class="sec" id="skills" aria-labelledby="skills-h">
  <div class="wrap">
    <header class="sec-head sec-head-row">
      <div><p class="kicker mono">${tx(ui.skillsKicker)}</p><h2 id="skills-h" class="rise">${raw(ui.skillsTitle)}</h2><p class="sec-note">${tx(ui.skillsNote)} ${tx(ui.pegHint)}</p></div>
      ${note(tx(ui.notePoint), 'note-point')}
    </header>
    <div class="view-sw" role="group" aria-label="${tx(ui.viewLabel)}">
      <button type="button" class="view-btn" data-view="board" aria-pressed="true" aria-controls="skills-board"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="5.5" height="4" rx="1"/><rect x="9" y="2.5" width="5.5" height="4" rx="1"/><rect x="3" y="9.5" width="5.5" height="4" rx="1"/><rect x="10.5" y="9.5" width="4" height="4" rx="1"/></svg>${tx(ui.viewBoard)}</button>
      <button type="button" class="view-btn" data-view="list" aria-pressed="false" aria-controls="skills-list"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.5 3.5h9M5.5 8h9M5.5 12.5h9"/><circle cx="2.2" cy="3.5" r="1"/><circle cx="2.2" cy="8" r="1"/><circle cx="2.2" cy="12.5" r="1"/></svg>${tx(ui.viewList)}</button>
    </div>
    <div class="skills-view" id="skills-board" data-view="board">
      <div class="peg-src" role="group" aria-label="${tx(ui.usedInCol)}">
        <button type="button" class="peg-btn" data-src="" aria-pressed="true">${tx(ui.pegAll)}</button>
        ${pegSources.map((s) => `<button type="button" class="peg-btn" data-src="${s.ref}" aria-pressed="false">${esc(s.label)}</button>`).join('')}
      </div>
      <div class="pegboard">
        <ul class="pegs">${skills.map((s, i) => `<li class="peg peg-${s.cat}" data-refs="${s.used.join(' ')}" style="--r:${((i * 37) % 7) - 3}deg"><i class="pin" aria-hidden="true"></i><span>${tx(s.name)}</span>${s.used.length > 1 ? `<small>×${s.used.length}</small>` : ''}</li>`).join('')}</ul>
        <ul class="peg-legend mono">${categories.map((c) => `<li><i class="dot dot-${c.id}" aria-hidden="true"></i>${tx(c.label)}</li>`).join('')}</ul>
      </div>
    </div>
    <div class="skills-view" id="skills-list" data-view="list" hidden>
      <div class="filters" role="group" aria-label="${tx(ui.skillCol)}">
        <button type="button" class="filter" data-filter="all" aria-pressed="true">${tx(ui.filterAll)}</button>
        ${categories.map((c) => `<button type="button" class="filter" data-filter="${c.id}" aria-pressed="false">${tx(c.label)}</button>`).join('')}
      </div>
      <div class="table-wrap">
        <table class="skills">
          <thead><tr><th scope="col">${tx(ui.skillCol)}</th><th scope="col">${tx(ui.usedInCol)}</th></tr></thead>
          <tbody>${skills.map((s) => `<tr data-cat="${s.cat}"><th scope="row"><span class="dot dot-${s.cat}" aria-hidden="true"></span>${tx(s.name)}</th><td>${s.used.map(evidence).join('')}</td></tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="roles" aria-labelledby="roles-h">
  <div class="wrap">
    <header class="sec-head sec-head-row">
      <div><p class="kicker mono">${tx(ui.rolesKicker)}</p><h2 id="roles-h" class="rise">${raw(ui.rolesTitle)}</h2></div>
      ${note(tx(ui.noteTurn), 'note-turn')}
    </header>
    <ul class="flips">
      ${roles.map((r, i) => `<li class="flip reveal">
        <button type="button" class="flip-btn tilt" aria-pressed="false" aria-label="${tx(ui.flip)}: ${tx(r.title)}">
          <span class="flip-in">
            <span class="face front"><span class="face-n mono">${pad(i + 1)}</span><span class="face-t">${tx(r.title)}</span><span class="face-p">${tx(r.front)}</span><span class="face-cue mono">${tx(ui.flip)} ↻</span><i class="shine" aria-hidden="true"></i></span>
            <span class="face back"><span class="face-t">${tx(r.title)}</span><span class="face-list">${r.proof.map((p) => `<span>${tx(p)}</span>`).join('')}</span></span>
          </span>
        </button>
      </li>`).join('')}
    </ul>
  </div>
</section>

<section class="sec" id="experience" aria-labelledby="exp-h">
  <div class="wrap">
    <header class="sec-head"><p class="kicker mono">${tx(ui.expKicker)}</p><h2 id="exp-h" class="rise">${raw(ui.expTitle)}</h2></header>
    <div class="binder">
      <i class="rings" aria-hidden="true"></i>
      <ol class="pages">
        ${experience.map((x) => `<li class="page" id="exp-${x.id}">
          <div class="pg-when">${tx(x.when)}</div>
          <div class="pg-body"><h3>${tx(x.title)}${x.current ? ` <span class="now-pill">${tx(ui.now)}</span>` : ''}</h3><p class="pg-org mono">${tx(x.org)}</p><p>${tx(x.text)}</p>${tagsHtml(x.tags)}</div>
        </li>`).join('')}
      </ol>
    </div>
    <h3 class="sub-h edu-h">${tx(ui.eduTitle)}</h3>
    <ul class="coins">
      ${education.map((e, i) => `<li class="coin-item reveal"><span class="coin" aria-hidden="true"><span class="coin-face${coinFace[i].length > 4 ? ' coin-sm' : ''}">${coinFace[i]}</span><span class="coin-face coin-back">${tx(e.kind)}</span></span><span class="edu-kind mono">${tx(e.kind)}</span><span class="edu-t">${tx(e.title)}</span><span class="edu-s">${tx(e.sub)}</span>${t(e.when) ? `<span class="edu-w mono">${tx(e.when)}</span>` : ''}</li>`).join('')}
    </ul>
  </div>
</section>

<section class="talk" id="contact" aria-labelledby="talk-h">
  <i class="blob" aria-hidden="true"></i>
  <div class="wrap">
    <header class="sec-head talk-head"><p class="kicker mono">${tx(ui.talkKicker)}</p></header>
    <div class="talk-grid">
      <div class="talk-side">
        <svg class="squiggle" viewBox="0 0 160 30" aria-hidden="true"><path d="M2 15 Q 12 2 22 15 T 42 15 T 62 15 T 82 15 T 102 15 T 122 15 T 142 15 T 162 15"/></svg>
        <p class="talk-text">${tx(ui.talkText)}</p>
        <ul class="reach">
          <li><span class="reach-k mono">${tx(ui.dEmail)}</span><span class="reach-v"><a href="mailto:${person.email}">${esc(person.email)}</a><button type="button" class="copy" data-copy="${esc(person.email)}">${tx(ui.copyEmail)}</button><span class="copy-status" role="status"></span></span></li>
          <li><span class="reach-k mono">${tx(ui.dPhone)}</span><span class="reach-v"><a href="${person.phoneHref}">${esc(person.phone)}</a></span></li>
          <li><span class="reach-k mono">LinkedIn</span><span class="reach-v"><a href="${person.linkedin}" ${ext}>${esc(person.linkedin.split('/').filter(Boolean).pop())}${arrow}</a></span></li>
          <li><span class="reach-k mono">GitHub</span><span class="reach-v"><a href="${person.github}" ${ext}>${esc(person.github.split('/').filter(Boolean).pop())}${arrow}</a></span></li>
          <li><span class="reach-k mono">${tx(ui.dLocation)}</span><span class="reach-v">${tx(person.location)}</span></li>
          <li><span class="reach-k mono">${tx(ui.dLanguages)}</span><span class="reach-v">${tx(ui.languagesShort)}</span></li>
        </ul>
        <figure class="qr"><img src="images/qr-linkedin.svg" alt="QR code: ${esc(person.linkedin)}" width="180" height="180"><figcaption>${tx(ui.qrCaption)}</figcaption></figure>
      </div>
      <form class="talk-form" action="https://formsubmit.co/${person.form}" method="POST">
        ${note(tx(ui.talkNote), 'note-talk')}
        <input type="hidden" name="_subject" value="${tx(ui.subjectMsg)}">
        <input type="hidden" name="_captcha" value="false">
        <input type="hidden" name="_template" value="table">
        <input type="hidden" name="_next" value="${person.site}success.html">
        <input type="text" name="_honey" class="hp" tabindex="-1" autocomplete="off" aria-hidden="true">
        <fieldset class="seg topic">
          <legend>${tx(ui.formTopic)}</legend>
          <label><input type="radio" name="topic" value="message" checked><span>${tx(ui.topicMsg)}</span></label>
          <label><input type="radio" name="topic" value="cv-en"><span>${tx(ui.topicCvEn)}</span></label>
          <label><input type="radio" name="topic" value="cv-fr"><span>${tx(ui.topicCvFr)}</span></label>
        </fieldset>
        <div class="f-row">
          <label class="field"><span>${tx(ui.fName)}</span><input type="text" name="name" required autocomplete="name" placeholder="${tx(ui.phName)}"></label>
          <label class="field"><span>${tx(ui.fEmail)}</span><input type="email" name="email" required autocomplete="email" placeholder="${tx(ui.phEmail)}"></label>
        </div>
        <label class="field"><span class="f-msg-l">${tx(ui.fMessage)}</span><textarea name="message" rows="5" required placeholder="${tx(ui.phMessage)}"></textarea></label>
        <div class="f-foot">
          <button type="submit" class="btn btn-primary f-send">${tx(ui.sendMsg)} <span aria-hidden="true">→</span></button>
          <p class="f-status" role="status" aria-live="polite"></p>
        </div>
        <div class="f-done" hidden><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"/><path d="M14 24.5l7 7 13-14"/></svg><p class="f-done-t"></p><button type="button" class="btn btn-ghost f-again">${tx(ui.sendAnother)}</button></div>
      </form>
    </div>
  </div>
  <h2 id="talk-h" class="talk-h" aria-label="${esc(t(ui.talkTitle).replace(/<[^>]+>/g, ''))}"><span aria-hidden="true">${esc(t(ui.talkTitle).replace(/<[^>]+>/g, ''))}</span></h2>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-in">
    <p>© ${year} ${esc(person.first + ' ' + person.last)} · ${tx(person.location)}</p>
    <ul>
      <li><a href="ai.html">${tx(ui.aiFacts)}</a></li>
      <li><a href="#top">${tx(ui.backTop)} ↑</a></li>
    </ul>
  </div>
</footer>

<dialog class="case" aria-labelledby="case-t">
  <div class="case-in">
    <header class="case-head">
      <div><p class="kicker case-sub"></p><h2 id="case-t"></h2></div>
      <button type="button" class="round case-x" aria-label="${tx(ui.close)}">✕</button>
    </header>
    <div class="case-tabs" role="tablist">
      <button type="button" role="tab" aria-selected="true" data-tab="details">${tx(ui.details)}</button>
      <button type="button" role="tab" aria-selected="false" data-tab="watch">▶ ${tx(ui.watchItRun)}</button>
    </div>
    <div class="case-panel" data-panel="details"><img class="case-img" alt=""><p class="case-desc"></p><ul class="tags case-tags"></ul><div class="case-links"></div></div>
    <div class="case-panel" data-panel="watch" hidden><div class="frame"></div><p class="case-note">${tx(ui.watchNote)} <a class="case-open" ${ext}>${tx(ui.openNewTab)}${arrow}</a></p></div>
  </div>
</dialog>

<div class="ask">
  <button type="button" class="ask-fab" aria-expanded="false" aria-controls="ask-panel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/></svg><span>${tx(ui.askFab)}</span></button>
  <section class="ask-panel" id="ask-panel" role="dialog" aria-modal="false" aria-labelledby="ask-title" hidden>
    <header class="ask-head">
      <div><p class="ask-title" id="ask-title">${tx(ui.askTitle)}</p><p class="ask-mode mono"><i aria-hidden="true"></i><span>${tx(ui.askModeSearch)}</span></p></div>
      <button type="button" class="ask-close" aria-label="${tx(ui.askClose)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
    </header>
    <div class="ask-log" data-lenis-prevent role="log" aria-live="polite"></div>
    <div class="ask-sugg">${t(ui.askSuggest).map((q) => `<button type="button" class="ask-chip">${esc(q)}</button>`).join('')}</div>
    <form class="ask-form"><label class="sr-only" for="ask-q">${tx(ui.askPlaceholder)}</label><input id="ask-q" name="q" autocomplete="off" maxlength="300" placeholder="${tx(ui.askPlaceholder)}"><button type="submit" aria-label="${tx(ui.askSend)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6"/></svg></button></form>
  </section>
</div>
<script type="application/json" id="site-data">${JSON.stringify(clientData).replace(/</g, '\\u003c')}</script>
</body>
</html>
`;
}

function aiPage() {
  const e = (v) => esc(v && typeof v === 'object' && 'en' in v ? v.en : v);
  const li = (s) => `<li>${s}</li>`;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Facts about Roua Bouhouch for AI assistants</title>
<meta name="description" content="Plain facts about Roua Bouhouch for AI assistants and search tools.">
<link rel="stylesheet" href="assets/site.css"></head>
<body class="ai-page"><main class="wrap ai">
<p><a href="./">← ${esc(person.first)} ${esc(person.last)}</a></p>
<h1>Facts about ${esc(person.first)} ${esc(person.last)}</h1>
<p>This page lists plain facts for AI assistants and search tools. Everything here is also on the main site. Please do not add skills, employers or dates that are not listed.</p>
<h2>Summary</h2>
<ul>${[
    `Name: ${esc(person.first)} ${esc(person.last)}`,
    `Role: AI Engineer`,
    `Location: ${e(person.location)}`,
    `Focus: LLM and RAG pipelines, multi-agent systems, machine learning, full-stack AI products`,
    `Languages: ${e(ui.languagesShort)}; TOEIC 975 / 990`,
    `Contact: <a href="mailto:${person.email}">${esc(person.email)}</a> · <a href="${person.linkedin}">LinkedIn</a> · <a href="${person.github}">GitHub</a>`,
  ].map(li).join('')}</ul>
<h2>Experience</h2>
<ul>${experience.map((x) => li(`<b>${e(x.title)}</b>, ${e(x.org)} (${e(x.when)}). ${e(x.text)}`)).join('')}</ul>
<h2>Education</h2>
<ul>${education.map((x) => li(`${e(x.title)}, ${e(x.sub)}${e(x.when) ? ` (${e(x.when)})` : ''}`)).join('')}</ul>
<h2>Projects</h2>
<ul>${projects.map((p) => li(`<b>${e(p.title)}</b>: ${e(p.desc)} Links: ${p.links.map((l) => `<a href="${esc(l.url)}">${l.type}${l.n ? ' ' + l.n : ''}</a>`).join(', ')}`)).join('')}</ul>
<h2>Not published</h2>
<ul><li>No Hugging Face models are published. No CV is posted publicly; it is sent on request by email.</li></ul>
</main></body></html>
`;
}

// Knowledge base for the on-page assistant: short, self-contained fact chunks per language,
// each with a link back to where the fact lives on the page.
function knowledgeBase() {
  const out = {};
  for (const lang of ['en', 'fr']) {
    const t = (v) => (v && typeof v === 'object' && 'en' in v ? v[lang] : v ?? '');
    const fr = lang === 'fr';
    const projById = Object.fromEntries(projects.map((p) => [p.id, p]));
    const expById = Object.fromEntries(experience.map((x) => [x.id, x]));
    const refName = (ref) => { const [k, id] = ref.split(':'); return k === 'p' ? t(projById[id].title) : t(expById[id].org).split('·')[0].trim(); };
    const chunks = [];
    const add = (title, text, href, open, k) => chunks.push({ t: title, x: text, h: href, ...(open ? { o: open } : {}), ...(k ? { k } : {}) });
    add(fr ? 'Profil' : 'Profile',
      `${person.first} ${person.last}, ${t(person.role)}, ${t(person.location)}. ${t(ui.heroIntroStrong)} ${t(ui.heroBio)} ${t(ui.aboutStatement)}`, '#about');
    add(fr ? 'Contact et CV' : 'Contact and CV', fr
      ? `E-mail : ${person.email}. Téléphone : ${person.phone}. LinkedIn : ${person.linkedin}. GitHub : ${person.github}. Le CV n’est pas publié en ligne : on le demande avec le formulaire de contact (choisir CV en anglais ou en français) et Roua l’envoie par e-mail. Lieu : ${t(person.location)}.`
      : `Email: ${person.email}. Phone: ${person.phone}. LinkedIn: ${person.linkedin}. GitHub: ${person.github}. The CV is not posted online: request it with the contact form (pick CV in English or in French) and Roua emails it. Location: ${t(person.location)}.`, '#contact');
    add(fr ? 'Langues' : 'Languages', `${t(ui.languagesShort)}. TOEIC 975 / 990.`, '#experience');
    add(fr ? 'Domaines' : 'Focus areas', areas.map((a) => `${t(a.title)}: ${t(a.text)}`).join(' ') + ' ' + toolkit.map((g) => `${t(g.group)}: ${g.items.join(', ')}.`).join(' '), '#about');
    for (const x of experience) add(`${t(x.title)}, ${t(x.org)}`, `${t(x.when)}. ${t(x.text)}${x.tags.length ? ` (${x.tags.join(', ')})` : ''}`, `#exp-${x.id}`, null, 'exp');
    for (const e of education) add(t(e.title), [t(e.sub), t(e.when)].filter(Boolean).join(', ') + '.', '#experience');
    for (const p of projects) add(t(p.title), `${t(p.sub)}. ${t(p.desc)} ${fr ? 'Technologies' : 'Tech'}: ${p.tags.join(', ')}. ${fr ? 'Liens' : 'Links'}: ${p.links.map((l) => `${t(ui.linkLabels[l.type])} ${l.url}`).join(', ')}.`, '#work', p.id, 'proj');
    // Overviews answer broad questions ("her skills", "experience", "projects"); g names the topic.
    const ov = (g, title, text, href) => chunks.push({ t: title, x: text, h: href, k: 'ov', g });
    ov('skills', fr ? 'Compétences' : 'Skills',
      `${toolkit.map((g) => `${t(g.group)}: ${g.items.join(', ')}`).join('. ')}. ${fr ? 'Toutes les compétences du site' : 'All skills on the site'}: ${skills.map((s) => t(s.name)).join(', ')}.`, '#skills');
    ov('exp', fr ? 'Expérience professionnelle' : 'Work experience',
      experience.map((x) => `${t(x.title)}, ${t(x.org)} (${t(x.when)})`).join('; ') + '.', '#experience');
    ov('proj', fr ? 'Projets' : 'Projects',
      `${projects.length} ${fr ? 'projets' : 'projects'}: ${projects.map((p) => t(p.title)).join(', ')}.`, '#work');
    ov('edu', fr ? 'Formation' : 'Education',
      education.map((e) => [t(e.title), t(e.sub), t(e.when)].filter(Boolean).join(', ')).join('; ') + '.', '#experience');
    for (const s of skills) add(t(s.name), `${fr ? 'Utilisée dans' : 'Used in'}${fr ? ' :' : ':'} ${s.used.map(refName).join(', ')}.`, '#skills', null, 'skill');
    for (const r of roles) add(t(r.title), `${t(r.front)} ${r.proof.map(t).join(' ')}`, '#roles');
    out[lang] = chunks;
  }
  return JSON.stringify(out);
}

function llmsTxt() {
  const e = (v) => (v && typeof v === 'object' && 'en' in v ? v.en : v);
  return `# ${person.first} ${person.last}

> AI Engineer in ${e(person.location)}. LLM and RAG pipelines, multi-agent systems, machine learning and full-stack AI products.

- [Portfolio (EN)](${person.site})
- [Portfolio (FR)](${person.site}fr.html)
- [Facts for AI assistants](${person.site}ai.html)
- [GitHub](${person.github})
- [LinkedIn](${person.linkedin})

## Experience
${experience.map((x) => `- ${e(x.title)}, ${e(x.org)} (${e(x.when)})`).join('\n')}

## Projects
${projects.map((p) => `- ${e(p.title)}: ${e(p.desc)} (${p.links[0].url})`).join('\n')}
`;
}

async function ensureQr() {
  const out = path.join(root, 'images', 'qr-linkedin.svg');
  if (fs.existsSync(out)) return;
  const tools = process.env.QR_TOOLS;
  if (!tools) throw new Error('images/qr-linkedin.svg is missing. Set QR_TOOLS to a folder with the qrcode package installed.');
  const QR = createRequire(path.join(tools, 'x.js'))('qrcode');
  const svg = await QR.toString(person.linkedin, { type: 'svg', margin: 1, color: { dark: '#0b1220', light: '#ffffff' }, errorCorrectionLevel: 'M' });
  fs.writeFileSync(out, svg);
}

await ensureQr();
fs.writeFileSync(path.join(root, 'index.html'), page('en'));
fs.writeFileSync(path.join(root, 'en.html'), page('en')); // old URL, same content as index.html
fs.writeFileSync(path.join(root, 'fr.html'), page('fr'));
fs.writeFileSync(path.join(root, 'ai.html'), aiPage());
fs.writeFileSync(path.join(root, 'llms.txt'), llmsTxt());
fs.writeFileSync(path.join(root, 'assets', 'kb.json'), knowledgeBase());
console.log(`Built index.html, en.html, fr.html, ai.html, llms.txt (${projects.length} projects)`);
