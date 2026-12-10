/* Motion layer (GSAP + ScrollTrigger).
   One voice for the whole page: expo.out for entrances, springs for things you touch.
   If GSAP fails to load or motion is off, this file does nothing and site.js keeps
   its simpler CSS reveals, so the page never depends on it. */
(() => {
  'use strict';
  const root = document.documentElement;
  const g = window.gsap, ST = window.ScrollTrigger;
  if (!g || !ST) return;
  g.registerPlugin(ST);

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const motionOn = () => !root.classList.contains('no-motion');
  const loadedAt = performance.now();
  let introDone = false;

  g.defaults({ ease: 'expo.out', duration: 1.1 });

  /* Things that need splitting once, whatever happens to motion later */
  const talkInner = $('.talk-h > span');
  if (talkInner && !talkInner.querySelector('.lt')) {
    const txt = talkInner.textContent;
    talkInner.textContent = '';
    [...txt].forEach((c) => {
      if (c === ' ') { talkInner.append(' '); return; }
      const s = document.createElement('span'); s.className = 'lt'; s.textContent = c; talkInner.append(s);
    });
  }
  const letters = $$('.talk-h .lt');

  // Generic reveal targets. They leave the CSS reveal system for good so the two never fight.
  const revealSel = '.reveal:not(.flip):not(.cv-card), .sec-note, .more-head, .proj-filters, .peg-src, .table-details, .edu-h, .talk-main';

  let mm = null, tickers = [];
  const addTicker = (fn) => { g.ticker.add(fn); tickers.push(fn); };

  function build() {
    root.classList.add('gsap-on');
    mm = g.matchMedia();
    mm.add({ desk: '(min-width: 900px)', wide: '(min-width: 1181px)', mob: '(max-width: 899px)' }, (ctx) => {
      const { desk, wide } = ctx.conditions;
      const cleanups = [];

      /* ---------- Hero: opening sequence (only on a fresh load) ---------- */
      const chars = $$('.name .ch');
      const canIntro = !introDone && chars.length && performance.now() - loadedAt < 2500 && getComputedStyle(chars[0]).opacity === '0';
      introDone = true;
      if (canIntro) {
        chars.forEach((c) => { c.style.animation = 'none'; c.style.translate = 'none'; c.style.rotate = 'none'; c.style.filter = 'none'; });
        g.set('.name', { perspective: 900 });
        const tl = g.timeline({ delay: 0.1 });
        tl.from('.top-in > *', { y: -24, opacity: 0, duration: 0.9, stagger: 0.06, clearProps: 'transform,opacity' }, 0)
          .from('.eyebrow', { y: 18, opacity: 0, duration: 0.9 }, 0.1)
          .fromTo(chars, { opacity: 0, yPercent: 110, rotationX: -85, transformOrigin: '50% 100%' },
            { opacity: 1, yPercent: 0, rotationX: 0, duration: 1.3, stagger: 0.045 }, 0.15)
          .fromTo('.portrait', { clipPath: 'inset(100% 0% 0% 0% round 30px)' }, { clipPath: 'inset(0% 0% 0% 0% round 30px)', duration: 1.5, ease: 'expo.inOut' }, 0.2)
          .from('.portrait img', { scale: 1.75, duration: 1.9, clearProps: 'transform' }, 0.2)
          .from('.orb', { opacity: 0, scale: 0.7, duration: 2.2 }, 0.3)
          .from('.lede, .bio', { y: 26, opacity: 0, stagger: 0.08 }, 0.75)
          .from('.stats li', { y: 26, opacity: 0, stagger: 0.08 }, 0.9)
          .from('.hero .cta > *', { y: 22, opacity: 0, stagger: 0.08, clearProps: 'transform,opacity' }, 1.0)
          .from('.chip3d', { x: -90, y: 50, rotation: -40, opacity: 0, duration: 1.4, ease: 'back.out(1.6)' }, 1.0)
          .from('.stack', { y: -140, rotation: -22, opacity: 0, duration: 1, ease: 'back.out(2)' }, 1.15)
          .from('.scroll-cue', { opacity: 0, y: -10, duration: 0.8 }, 1.5);
      }

      /* Hero scroll-out: copy drifts up and fades, the visual sinks and turns a little */
      if (desk) {
        const hs = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true };
        g.to('.hero-copy', { y: -140, opacity: 0.15, ease: 'none', scrollTrigger: hs });
        g.to('.hero-visual', { y: 110, rotation: 4, scale: 0.93, ease: 'none', scrollTrigger: { ...hs } });
      }

      /* ---------- Section labels: wipe in from the left ---------- */
      $$('.sec-head .kicker, .cv-card .kicker').forEach((k) => {
        g.fromTo(k, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: k, start: 'top 90%', once: true } });
      });

      /* ---------- Headings: words rise out of their mask with a slight turn ---------- */
      $$('h2.rise').forEach((h) => {
        if (h.classList.contains('talk-h')) return;
        g.from($$('.rw > i', h), { yPercent: 118, rotation: 7, transformOrigin: '0% 100%', duration: 1.25, stagger: 0.055, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
      });

      /* ---------- Shared reveal: rise and fade, in batches ---------- */
      const reveals = $$(revealSel);
      reveals.forEach((el) => el.classList.remove('reveal'));
      const pending = reveals.filter((el) => el.getBoundingClientRect().bottom > 0);
      g.set(pending, { y: 56, opacity: 0 });
      ST.batch(pending, {
        start: 'top 90%', once: true,
        onEnter: (b) => g.to(b, { y: 0, opacity: 1, duration: 1.2, stagger: 0.09, overwrite: true, clearProps: 'transform,opacity' }),
      });

      /* ---------- Sticky notes: slapped on, pin pressed in after; float a little with scroll ---------- */
      $$('.note:not(.st-note):not(.note-toolkit)').forEach((note) => {
        if (getComputedStyle(note).display === 'none') return;
        const pin = $('.pin', note);
        g.set(note, { opacity: 0 });
        const tl = g.timeline({ paused: true });
        tl.call(() => { note.style.animation = 'none'; })
          .fromTo(note, { opacity: 0, scale: 1.4, y: -40, rotation: '+=16' }, { opacity: 1, scale: 1, y: 0, rotation: '-=16', duration: 0.75, ease: 'back.out(2.2)' })
          .from(pin, { y: -26, scale: 1.8, opacity: 0, duration: 0.5, ease: 'bounce.out' }, 0.35)
          .call(() => { g.set(note, { clearProps: 'transform,opacity' }); if (pin) g.set(pin, { clearProps: 'transform,opacity' }); note.style.animation = ''; });
        ST.create({ trigger: note, start: 'top 90%', once: true, onEnter: () => tl.play() });
        if (desk) g.fromTo(note, { '--py': '36px' }, { '--py': '-36px', ease: 'none', scrollTrigger: { trigger: note, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      /* ---------- About: area panels lift in one after another ---------- */
      // (covered by the shared reveal; the icons draw themselves via CSS)

      /* ---------- Marquee: speed and direction follow your scroll ---------- */
      const mq = $('.marquee-track');
      const mqAnim = mq && mq.getAnimations ? mq.getAnimations()[0] : null;
      if (mqAnim) {
        let rate = 1, target = 1, dir = 1;
        ST.create({ trigger: '.marquee', start: 'top bottom', end: 'bottom top', onUpdate: (self) => {
          const v = self.getVelocity();
          if (Math.abs(v) > 30) dir = v > 0 ? 1 : -1;
          target = dir * (1 + Math.min(Math.abs(v) / 260, 7));
        } });
        const t = () => { target += (dir - target) * 0.04; rate += (target - rate) * 0.12; mqAnim.playbackRate = rate; };
        addTicker(t);
        cleanups.push(() => { mqAnim.playbackRate = 1; });
      }

      /* ---------- Pegboard: pegs drop onto their hooks ---------- */
      const pegs = $$('.peg');
      if (pegs.length) {
        g.set(pegs, { opacity: 0 });
        ST.create({ trigger: '.pegboard', start: 'top 82%', once: true, onEnter: () => {
          g.set(pegs, { transition: 'none' });
          g.fromTo(pegs, { y: -110, opacity: 0, rotation: () => g.utils.random(-55, 55) },
            { y: 0, opacity: 1, rotation: 0, duration: 1.5, ease: 'elastic.out(1, 0.5)', stagger: { amount: 0.9, from: 'random' }, clearProps: 'transform,opacity,transition' });
        } });
      }

      /* ---------- More projects: rows slide in ---------- */
      const rows = $$('.more-list > li').filter((li) => !li.hidden && li.getBoundingClientRect().bottom > 0);
      g.set(rows, { x: -36, opacity: 0 });
      ST.batch(rows, { start: 'top 94%', once: true, onEnter: (b) => g.to(b, { x: 0, opacity: 1, duration: 1, stagger: 0.05, overwrite: true, clearProps: 'transform,opacity' }) });

      /* ---------- Roles: dealt from one stack into the row (wide screens) ---------- */
      const flips = $$('.flip');
      flips.forEach((f) => f.classList.remove('reveal'));
      if (flips.length && wide) {
        const list = $('.flips');
        const deal = g.timeline({ paused: true });
        deal.fromTo(flips, {
          x: (i, el) => { const lr = list.getBoundingClientRect(), r = el.getBoundingClientRect(); return lr.left + lr.width / 2 - (r.left + r.width / 2); },
          y: 140, rotation: (i) => (i - (flips.length - 1) / 2) * 7, opacity: 0,
        }, { x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.4, stagger: 0.08, ease: 'expo.out', clearProps: 'transform,opacity' });
        g.set(flips, { opacity: 0 });
        ST.create({ trigger: list, start: 'top 82%', once: true, onEnter: () => deal.play() });
      } else if (flips.length) {
        g.set(flips, { y: 56, opacity: 0 });
        ST.batch(flips, { start: 'top 90%', once: true, onEnter: (b) => g.to(b, { y: 0, opacity: 1, stagger: 0.09, clearProps: 'transform,opacity' }) });
      }

      /* ---------- CV: card unfolds, the badge drops on its strap and keeps swinging ---------- */
      const cv = $('.cv-card'), qr = $('.qr');
      if (cv) {
        cv.classList.remove('reveal');
        const left = cv.firstElementChild ? [...cv.firstElementChild.children] : [];
        let swingOn = false;
        const tl = g.timeline({ paused: true });
        tl.fromTo(cv, { clipPath: 'inset(6% 22% 6% 22% round 32px)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 32px)', opacity: 1, duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath,opacity' })
          .from(left, { y: 30, opacity: 0, stagger: 0.07, duration: 1, clearProps: 'transform,opacity' }, 0.6);
        if (qr) tl.fromTo(qr, { y: -320, rotation: 34, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 2, ease: 'elastic.out(1, 0.32)', onComplete: () => { swingOn = true; } }, 0.7);
        g.set(cv, { opacity: 0 });
        ST.create({ trigger: cv, start: 'top 82%', once: true, onEnter: () => tl.play() });
        if (qr && fine) {
          let a = 0, w = 0;
          const push = (e) => { if (swingOn) w += g.utils.clamp(-1.2, 1.2, e.movementX * 0.035); };
          cv.addEventListener('pointermove', push);
          // Damped pendulum: pointer movement pushes the badge, a spring pulls it back.
          const t = () => { if (!swingOn) return; w += -a * 0.045; w *= 0.95; a += w; if (Math.abs(a) > 0.01 || Math.abs(w) > 0.001) g.set(qr, { rotation: a }); };
          addTicker(t);
          cleanups.push(() => { cv.removeEventListener('pointermove', push); g.set(qr, { clearProps: 'transform' }); });
        }
      }

      /* ---------- Contact finale ---------- */
      if (letters.length) {
        g.fromTo(letters, { yPercent: 105, rotation: (i) => (i % 2 ? 14 : -14), opacity: 0 },
          { yPercent: 0, rotation: 0, opacity: 1, ease: 'power3.out', stagger: 0.06, scrollTrigger: { trigger: '.talk-h', start: 'top bottom', end: 'bottom bottom', scrub: 1 } });
        if (fine && desk) {
          const talk = $('.talk');
          const qy = letters.map((l) => g.quickTo(l, 'y', { duration: 0.7, ease: 'power3' }));
          const qs = letters.map((l) => g.quickTo(l, 'scale', { duration: 0.7, ease: 'power3' }));
          const onMove = (e) => letters.forEach((l, i) => {
            const r = l.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
            const f = Math.max(0, 1 - Math.hypot(dx, dy) / 300);
            qy[i](-f * 70); qs[i](1 + f * 0.12);
          });
          const onLeave = () => letters.forEach((l, i) => { qy[i](0); qs[i](1); });
          talk.addEventListener('pointermove', onMove); talk.addEventListener('pointerleave', onLeave);
          cleanups.push(() => { talk.removeEventListener('pointermove', onMove); talk.removeEventListener('pointerleave', onLeave); });
        }
      }
      const blob = $('.blob');
      if (blob) g.fromTo(blob, { scale: 0.35 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: '.talk', start: 'top 85%', end: 'center center', scrub: 1 } });

      return () => { cleanups.forEach((f) => f()); tickers.forEach((t) => g.ticker.remove(t)); tickers = []; };
    });
  }

  function teardown() {
    if (mm) { mm.revert(); mm = null; }
    tickers.forEach((t) => g.ticker.remove(t)); tickers = [];
    root.classList.remove('gsap-on');
  }

  if (motionOn()) build();

  // Follow the Motion switch.
  new MutationObserver(() => {
    if (!motionOn() && mm) teardown();
    else if (motionOn() && !mm) { build(); ST.refresh(); }
  }).observe(root, { attributes: true, attributeFilter: ['class'] });

  // Layout settles after fonts, images and the first layout pass; recompute trigger positions then.
  requestAnimationFrame(() => requestAnimationFrame(() => ST.refresh()));
  addEventListener('load', () => ST.refresh());
  if (document.fonts) document.fonts.ready.then(() => ST.refresh());
})();
