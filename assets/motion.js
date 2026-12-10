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
  const buzz = (ms = 8) => { try { if (navigator.vibrate) navigator.vibrate(ms); } catch (e) { /* not supported */ } };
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
  const revealSel = '.reveal:not(.flip), .sec-note, .more-head, .proj-filters, .view-sw, .peg-src, .edu-h, .talk-text, .reach > li';

  let mm = null, tickers = [];
  const addTicker = (fn) => { g.ticker.add(fn); tickers.push(fn); };

  function build() {
    root.classList.add('gsap-on');
    mm = g.matchMedia();
    mm.add({ desk: '(min-width: 900px)', wide: '(min-width: 1181px)', mob: '(max-width: 899px)' }, (ctx) => {
      const { desk, wide, mob } = ctx.conditions;
      const cleanups = [];
      if (mob) { root.classList.add('mob-fun'); cleanups.push(() => root.classList.remove('mob-fun')); }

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
      } else {
        g.to('.hero-visual', { y: 70, rotation: -5, scale: 0.9, ease: 'none', scrollTrigger: { trigger: '.hero-visual', start: 'top 30%', end: 'bottom top', scrub: true } });
      }

      /* ---------- Section labels: wipe in from the left ---------- */
      $$('.sec-head .kicker').forEach((k) => {
        g.fromTo(k, { clipPath: 'inset(0% 100% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.2, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: k, start: 'top 90%', once: true } });
      });

      /* ---------- Headings: words rise out of their mask with a slight turn ---------- */
      $$('h2.rise').forEach((h) => {
        if (h.classList.contains('talk-h')) return;
        g.from($$('.rw > i', h), { yPercent: 118, rotation: 7, transformOrigin: '0% 100%', duration: 1.25, stagger: 0.055, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
      });

      /* ---------- Shared reveal: rise and fade, in batches ---------- */
      const areas = mob ? $$('.area') : [];
      const reveals = $$(revealSel).filter((el) => !areas.includes(el));
      areas.forEach((a) => a.classList.remove('reveal'));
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
        const amp = desk ? 36 : 16;
        g.fromTo(note, { '--py': `${amp}px` }, { '--py': `${-amp}px`, ease: 'none', scrollTrigger: { trigger: note, start: 'top bottom', end: 'bottom top', scrub: true } });
      });

      /* ---------- About (phones): cards swing in from alternating sides and light up mid-screen ---------- */
      areas.forEach((a, i) => {
        const s = i % 2 ? 1 : -1;
        g.fromTo(a, { x: s * 90, rotation: s * 7, opacity: 0 }, { x: 0, rotation: 0, opacity: 1, ease: 'power2.out', scrollTrigger: { trigger: a, start: 'top bottom', end: 'top 70%', scrub: 0.6 } });
        const icon = $('.icon', a);
        if (icon) g.from(icon, { rotation: -120, scale: 0.3, duration: 1.1, ease: 'back.out(2.4)', clearProps: 'transform', scrollTrigger: { trigger: a, start: 'top 75%', once: true } });
        ST.create({ trigger: a, start: 'top 58%', end: 'bottom 42%', toggleClass: 'is-hot' });
      });

      /* ---------- Path (phones): the rail draws down and each stop lights up as it passes ---------- */
      const path = $('.path');
      if (path && mob) {
        g.fromTo(path, { '--rail': 0 }, { '--rail': 1, ease: 'none', scrollTrigger: { trigger: path, start: 'top 80%', end: 'bottom 55%', scrub: 0.5 } });
        $$(':scope > li:not(.path-arr)', path).forEach((li) => ST.create({ trigger: li, start: 'top 66%', toggleClass: 'lit' }));
        cleanups.push(() => path.style.removeProperty('--rail'));
      }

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

      const board = $('.pegboard');
      if (mob && board) {
        pegs.forEach((p) => p.style.setProperty('--k', g.utils.random(0.6, 1.3).toFixed(2)));
        const tap = (e) => {
          const p = e.target.closest('.peg'); if (!p) return;
          p.classList.remove('tap'); void p.offsetWidth; p.classList.add('tap'); buzz();
        };
        board.addEventListener('pointerdown', tap);
        // Pegs hang from their hooks: a scroll flick sets them swaying, a spring settles them.
        let a = 0, w = 0, live = false;
        const sway = ST.create({ trigger: board, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { w += g.utils.clamp(-1.5, 1.5, -s.getVelocity() * 0.0003); live = true; } });
        addTicker(() => {
          if (!live) return;
          w += -a * 0.03; w *= 0.92; a = g.utils.clamp(-16, 16, a + w);
          if (Math.abs(a) < 0.02 && Math.abs(w) < 0.01) { a = 0; w = 0; live = false; }
          board.style.setProperty('--sway', `${a.toFixed(2)}deg`);
        });
        cleanups.push(() => { board.removeEventListener('pointerdown', tap); sway.kill(); board.style.removeProperty('--sway'); });
      }

      /* ---------- Projects (phones): each diagram tips up off the table as it arrives ---------- */
      if (mob) {
        $$('.stage.is-static .device-in').forEach((d) => {
          g.fromTo(d, { rotationX: 34, y: 30, scale: 0.88, transformPerspective: 900, transformOrigin: '50% 100%' },
            { rotationX: 0, y: 0, scale: 1, ease: 'power2.out', scrollTrigger: { trigger: d.parentElement, start: 'top bottom', end: 'top 55%', scrub: 0.6 } });
        });
        $$('.stage.is-static .st-proj h3').forEach((h) => {
          g.from(h, { x: -60, skewX: -16, opacity: 0, duration: 1.1, scrollTrigger: { trigger: h, start: 'top 88%', once: true } });
        });

        /* Headings lean with your scroll speed and spring back when you stop */
        const heads = $$('.sec-head h2');
        const to = heads.map((h) => g.quickTo(h, 'skewY', { duration: 0.45, ease: 'power3' }));
        let sk = 0, moving = false;
        ST.create({ start: 0, end: 'max', onUpdate: (s) => { sk = g.utils.clamp(-6, 6, s.getVelocity() / -350); moving = true; } });
        addTicker(() => {
          if (!moving) return;
          sk *= 0.88; if (Math.abs(sk) < 0.05) { sk = 0; moving = false; }
          to.forEach((f) => f(sk));
        });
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
      } else if (flips.length && mob) {
        // Dealt in from alternating sides; the first card peeks at its back so you know it turns.
        flips.forEach((f, i) => {
          const s = i % 2 ? 1 : -1;
          const peek = () => {
            const inner = $('.flip-in', f);
            if (!inner || f.querySelector('[aria-pressed="true"]')) return;
            g.timeline().set(inner, { transition: 'none' })
              .to(inner, { rotationY: -42, duration: 0.45, ease: 'power2.out' })
              .to(inner, { rotationY: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)' })
              .set(inner, { clearProps: 'transform,transition' });
          };
          g.fromTo(f, { x: s * 130, y: 40, rotation: s * 12, opacity: 0 }, {
            x: 0, y: 0, rotation: 0, opacity: 1, duration: 1.2, ease: 'back.out(1.3)', clearProps: 'transform,opacity',
            scrollTrigger: { trigger: f, start: 'top 88%', once: true }, onComplete: i === 0 ? peek : undefined,
          });
        });
      } else if (flips.length) {
        g.set(flips, { y: 56, opacity: 0 });
        ST.batch(flips, { start: 'top 90%', once: true, onEnter: (b) => g.to(b, { y: 0, opacity: 1, stagger: 0.09, clearProps: 'transform,opacity' }) });
      }

      /* ---------- Contact: the form card unfolds, the badge drops on its strap and keeps swinging ---------- */
      const cv = $('.talk-grid'), qr = $('.qr'), formCard = $('.talk-form');
      if (cv) {
        let swingOn = false;
        if (formCard) {
          const fields = $$(':scope > .seg, :scope > .f-row, :scope > .field, :scope > .f-foot', formCard);
          const ft = g.timeline({ paused: true });
          ft.fromTo(formCard, { clipPath: 'inset(8% 18% 8% 18% round 28px)', opacity: 0 }, { clipPath: 'inset(0% 0% 0% 0% round 28px)', opacity: 1, duration: 1.3, ease: 'expo.inOut', clearProps: 'clipPath,opacity' })
            .from(fields, { y: 26, opacity: 0, stagger: 0.07, duration: 1, clearProps: 'transform,opacity' }, 0.55);
          g.set(formCard, { opacity: 0 });
          ST.create({ trigger: formCard, start: 'top 85%', once: true, onEnter: () => ft.play() });
        }
        if (qr) {
          g.set(qr, { opacity: 0 });
          ST.create({ trigger: qr, start: 'top 92%', once: true, onEnter: () => g.fromTo(qr, { y: -320, rotation: 34, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 2, ease: 'elastic.out(1, 0.32)', onComplete: () => { swingOn = true; } }) });
        }
        if (qr && fine && desk) {
          let a = 0, w = 0;
          const push = (e) => { if (swingOn) w += g.utils.clamp(-1.2, 1.2, e.movementX * 0.035); };
          cv.addEventListener('pointermove', push);
          // Damped pendulum: pointer movement pushes the badge, a spring pulls it back.
          const t = () => { if (!swingOn) return; w += -a * 0.045; w *= 0.95; a += w; if (Math.abs(a) > 0.01 || Math.abs(w) > 0.001) g.set(qr, { rotation: a }); };
          addTicker(t);
          cleanups.push(() => { cv.removeEventListener('pointermove', push); g.set(qr, { clearProps: 'transform' }); });
        } else if (qr) {
          // Touch: scrolling sets the badge swinging on its strap, a tap gives it a push.
          let a = 0, w = 0;
          const kick = (e) => { if (!swingOn) return; const r = qr.getBoundingClientRect(); w += e.clientX < r.left + r.width / 2 ? 2.4 : -2.4; buzz(); };
          qr.addEventListener('pointerdown', kick);
          const sv = ST.create({ trigger: cv, start: 'top bottom', end: 'bottom top', onUpdate: (s) => { if (swingOn) w += g.utils.clamp(-0.9, 0.9, s.getVelocity() * 0.00035); } });
          addTicker(() => { if (!swingOn) return; w += -a * 0.045; w *= 0.95; a = g.utils.clamp(-28, 28, a + w); if (Math.abs(a) > 0.01 || Math.abs(w) > 0.001) g.set(qr, { rotation: a }); });
          cleanups.push(() => { qr.removeEventListener('pointerdown', kick); sv.kill(); g.set(qr, { clearProps: 'transform' }); });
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
        } else {
          // Touch: tap the word and a wave runs out from your finger.
          const h = $('.talk-h');
          const wave = (e) => {
            const d = letters.map((l) => { const r = l.getBoundingClientRect(); return Math.abs(e.clientX - (r.left + r.width / 2)); });
            const at = d.indexOf(Math.min(...d));
            letters.forEach((l, i) => {
              const k = Math.abs(i - at);
              g.timeline({ delay: k * 0.055 })
                .to(l, { y: -Math.max(18, 60 - k * 7), scale: 1.12, duration: 0.22, ease: 'power2.out' })
                .to(l, { y: 0, scale: 1, duration: 0.8, ease: 'bounce.out' });
            });
            buzz();
          };
          h.addEventListener('pointerdown', wave);
          cleanups.push(() => { h.removeEventListener('pointerdown', wave); g.set(letters, { clearProps: 'y,scale' }); });
        }
      }
      const blob = $('.blob');
      if (blob) g.fromTo(blob, { '--bs': 0.35 }, { '--bs': 1, ease: 'none', scrollTrigger: { trigger: '.talk', start: 'top 85%', end: 'center center', scrub: 1 } });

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
