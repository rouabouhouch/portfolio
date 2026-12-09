// Renders the static pages from content.mjs.
// Usage: node src/build.mjs   (from the repo root)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as C from './content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { person, ui, toolkit, path: steps, layers, projects, categories, skills, roles, experience, education } = C;

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const pad = (n) => String(n).padStart(2, '0');
const ext = 'target="_blank" rel="noopener noreferrer"';
const arrow = '<span class="arr" aria-hidden="true">↗</span>';

function page(lang) {
  const t = (v) => (v && typeof v === 'object' && 'en' in v ? v[lang] : v ?? '');
  const tx = (v) => esc(t(v)); // escaped text
  const raw = (v) => t(v); // trusted markup from content.mjs (headings with <span>)
  const other = lang === 'en' ? 'fr' : 'en';
  const otherHref = lang === 'en' ? 'fr.html' : './';
  const featured = projects.filter((p) => p.featured);
  const more = projects.filter((p) => !p.featured);
  const projById = Object.fromEntries(projects.map((p) => [p.id, p]));
  const expById = Object.fromEntries(experience.map((x) => [x.id, x]));

  const linkHtml = (l) => {
    const label = tx(ui.linkLabels[l.type]) + (l.n ? ` ${l.n}` : '');
    return `<a class="chip-link" href="${esc(l.url)}" ${ext}>${label}${arrow}</a>`;
  };
  const tagsHtml = (tags) => tags.length ? `<ul class="tags">${tags.map((g) => `<li>${esc(g)}</li>`).join('')}</ul>` : '';

  const evidence = (ref) => {
    const [kind, id] = ref.split(':');
    if (kind === 'p') {
      const p = projById[id];
      return `<button class="ev ev-p" type="button" data-open="${p.id}">${tx(p.title)}</button>`;
    }
    const x = expById[id];
    const org = t(x.org).split('·')[0].trim();
    return `<a class="ev ev-x" href="#exp-${x.id}">${esc(org)}</a>`;
  };

  const nav = [
    ['about', ui.nav.about], ['work', ui.nav.work], ['skills', ui.nav.skills], ['roles', ui.nav.roles],
    ['experience', ui.nav.experience], ['cv', ui.nav.cv], ['contact', ui.nav.contact],
  ];

  const statN = (n) => n.replace('{projects}', String(projects.length));
  const year = new Date().getFullYear();
  const canonical = lang === 'en' ? person.site : person.site + 'fr.html';

  // Data for the client script (project overlay). Kept small and language-resolved.
  const clientData = {
    lang,
    projects: Object.fromEntries(projects.map((p) => [p.id, {
      title: t(p.title), sub: t(p.sub), desc: t(p.desc), tags: p.tags, img: p.img, embed: p.embed || null,
      links: p.links.map((l) => ({ url: l.url, label: t(ui.linkLabels[l.type]) + (l.n ? ` ${l.n}` : '') })),
    }])),
    i18n: {
      watch: t(ui.watchItRun), details: t(ui.details), close: t(ui.close), copied: t(ui.copied), copy: t(ui.copyEmail),
      watchNote: t(ui.watchNote), openNewTab: t(ui.openNewTab), stackHintTouch: t(ui.stackHintTouch),
      cv: { en: { subject: ui.cvSubjectEn, body: ui.cvBodyEn }, fr: { subject: ui.cvSubjectFr, body: ui.cvBodyFr } },
    },
    email: person.email,
  };

  const mailCv = (l) => `mailto:${person.email}?subject=${encodeURIComponent(l === 'fr' ? ui.cvSubjectFr : ui.cvSubjectEn)}&body=${encodeURIComponent(l === 'fr' ? ui.cvBodyFr : ui.cvBodyEn)}`;

  return `<!doctype html>
<html lang="${lang}">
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
<link href="https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,700&family=Manrope:wght@500;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<script>document.documentElement.classList.add('js')</script>
<script defer src="assets/site.js"></script>
</head>
<body>
<a class="skip" href="#main">${tx(ui.skip)}</a>

<header class="top" id="top">
  <div class="wrap top-in">
    <a class="mono" href="#s01" aria-label="${esc(person.first + ' ' + person.last)}">RB<span>.</span></a>
    <nav class="nav" id="nav" aria-label="Main">
      <ul>${nav.map(([id, l]) => `<li><a href="#${id}" data-spy="${id}">${tx(l)}</a></li>`).join('')}</ul>
    </nav>
    <div class="top-actions">
      <a class="lang" href="${otherHref}" hreflang="${other}" lang="${other}" aria-label="${tx(ui.langSwitchLabel)}">${tx(ui.langSwitch)}</a>
      <button class="menu-btn" type="button" aria-expanded="false" aria-controls="nav"><span class="menu-lines" aria-hidden="true"></span><span class="menu-txt">${tx(ui.menu)}</span></button>
    </div>
  </div>
</header>

<main id="main">

<section class="hero" id="s01" aria-labelledby="hero-name">
  <div class="wrap hero-grid">
    <div class="hero-copy">
      <p class="intro">${tx(ui.heroIntro)} <strong>${tx(ui.heroIntroStrong)}</strong></p>
      <h1 id="hero-name" class="name"><span>${esc(person.first)}</span><span>${esc(person.last)}</span></h1>
      <p class="bio">${tx(ui.heroBio)}</p>
      <ul class="stats">${ui.stats.map((s) => `<li><b>${esc(statN(s.n))}</b><span>${esc(s[lang])}</span></li>`).join('')}</ul>
      <div class="cta">
        <a class="btn btn-primary" href="#work">${tx(ui.ctaWork)} <span aria-hidden="true">↓</span></a>
        <a class="btn btn-ghost" href="#contact">${tx(ui.ctaContact)} <span aria-hidden="true">→</span></a>
      </div>
    </div>
    <div class="hero-visual">
      <figure class="portrait"><img src="images/hero.png" alt="${tx(ui.portraitAlt)}" width="1280" height="769" fetchpriority="high"></figure>
      <div class="stack" tabindex="0" aria-describedby="stack-hint">
        <span class="stack-label">${tx(ui.stackLabel)}</span>
        <span class="stack-hint" id="stack-hint">${tx(ui.stackHint)}</span>
        <div class="stack-pop" role="group" aria-label="${tx(ui.toolsTitle)}">
          ${toolkit.map((g) => `<div><h3>${tx(g.group)}</h3><ul>${g.items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul></div>`).join('')}
        </div>
      </div>
    </div>
  </div>
</section>

<section class="sec" id="about" aria-labelledby="about-h">
  <div class="wrap">
    <header class="sec-head"><p class="kicker">${tx(ui.aboutKicker)}</p><h2 id="about-h">${raw(ui.aboutTitle)}</h2></header>
    <ol class="steps">${steps.map((s, i) => `<li class="reveal"><span class="step-n">${pad(i + 1)}</span><span class="step-when">${tx(s.when)}</span><h3>${tx(s.title)}</h3><p>${tx(s.where)}</p></li>`).join('')}</ol>
    <p class="statement reveal">${tx(ui.aboutStatement)}</p>
    <div class="about-grid">
      <div class="tools reveal">
        <h3 class="sub-h">${tx(ui.toolsTitle)}</h3>
        ${toolkit.map((g) => `<div class="tool-group"><h4>${tx(g.group)}</h4>${tagsHtml(g.items)}</div>`).join('')}
      </div>
      <figure class="layers reveal" aria-labelledby="layers-cap">
        <figcaption id="layers-cap"><span class="sub-h">${tx(ui.diagramTitle)}</span><span class="layers-hint">${tx(ui.diagramHint)}</span></figcaption>
        <div class="layers-stage" tabindex="0" aria-label="${tx(ui.diagramHint)}">
          <div class="layers-rig">
            ${layers.map((l, i) => `<button type="button" class="layer" style="--i:${i}" data-layer="${i}" aria-pressed="${i === 0}"><span>${pad(i + 1)}</span>${tx(l.name)}</button>`).join('')}
          </div>
        </div>
        <div class="layer-info" aria-live="polite">
          ${layers.map((l, i) => `<p data-info="${i}"${i ? ' hidden' : ''}><b>${tx(l.name)}.</b> ${tx(l.text)}</p>`).join('')}
        </div>
        <p class="layers-note">${tx(ui.diagramNote)}</p>
      </figure>
    </div>
  </div>
</section>

<section class="sec sec-dark" id="work" aria-labelledby="work-h">
  <div class="wrap">
    <header class="sec-head sec-head-row">
      <div><p class="kicker">${tx(ui.workKicker)}</p><h2 id="work-h">${raw(ui.workTitle)}</h2></div>
      <div class="carousel-ctrl">
        <span class="counter" aria-live="polite"><b class="c-now">01</b> / ${pad(featured.length)}</span>
        <button type="button" class="round" data-dir="-1" aria-label="${tx(ui.prev)}">←</button>
        <button type="button" class="round" data-dir="1" aria-label="${tx(ui.next)}">→</button>
      </div>
    </header>
    <div class="carousel" tabindex="0" aria-roledescription="carousel" aria-label="${tx(ui.workKicker)}">
      ${featured.map((p, i) => `<article class="slide" aria-roledescription="slide" aria-label="${i + 1} / ${featured.length}">
        <div class="slide-img"><img src="${p.img}" alt="" width="700" height="400" loading="lazy" decoding="async"></div>
        <div class="slide-body">
          <h3>${tx(p.title)}</h3><p class="slide-sub">${tx(p.sub)}</p>
          <p>${tx(p.desc)}</p>
          ${tagsHtml(p.tags)}
          <div class="slide-links"><button type="button" class="btn btn-primary" data-open="${p.id}">${tx(ui.caseStudy)} <span aria-hidden="true">→</span></button>${p.links.map(linkHtml).join('')}</div>
        </div>
      </article>`).join('')}
    </div>
    <p class="keep"><span aria-hidden="true">↓</span> ${tx(ui.keepScrolling)}</p>

    <div class="more">
      <div class="more-head"><h3 class="sub-h">${tx(ui.moreTitle)}</h3><span class="more-hint">${tx(ui.moreHint)}</span><a class="text-link" href="${person.github}" ${ext}>${tx(ui.allRepos)}${arrow}</a></div>
      <ol class="more-list">
        ${more.map((p, i) => `<li><button type="button" class="more-row" data-open="${p.id}" data-preview="${p.img}">
          <span class="more-n">${pad(i + featured.length + 1)}</span>
          <span class="more-t">${tx(p.title)}</span>
          <span class="more-s">${tx(p.sub)}</span>
          <span class="more-tags">${p.tags.slice(0, 3).map(esc).join(' · ')}</span>
          <span class="more-go" aria-hidden="true">${p.embed ? '▶' : '→'}</span>
        </button></li>`).join('')}
      </ol>
      <div class="preview" aria-hidden="true"><img alt=""></div>
    </div>
  </div>
</section>

<section class="sec" id="skills" aria-labelledby="skills-h">
  <div class="wrap">
    <header class="sec-head"><p class="kicker">${tx(ui.skillsKicker)}</p><h2 id="skills-h">${raw(ui.skillsTitle)}</h2><p class="sec-note">${tx(ui.skillsNote)}</p></header>
    <div class="filters" role="group" aria-label="${tx(ui.skillCol)}">
      <button type="button" class="filter" data-filter="all" aria-pressed="true">${tx(ui.filterAll)}</button>
      ${categories.map((c) => `<button type="button" class="filter" data-filter="${c.id}" aria-pressed="false">${tx(c.label)}</button>`).join('')}
    </div>
    <div class="table-wrap">
      <table class="skills">
        <thead><tr><th scope="col">${tx(ui.skillCol)}</th><th scope="col">${tx(ui.usedInCol)}</th></tr></thead>
        <tbody>
          ${skills.map((s) => `<tr data-cat="${s.cat}"><th scope="row"><span class="dot dot-${s.cat}" aria-hidden="true"></span>${tx(s.name)}</th><td>${s.used.map(evidence).join('')}</td></tr>`).join('')}
        </tbody>
      </table>
    </div>
  </div>
</section>

<section class="sec sec-tint" id="roles" aria-labelledby="roles-h">
  <div class="wrap">
    <header class="sec-head"><p class="kicker">${tx(ui.rolesKicker)}</p><h2 id="roles-h">${raw(ui.rolesTitle)}</h2><p class="sec-note">${tx(ui.rolesHint)}</p></header>
    <ul class="flips flips-4">
      ${roles.map((r, i) => `<li class="flip reveal">
        <button type="button" class="flip-btn" aria-pressed="false" aria-label="${tx(ui.flip)}: ${tx(r.title)}">
          <span class="flip-in">
            <span class="face front"><span class="face-n">${pad(i + 1)}</span><span class="face-t">${tx(r.title)}</span><span class="face-p">${tx(r.front)}</span><span class="face-cue">${tx(ui.flip)} ↻</span></span>
            <span class="face back"><span class="face-t">${tx(r.title)}</span><span class="face-list">${r.proof.map((p) => `<span>${tx(p)}</span>`).join('')}</span></span>
          </span>
        </button>
      </li>`).join('')}
    </ul>
  </div>
</section>

<section class="sec" id="experience" aria-labelledby="exp-h">
  <div class="wrap">
    <header class="sec-head"><p class="kicker">${tx(ui.expKicker)}</p><h2 id="exp-h">${raw(ui.expTitle)}</h2></header>
    <ol class="timeline">
      ${experience.map((x) => `<li class="tl-item reveal" id="exp-${x.id}">
        <div class="tl-when">${tx(x.when)}${x.current ? ` <span class="now-pill">${tx(ui.now)}</span>` : ''}</div>
        <div class="tl-body"><h3>${tx(x.title)}</h3><p class="tl-org">${tx(x.org)}</p><p>${tx(x.text)}</p>${tagsHtml(x.tags)}</div>
      </li>`).join('')}
    </ol>
    <h3 class="sub-h edu-h">${tx(ui.eduTitle)}</h3>
    <ul class="flips flips-edu">
      ${education.map((e) => `<li class="edu-card reveal"><span class="edu-kind">${tx(e.kind)}</span><span class="edu-t">${tx(e.title)}</span><span class="edu-s">${tx(e.sub)}</span>${t(e.when) ? `<span class="edu-w">${tx(e.when)}</span>` : ''}</li>`).join('')}
    </ul>
  </div>
</section>

<section class="sec sec-tint" id="cv" aria-labelledby="cv-h">
  <div class="wrap cv-grid">
    <div>
      <p class="kicker">${tx(ui.cvKicker)}</p><h2 id="cv-h">${raw(ui.cvTitle)}</h2>
      <p class="cv-text">${tx(ui.cvText)}</p>
      <fieldset class="seg">
        <legend>${tx(ui.cvLang)}</legend>
        <label><input type="radio" name="cvlang" value="en"${lang === 'en' ? ' checked' : ''}><span>English</span></label>
        <label><input type="radio" name="cvlang" value="fr"${lang === 'fr' ? ' checked' : ''}><span>Français</span></label>
      </fieldset>
      <div class="cv-actions">
        <a class="btn btn-primary cv-mail" href="${esc(mailCv(lang))}">${tx(ui.cvRequest)} <span aria-hidden="true">→</span></a>
        <a class="btn btn-outline" href="${person.linkedin}" ${ext}>LinkedIn${arrow}</a>
      </div>
      <div class="copy-row"><code class="email">${esc(person.email)}</code><button type="button" class="copy" data-copy="${esc(person.email)}">${tx(ui.copyEmail)}</button><span class="copy-status" role="status"></span></div>
    </div>
    <figure class="qr"><img src="images/qr-linkedin.svg" alt="QR code: ${esc(person.linkedin)}" width="180" height="180"><figcaption>${tx(ui.qrCaption)}</figcaption></figure>
  </div>
</section>

<section class="sec sec-dark talk" id="contact" aria-labelledby="talk-h">
  <div class="wrap">
    <p class="kicker">${tx(ui.talkKicker)}</p>
    <h2 id="talk-h" class="talk-h">${raw(ui.talkTitle)}</h2>
    <p class="talk-text">${tx(ui.talkText)}</p>
    <div class="cta">
      <a class="btn btn-primary" href="mailto:${person.email}">${tx(ui.emailMe)} <span aria-hidden="true">→</span></a>
      <a class="btn btn-ghost" href="#cv">${tx(ui.getCv)}</a>
    </div>
    <dl class="details">
      <div><dt>${tx(ui.dLocation)}</dt><dd>${tx(person.location)}</dd></div>
      <div><dt>${tx(ui.dLanguages)}</dt><dd>${tx(ui.languagesShort)}</dd></div>
      <div><dt>${tx(ui.dEmail)}</dt><dd><a href="mailto:${person.email}">${esc(person.email)}</a></dd></div>
      <div><dt>${tx(ui.dElsewhere)}</dt><dd><a href="${person.github}" ${ext}>GitHub${arrow}</a> <a href="${person.linkedin}" ${ext}>LinkedIn${arrow}</a></dd></div>
    </dl>
  </div>
</section>
</main>

<footer class="foot">
  <div class="wrap foot-in">
    <p>© ${year} ${esc(person.first + ' ' + person.last)} · ${tx(person.location)}</p>
    <ul>
      <li><a href="${person.github}" ${ext}>GitHub</a></li>
      <li><a href="${person.linkedin}" ${ext}>LinkedIn</a></li>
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
console.log(`Built index.html, en.html, fr.html, ai.html, llms.txt (${projects.length} projects)`);
