(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const data = JSON.parse($('#site-data').textContent);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* Mobile menu */
  const menuBtn = $('.menu-btn');
  const nav = $('#nav');
  const setMenu = (open) => { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });

  /* Scroll spy */
  const spyLinks = new Map($$('[data-spy]').map((a) => [a.dataset.spy, a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      spyLinks.forEach((a, id) => { const on = id === en.target.id; a.classList.toggle('is-active', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  spyLinks.forEach((_, id) => { const el = document.getElementById(id); if (el) spy.observe(el); });
  spy.observe($('#s01')); // hero has no nav item: entering it clears the highlight

  /* Reveal on scroll */
  const reveals = $$('.reveal');
  if (reduced || !('IntersectionObserver' in window)) reveals.forEach((el) => el.classList.add('is-in'));
  else {
    const ro = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } }), { threshold: .12 });
    reveals.forEach((el) => { const sib = [...el.parentElement.children].indexOf(el); el.style.setProperty('--d', `${Math.min(sib, 4) * 70}ms`); ro.observe(el); });
  }

  /* Stack toolkit: hover on desktop, tap on touch */
  const stack = $('.stack');
  if (stack) {
    if (!finePointer) $('.stack-hint', stack).textContent = data.i18n.stackHintTouch;
    stack.addEventListener('click', () => stack.classList.toggle('is-open'));
    document.addEventListener('click', (e) => { if (!stack.contains(e.target)) stack.classList.remove('is-open'); });
  }

  /* 3D layers: drag to rotate, click a layer */
  const stage = $('.layers-stage');
  if (stage) {
    const rig = $('.layers-rig', stage);
    let rx = 58, rz = -38, start = null;
    const apply = () => { rig.style.setProperty('--rx', `${rx}deg`); rig.style.setProperty('--rz', `${rz}deg`); };
    stage.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      start = { x: e.clientX, y: e.clientY, rx, rz, moved: false };
    });
    window.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 5) return;
      if (!start.moved) { start.moved = true; stage.classList.add('is-dragging'); try { stage.setPointerCapture(e.pointerId); } catch {} }
      rz = start.rz + dx * 0.4;
      rx = Math.max(10, Math.min(80, start.rx - dy * 0.3));
      apply();
    });
    const end = () => { if (start && start.moved) stage.dataset.dragged = '1'; start = null; stage.classList.remove('is-dragging'); };
    window.addEventListener('pointerup', end);
    window.addEventListener('pointercancel', end);
    stage.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [0, -10], ArrowRight: [0, 10], ArrowUp: [-6, 0], ArrowDown: [6, 0] }[e.key];
      if (!k || e.target !== stage) return;
      e.preventDefault(); rx = Math.max(10, Math.min(80, rx + k[0])); rz += k[1]; apply();
    });
    const layerBtns = $$('.layer', stage);
    const infos = $$('[data-info]');
    layerBtns.forEach((b) => b.addEventListener('click', (e) => {
      if (stage.dataset.dragged) { delete stage.dataset.dragged; e.preventDefault(); return; }
      layerBtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      infos.forEach((p) => { p.hidden = p.dataset.info !== b.dataset.layer; });
    }));
    stage.addEventListener('click', () => { delete stage.dataset.dragged; }, true);
  }

  /* Selected work carousel */
  const track = $('.carousel');
  if (track) {
    const slides = $$('.slide', track);
    const now = $('.c-now');
    const [prev, next] = $$('.carousel-ctrl .round');
    let idx = 0;
    const pad = (n) => String(n).padStart(2, '0');
    const update = (i) => { idx = i; now.textContent = pad(i + 1); prev.disabled = i === 0; next.disabled = i === slides.length - 1; slides.forEach((s, j) => s.toggleAttribute('inert', j !== i)); };
    const go = (i) => { const t = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: slides[t].offsetLeft - track.offsetLeft, behavior: reduced ? 'auto' : 'smooth' }); update(t); };
    prev.addEventListener('click', () => go(idx - 1));
    next.addEventListener('click', () => go(idx + 1));
    track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(idx + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(idx - 1); } });
    let raf = 0;
    track.addEventListener('scroll', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(() => { const i = Math.round(track.scrollLeft / track.clientWidth); if (i !== idx) update(i); }); }, { passive: true });
    update(0);
  }

  /* Hover preview that follows the cursor */
  const preview = $('.preview');
  if (preview && finePointer) {
    const img = $('img', preview);
    let tx = 0, ty = 0, cx = 0, cy = 0, loop = 0;
    const tick = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2; preview.style.setProperty('--px', `${cx}px`); preview.style.setProperty('--py', `${cy}px`); loop = Math.abs(tx - cx) + Math.abs(ty - cy) > .5 ? requestAnimationFrame(tick) : 0; };
    $$('.more-row').forEach((row) => {
      row.addEventListener('pointerenter', (e) => { img.src = row.dataset.preview; tx = cx = e.clientX + 24; ty = cy = e.clientY - 110; tick(); preview.classList.add('is-on'); });
      row.addEventListener('pointermove', (e) => { tx = Math.min(e.clientX + 24, innerWidth - 300); ty = e.clientY - 110; if (!loop) loop = requestAnimationFrame(tick); });
      row.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
    });
  }

  /* Case-study dialog with "Watch it run" */
  const dlg = $('.case');
  if (dlg) {
    const tabs = $$('.case-tabs [data-tab]', dlg);
    const panels = $$('[data-panel]', dlg);
    const frame = $('.frame', dlg);
    let current = null;
    const show = (name) => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
      panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
      if (name === 'watch' && current && current.embed && !frame.firstChild) {
        const f = document.createElement('iframe');
        f.src = current.embed + (current.embed.includes('youtube') ? '?rel=0' : '');
        f.title = current.title;
        f.loading = 'lazy';
        f.allow = 'accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; fullscreen';
        f.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.appendChild(f);
      }
    };
    tabs.forEach((t) => t.addEventListener('click', () => show(t.dataset.tab)));
    const open = (id, opener) => {
      const p = data.projects[id]; if (!p) return;
      current = p; frame.replaceChildren();
      $('#case-t', dlg).textContent = p.title;
      $('.case-sub', dlg).textContent = p.sub;
      $('.case-desc', dlg).textContent = p.desc;
      const im = $('.case-img', dlg); im.src = p.img; im.alt = '';
      $('.case-tags', dlg).replaceChildren(...p.tags.map((t) => Object.assign(document.createElement('li'), { textContent: t })));
      $('.case-links', dlg).replaceChildren(...p.links.map((l) => { const a = document.createElement('a'); a.className = 'chip-link'; a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.innerHTML = `${l.label}<span class="arr" aria-hidden="true">↗</span>`; return a; }));
      const watchTab = tabs.find((t) => t.dataset.tab === 'watch');
      watchTab.hidden = !p.embed;
      const openA = $('.case-open', dlg); if (p.embed) openA.href = p.links.find((l) => /demo|vid|démo/i.test(l.label))?.url || p.embed;
      show('details');
      dlg._opener = opener;
      dlg.showModal();
      $('.case-x', dlg).focus();
    };
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-open]');
      if (b) { e.preventDefault(); open(b.dataset.open, b); }
    });
    $('.case-x', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { frame.replaceChildren(); if (dlg._opener) dlg._opener.focus(); });
  }

  /* Skills filter */
  const rows = $$('.skills tbody tr');
  $$('.filter').forEach((btn) => btn.addEventListener('click', () => {
    $$('.filter').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    const f = btn.dataset.filter;
    rows.forEach((r) => { r.hidden = f !== 'all' && r.dataset.cat !== f; });
  }));

  /* Flip cards */
  $$('.flip-btn').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));

  /* CV language toggle */
  const cvMail = $('.cv-mail');
  $$('input[name="cvlang"]').forEach((r) => r.addEventListener('change', () => {
    const c = data.i18n.cv[r.value];
    cvMail.href = `mailto:${data.email}?subject=${encodeURIComponent(c.subject)}&body=${encodeURIComponent(c.body)}`;
  }));

  /* Copy email */
  const copyBtn = $('.copy');
  if (copyBtn) {
    const status = $('.copy-status');
    copyBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copyBtn.dataset.copy); status.textContent = data.i18n.copied; }
      catch { const sel = getSelection(); const range = document.createRange(); range.selectNodeContents($('.email')); sel.removeAllRanges(); sel.addRange(range); }
      setTimeout(() => { status.textContent = ''; }, 2000);
    });
  }
})();
