(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const ease = (t) => 1 - Math.pow(1 - t, 3);
  const root = document.documentElement;
  const data = JSON.parse($('#site-data').textContent);
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const store = { get: (k) => { try { return localStorage.getItem(k); } catch { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };
  const motionOn = () => !root.classList.contains('no-motion');
  const onScrollFns = [];
  const onMotionFns = [];

  /* ---------- Sound (off by default, WebAudio blips) ---------- */
  let soundOn = store.get('rb-sound') === 'on';
  let actx = null;
  const blip = (freq = 620, dur = 0.05, type = 'sine') => {
    if (!soundOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
      o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 1.25, t + dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.045, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + dur + 0.02);
    } catch {}
  };
  document.addEventListener('pointerover', (e) => { if (e.pointerType === 'mouse' && e.target.closest('.btn, .sw, .peg-btn, .more-row, .flip-btn, .chip-link, .nav a, .peg')) { const el = e.target.closest('.btn, .sw, .peg-btn, .more-row, .flip-btn, .chip-link, .nav a, .peg'); if (!el.contains(e.relatedTarget)) blip(880, 0.03); } });
  document.addEventListener('click', (e) => { if (e.target.closest('button, a')) blip(520, 0.07, 'triangle'); });

  /* ---------- Switches: motion and sound ---------- */
  const swMotion = $('[data-sw="motion"]');
  const swSound = $('[data-sw="sound"]');
  const syncSwitches = () => { swMotion.setAttribute('aria-pressed', String(motionOn())); swSound.setAttribute('aria-pressed', String(soundOn)); };
  swMotion.addEventListener('click', () => {
    const off = motionOn();
    root.classList.toggle('no-motion', off);
    store.set('rb-motion', off ? 'off' : 'on');
    syncSwitches();
    onMotionFns.forEach((f) => f());
  });
  swSound.addEventListener('click', () => { soundOn = !soundOn; store.set('rb-sound', soundOn ? 'on' : 'off'); syncSwitches(); blip(700, 0.08); });
  syncSwitches();

  /* ---------- Smooth scroll (Lenis, only with motion on) ---------- */
  let lenis = null;
  const startLenis = () => {
    if (lenis || !motionOn() || !window.Lenis) return;
    lenis = new window.Lenis({ lerp: 0.11, anchors: { offset: -72 }, autoRaf: true });
    lenis.on('scroll', () => tick());
  };
  const stopLenis = () => { if (lenis) { lenis.destroy(); lenis = null; } };
  onMotionFns.push(() => (motionOn() ? startLenis() : stopLenis()));
  if (window.Lenis) startLenis(); else window.addEventListener('load', startLenis);

  /* ---------- Theme: pull cord ---------- */
  const cord = $('.cord');
  const setTheme = (th) => {
    root.dataset.theme = th; store.set('rb-theme', th);
    $('meta[name="theme-color"]').content = th === 'dark' ? '#0b1220' : '#ffeaf3';
    orbColor();
  };
  if (root.dataset.theme !== 'dark' && root.dataset.theme !== 'pink') root.dataset.theme = 'dark';
  const burst = (x, y, color) => {
    const b = document.createElement('div');
    b.className = 'theme-burst'; b.setAttribute('aria-hidden', 'true');
    b.style.cssText = `translate:${x}px ${y}px;--bc:${color}`;
    for (let i = 0; i < 14; i++) {
      const a = (i / 14) * Math.PI * 2 + Math.random() * 0.4, d = 60 + Math.random() * 70;
      const s = document.createElement('i');
      s.style.cssText = `--sx:${(Math.cos(a) * d).toFixed(1)}px;--sy:${(Math.sin(a) * d).toFixed(1)}px;--sd:${Math.round(Math.random() * 90)}ms`;
      b.appendChild(s);
    }
    document.body.appendChild(b);
    setTimeout(() => b.remove(), 1200);
  };
  const toggleTheme = () => {
    const next = root.dataset.theme === 'pink' ? 'dark' : 'pink';
    blip(next === 'pink' ? 520 : 300, 0.14, 'triangle');
    const knob = cord && $('.cord-knob', cord);
    if (!knob || !motionOn() || !document.startViewTransition) { setTheme(next); return; }
    const r = knob.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    root.style.setProperty('--vt-x', `${x}px`); root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40}px`);
    knob.classList.remove('is-flash'); void knob.offsetWidth; knob.classList.add('is-flash');
    burst(x, y, next === 'pink' ? '#ff6fae' : '#52d4dd');
    document.startViewTransition(() => setTheme(next));
  };
  if (cord) {
    let drag = null, spring = 0;
    const set = (pull, swing) => { cord.style.setProperty('--pull', `${pull}px`); cord.style.setProperty('--swing', `${swing}deg`); };
    const release = (pull, vx) => {
      // Damped spring back to rest, with a little sideways swing.
      let p = pull, v = 0, s = clamp(vx * 0.6, -18, 18), sv = 0;
      cancelAnimationFrame(spring);
      const step = () => {
        v += (-p * 0.18) - v * 0.22; p += v;
        sv += (-s * 0.12) - sv * 0.1; s += sv;
        set(Math.max(p, -6), s);
        if (Math.abs(p) > 0.3 || Math.abs(v) > 0.3 || Math.abs(s) > 0.3) spring = requestAnimationFrame(step); else set(0, 0);
      };
      if (motionOn()) step(); else set(0, 0);
    };
    cord.addEventListener('pointerdown', (e) => { drag = { y: e.clientY, x: e.clientX, lx: e.clientX, vx: 0, max: 0 }; cord.setPointerCapture(e.pointerId); cancelAnimationFrame(spring); e.preventDefault(); });
    cord.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const pull = clamp(e.clientY - drag.y, 0, 90);
      drag.vx = e.clientX - drag.lx; drag.lx = e.clientX; drag.max = Math.max(drag.max, pull);
      set(pull, clamp((e.clientX - drag.x) * -0.25, -20, 20));
    });
    const end = (e) => {
      if (!drag) return;
      const pull = clamp(e.clientY - drag.y, 0, 90);
      if (drag.max > 36 || drag.max < 3) toggleTheme(); // a pull, or a plain click
      release(drag.max < 3 ? 22 : pull, drag.vx);
      drag = null;
    };
    cord.addEventListener('pointerup', end);
    cord.addEventListener('pointercancel', () => { drag = null; release(0, 0); });
    cord.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleTheme(); release(26, 0); } });
  }

  /* ---------- Mobile menu ---------- */
  const menuBtn = $('.menu-btn');
  const nav = $('#nav');
  const setMenu = (open) => { nav.classList.toggle('is-open', open); menuBtn.setAttribute('aria-expanded', String(open)); };
  menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
  $$('a', nav).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); menuBtn.focus(); } });

  /* ---------- Section counter, progress bar, scroll spy ---------- */
  const secEls = data.sections.map((id) => document.getElementById(id)).filter(Boolean);
  const secN = $('.sec-n');
  const prog = $('.prog');
  const spyLinks = new Map($$('[data-spy]').map((a) => [a.dataset.spy, a]));
  let lastSec = -1;
  onScrollFns.push(() => {
    const max = root.scrollHeight - innerHeight;
    prog.style.setProperty('--p', max > 0 ? (scrollY / max).toFixed(4) : 0);
    const line = innerHeight * 0.4;
    let cur = 0;
    secEls.forEach((el, i) => { if (el.getBoundingClientRect().top <= line) cur = i; });
    if (cur !== lastSec) {
      lastSec = cur;
      secN.textContent = String(cur + 1).padStart(2, '0');
      const id = secEls[cur].id;
      spyLinks.forEach((a, k) => { const on = k === id; a.classList.toggle('is-active', on); on ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'); });
    }
  });

  /* ---------- Split headings into words for the rise effect ---------- */
  $$('.rise').forEach((el) => {
    let k = 0;
    const wrap = (node) => {
      [...node.childNodes].forEach((n) => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach((w) => {
            if (!w) return;
            if (/^\s+$/.test(w)) { frag.append(w); return; }
            const s = document.createElement('span'); s.className = 'rw'; s.style.setProperty('--k', k++);
            const i = document.createElement('i'); i.textContent = w; s.append(i); frag.append(s);
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1 && n.tagName !== 'BR') wrap(n);
      });
    };
    wrap(el);
  });

  /* ---------- Reveal on scroll ---------- */
  const revealEls = $$('.reveal, .rise, .area, .layers, .page, .coin-item, .talk-h');
  if (!('IntersectionObserver' in window)) revealEls.forEach((el) => el.classList.add('is-in'));
  else {
    const ro = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); ro.unobserve(en.target); } }), { threshold: 0.15, rootMargin: '0px 0px -5% 0px' });
    revealEls.forEach((el) => {
      if (el.classList.contains('reveal') || el.classList.contains('page')) { const sib = [...el.parentElement.children].indexOf(el); el.style.setProperty('--d', `${Math.min(sib, 5) * 80}ms`); }
      ro.observe(el);
    });
  }

  /* ---------- Count-up stats ---------- */
  $$('[data-count]').forEach((b, i) => {
    const target = parseInt(b.dataset.count, 10);
    if (!motionOn() || !target) return;
    const t0 = performance.now() + 500 + i * 120, dur = 1400;
    const step = (now) => { const k = clamp((now - t0) / dur, 0, 1); b.textContent = Math.round(ease(k) * target); if (k < 1) requestAnimationFrame(step); };
    b.textContent = '0'; requestAnimationFrame(step);
  });

  /* ---------- Orb: a rotating cloud of points, like an embedding space ---------- */
  const orb = $('.orb');
  let orbRGB = '82,212,221';
  function orbColor() {
    const v = getComputedStyle(root).getPropertyValue('--accent').trim();
    const m = v.match(/^#([0-9a-f]{6})$/i);
    orbRGB = m ? [0, 2, 4].map((i) => parseInt(m[1].slice(i, i + 2), 16)).join(',') : (root.dataset.theme === 'dark' ? '82,212,221' : '40,105,232');
    drawOrb();
  }
  const N = 460, pts = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.399963;
    const jitter = 1 + (Math.sin(i * 12.9898) * 43758.5453 % 1) * 0.06;
    pts.push([Math.cos(th) * r * jitter, y * jitter, Math.sin(th) * r * jitter]);
  }
  const pairs = [];
  for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
    const dx = pts[i][0] - pts[j][0], dy = pts[i][1] - pts[j][1], dz = pts[i][2] - pts[j][2];
    if (dx * dx + dy * dy + dz * dz < 0.018) pairs.push([i, j]);
  }
  let ang = 0, tiltX = 0.35, mx = 0, my = 0, orbVisible = true, orbRaf = 0;
  const ctx2 = orb && orb.getContext('2d');
  const proj = new Float32Array(N * 3);
  function drawOrb() {
    if (!ctx2) return;
    const dpr = Math.min(devicePixelRatio || 1, 2), w = orb.clientWidth, h = orb.clientHeight;
    if (orb.width !== Math.round(w * dpr)) { orb.width = Math.round(w * dpr); orb.height = Math.round(h * dpr); }
    ctx2.setTransform(dpr, 0, 0, dpr, 0, 0); ctx2.clearRect(0, 0, w, h);
    const R = w * 0.4, cx = w / 2, cy = h / 2;
    const ay = ang + mx * 0.6, ax = tiltX + my * 0.4;
    const sy = Math.sin(ay), cyy = Math.cos(ay), sx = Math.sin(ax), cxx = Math.cos(ax);
    for (let i = 0; i < N; i++) {
      const [x, y, z] = pts[i];
      const x1 = x * cyy + z * sy, z1 = -x * sy + z * cyy;
      const y2 = y * cxx - z1 * sx, z2 = y * sx + z1 * cxx;
      const s = 1 / (1.9 - z2 * 0.7);
      proj[i * 3] = cx + x1 * R * s * 1.4; proj[i * 3 + 1] = cy + y2 * R * s * 1.4; proj[i * 3 + 2] = (z2 + 1) / 2;
    }
    ctx2.lineWidth = 0.6;
    for (const [i, j] of pairs) {
      const d = (proj[i * 3 + 2] + proj[j * 3 + 2]) / 2;
      ctx2.strokeStyle = `rgba(${orbRGB},${(d * 0.22).toFixed(3)})`;
      ctx2.beginPath(); ctx2.moveTo(proj[i * 3], proj[i * 3 + 1]); ctx2.lineTo(proj[j * 3], proj[j * 3 + 1]); ctx2.stroke();
    }
    for (let i = 0; i < N; i++) {
      const d = proj[i * 3 + 2];
      ctx2.fillStyle = `rgba(${orbRGB},${((0.15 + d * 0.75) * (1 - tagK * 0.55)).toFixed(3)})`;
      ctx2.beginPath(); ctx2.arc(proj[i * 3], proj[i * 3 + 1], 0.6 + d * 1.7, 0, 6.2832); ctx2.fill();
    }
    drawTags();
  }

  /* ---------- Skill globe: hovering the photo puts the toolkit on the sphere ---------- */
  const visual = $('.hero-visual'), portrait = $('.portrait');
  const tagWrap = document.createElement('div');
  tagWrap.className = 'orb-tags'; tagWrap.setAttribute('aria-hidden', 'true');
  // One list, groups interleaved so the colours mix around the ring.
  const groups = $$('.stack-pop > div').map((grp) => $$('li', grp).map((li) => li.textContent));
  const tags = [];
  for (let r = 0; groups.some((g) => r < g.length); r++) groups.forEach((g, gi) => {
    if (r >= g.length) return;
    const t = document.createElement('span'); t.className = `orb-tag t${gi}`; t.textContent = g[r]; tagWrap.append(t); tags.push(t);
  });
  if (visual && orb && tags.length) visual.insertBefore(tagWrap, orb.nextSibling);
  let tagK = 0, tagTarget = 0, tagRaf = 0, tagRx = 0, tagRy = 0;
  const measureTags = () => {
    if (!portrait) return;
    const pr = portrait.getBoundingClientRect(), vr = visual.getBoundingClientRect();
    const cxv = vr.left + vr.width / 2, side = Math.min(cxv, innerWidth - cxv);
    // No room beside the photo (phones): the ring rides over its edges instead of under them.
    const over = side - 48 < pr.width / 2 + 20;
    tagWrap.classList.toggle('over', over);
    tagRx = Math.min(pr.width / 2 + 52, side - (over ? 48 : 84)); tagRy = pr.height / 2 + 40;
  };
  // The ring follows the photo's rounded-rectangle outline, spaced evenly along it, and turns with the sphere.
  const ringPt = (u, rx, ry) => {
    const rho = Math.min(rx, ry) * 0.35, a = rx - rho, b = ry - rho, q = Math.PI * rho / 2;
    const segs = [
      [a, (t) => [t * a, -ry]], [q, (t) => [a + rho * Math.sin(t * Math.PI / 2), -b - rho * Math.cos(t * Math.PI / 2)]],
      [2 * b, (t) => [rx, -b + t * 2 * b]], [q, (t) => [a + rho * Math.cos(t * Math.PI / 2), b + rho * Math.sin(t * Math.PI / 2)]],
      [2 * a, (t) => [a - t * 2 * a, ry]], [q, (t) => [-a - rho * Math.sin(t * Math.PI / 2), b + rho * Math.cos(t * Math.PI / 2)]],
      [2 * b, (t) => [-rx, b - t * 2 * b]], [q, (t) => [-a - rho * Math.cos(t * Math.PI / 2), -b - rho * Math.sin(t * Math.PI / 2)]],
      [a, (t) => [-a + t * a, -ry]],
    ];
    const P = segs.reduce((s, [l]) => s + l, 0);
    let d = ((u % 1) + 1) % 1 * P;
    for (const [l, f] of segs) { if (d <= l) return f(l ? d / l : 0); d -= l; }
    return [0, -ry];
  };
  function drawTags() {
    if (!tags.length) return;
    if (tagK < 0.005) { if (tagWrap.classList.contains('on')) tagWrap.classList.remove('on'); return; }
    tagWrap.classList.add('on');
    const n = tags.length, grow = 0.72 + 0.28 * tagK, turn = (ang * 1.7 + mx * 0.5) / 6.2832;
    tags.forEach((t, i) => {
      // Stagger: each tag slides out a little after the one before it.
      const k = Math.min(1, Math.max(0, tagK * 1.7 - (i / n) * 0.7));
      const g2 = grow * (0.8 + 0.2 * k);
      const [x, y] = ringPt(i / n + turn, tagRx * g2, tagRy * g2);
      const d = (y / (tagRy * g2) + 1) / 2; // lower edge reads as nearer
      t.style.transform = `translate(-50%, -50%) translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scale(${((0.86 + d * 0.18) * (0.7 + 0.3 * k)).toFixed(3)})`;
      t.style.opacity = (k * (0.6 + d * 0.4)).toFixed(3);
      t.style.zIndex = String(Math.round(d * 100));
    });
  }
  const tagLoop = () => {
    tagK += (tagTarget - tagK) * 0.09;
    if (!orbRaf) { if (motionOn()) ang += 0.0022; drawOrb(); }
    if (Math.abs(tagTarget - tagK) > 0.004) tagRaf = requestAnimationFrame(tagLoop);
    else { tagK = tagTarget; tagRaf = 0; if (!orbRaf) drawOrb(); }
  };
  const showTags = (on) => {
    tagTarget = on ? 1 : 0; if (on) measureTags();
    visual.classList.toggle('show-skills', on);
    if (!motionOn()) { tagK = tagTarget; drawOrb(); return; }
    if (!tagRaf) tagRaf = requestAnimationFrame(tagLoop);
  };
  if (visual && orb && tags.length && portrait) {
    // Mouse: hover. Touch and pen: tap the photo to toggle.
    let lastType = 'mouse';
    portrait.addEventListener('pointerdown', (e) => { lastType = e.pointerType; });
    portrait.addEventListener('pointerenter', (e) => { if (e.pointerType === 'mouse') showTags(true); });
    visual.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse') showTags(false); });
    portrait.addEventListener('click', () => { if (lastType !== 'mouse' || !fine) showTags(tagTarget === 0); });
    new IntersectionObserver(([en]) => { if (!en.isIntersecting && tagTarget) showTags(false); }).observe(portrait);
    addEventListener('resize', () => { if (tagTarget) measureTags(); });
  }

  const orbLoop = () => { ang += 0.0022; drawOrb(); orbRaf = orbVisible && motionOn() ? requestAnimationFrame(orbLoop) : 0; };
  if (orb) {
    new IntersectionObserver(([en]) => { orbVisible = en.isIntersecting; if (orbVisible && !orbRaf && motionOn()) orbLoop(); }).observe(orb);
    $('.hero').addEventListener('pointermove', (e) => { mx = (e.clientX / innerWidth - 0.5); my = (e.clientY / innerHeight - 0.5); if (!motionOn()) drawOrb(); });
    addEventListener('resize', drawOrb);
    onMotionFns.push(() => { if (motionOn() && !orbRaf) orbLoop(); });
    orbColor();
    if (motionOn()) orbLoop();
  }

  /* ---------- Tilt with light shine ---------- */
  if (fine) $$('.tilt').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      if (!motionOn()) return;
      const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
      el.style.setProperty('--ty', `${((x - 0.5) * 10).toFixed(2)}deg`); el.style.setProperty('--tx', `${((0.5 - y) * 8).toFixed(2)}deg`);
      el.style.setProperty('--mx', `${(x * 100).toFixed(1)}%`); el.style.setProperty('--my', `${(y * 100).toFixed(1)}%`);
    });
    el.addEventListener('pointerleave', () => { el.style.setProperty('--tx', '0deg'); el.style.setProperty('--ty', '0deg'); });
  });

  /* ---------- Buttons: wrap the label so it can roll on hover ---------- */
  $$('.btn').forEach((b) => {
    [...b.childNodes].forEach((n) => {
      if (n.nodeType !== 3 || !n.textContent.trim()) return;
      const lbl = document.createElement('span'), i = document.createElement('i');
      lbl.className = 'lbl'; i.textContent = n.textContent.trim(); lbl.append(i); n.replaceWith(lbl);
    });
  });

  /* ---------- About areas: spotlight follows the pointer ---------- */
  if (fine) $$('.area').forEach((a) => a.addEventListener('pointermove', (e) => {
    const r = a.getBoundingClientRect();
    a.style.setProperty('--mx', `${e.clientX - r.left}px`); a.style.setProperty('--my', `${e.clientY - r.top}px`);
  }));

  /* ---------- Magnetic buttons ---------- */
  if (fine) $$('.magnetic').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      if (!motionOn()) return;
      const r = b.getBoundingClientRect();
      b.style.transform = `translate(${((e.clientX - r.left - r.width / 2) * 0.22).toFixed(1)}px, ${((e.clientY - r.top - r.height / 2) * 0.3).toFixed(1)}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transition += ', transform .5s cubic-bezier(.34,1.56,.64,1)'; b.style.transform = ''; setTimeout(() => { b.style.transition = ''; }, 500); });
  });

  /* ---------- Toolkit note: hover on desktop, tap on touch ---------- */
  const stack = $('.stack');
  if (stack) {
    if (!fine) $('.note span', stack).textContent = data.i18n.noteToolkitTouch;
    stack.addEventListener('click', () => stack.classList.toggle('is-open'));
    document.addEventListener('click', (e) => { if (!stack.contains(e.target)) stack.classList.remove('is-open'); });
  }

  /* ---------- Statement lights up word by word ---------- */
  const scrub = $('.scrub');
  if (scrub) {
    const ws = $$('.w', scrub);
    onScrollFns.push(() => {
      const r = scrub.getBoundingClientRect();
      const p = clamp((innerHeight * 0.85 - r.top) / (r.height + innerHeight * 0.35), 0, 1);
      const n = Math.round(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle('on', i < n));
    });
  }

  /* ---------- 3D layers: drag to rotate, click a layer ---------- */
  const lstage = $('.layers-stage');
  if (lstage) {
    const rig = $('.layers-rig', lstage);
    let rx = 58, rz = -38, start = null;
    const apply = () => { rig.style.setProperty('--rx', `${rx}deg`); rig.style.setProperty('--rz', `${rz}deg`); };
    lstage.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse' && e.button !== 0) return; start = { x: e.clientX, y: e.clientY, rx, rz, moved: false }; });
    addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!start.moved && Math.hypot(dx, dy) < 5) return;
      if (!start.moved) { start.moved = true; lstage.classList.add('is-dragging'); }
      rz = start.rz + dx * 0.4; rx = clamp(start.rx - dy * 0.3, 10, 80); apply();
    });
    const end = () => { if (start && start.moved) lstage.dataset.dragged = '1'; start = null; lstage.classList.remove('is-dragging'); };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    lstage.addEventListener('keydown', (e) => {
      const k = { ArrowLeft: [0, -10], ArrowRight: [0, 10], ArrowUp: [-6, 0], ArrowDown: [6, 0] }[e.key];
      if (!k || e.target !== lstage) return;
      e.preventDefault(); rx = clamp(rx + k[0], 10, 80); rz += k[1]; apply();
    });
    const lbtns = $$('.layer', lstage), infos = $$('[data-info]');
    lbtns.forEach((b) => b.addEventListener('click', (e) => {
      if (lstage.dataset.dragged) { delete lstage.dataset.dragged; e.preventDefault(); return; }
      lbtns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      infos.forEach((p) => { p.hidden = p.dataset.info !== b.dataset.layer; });
    }));
    lstage.addEventListener('click', () => { delete lstage.dataset.dragged; }, true);
  }

  /* ---------- Selected work: pinned 3D scroll stage ---------- */
  const stage = $('.stage');
  if (stage) {
    const devices = $$('.device', stage), projs = $$('.st-proj', stage), notes = $$('.st-note', stage);
    const n = devices.length, INTRO = 0.14;
    // Backdrop: a glow in the active project's colour and a big outlined index behind the devices.
    const sticky = $('.stage-sticky', stage);
    const big = document.createElement('span');
    big.className = 'stage-big'; big.setAttribute('aria-hidden', 'true'); big.textContent = '01';
    sticky.prepend(big);
    const setBackdrop = (i) => {
      sticky.style.setProperty('--sh', getComputedStyle(devices[i]).getPropertyValue('--hue').trim() || '168');
      big.textContent = String(i + 1).padStart(2, '0');
      big.classList.remove('swap'); void big.offsetWidth; big.classList.add('swap');
    };
    const flows = devices.map((d) => {
      const track = $('.flow-track', d), lit = $('.flow-lit', d), ball = $('.ball', d), nodes = $$('.node', d);
      return { track, lit, ball, nodes, len: track.getTotalLength(), stepEl: $('.device-step b', d) };
    });
    const setFlow = (i, bp) => {
      const f = flows[i], m = f.nodes.length;
      f.lit.style.setProperty('--fp', bp.toFixed(4));
      const pt = f.track.getPointAtLength(bp * f.len);
      f.ball.setAttribute('cx', pt.x.toFixed(1)); f.ball.setAttribute('cy', pt.y.toFixed(1));
      const cur = Math.min(m - 1, Math.floor(bp * (m - 1) + 0.02));
      f.nodes.forEach((nd, k) => nd.classList.toggle('on', k <= cur));
      f.stepEl.textContent = String(cur + 1).padStart(2, '0');
      return cur;
    };
    let isStatic = null;
    const layout = () => {
      const st = !motionOn() || innerWidth < 900;
      if (st === isStatic) return;
      isStatic = st;
      stage.classList.toggle('is-static', st);
      if (st) {
        devices.forEach((d, i) => { d.style.transform = ''; d.style.opacity = ''; setFlow(i, motionOn() ? 0 : 1); });
        projs.forEach((p) => { p.classList.add('is-active'); $$('.st-steps li', p).forEach((li) => { li.classList.add('on'); li.classList.remove('cur'); }); });
      } else { projs.forEach((p) => p.classList.remove('is-active')); }
    };
    layout(); // apply the static or pinned layout now, before other scripts measure the page
    let lastActive = -1, lastStep = -1;
    onScrollFns.push(() => {
      layout();
      if (isStatic) {
        // Phones: each diagram runs its own flow as it crosses the screen.
        if (motionOn()) devices.forEach((d, i) => {
          const r = d.getBoundingClientRect();
          setFlow(i, clamp((innerHeight * 0.8 - r.top) / (r.height * 0.9 + innerHeight * 0.15), 0, 1));
        });
        return;
      }
      const r = stage.getBoundingClientRect();
      const total = stage.offsetHeight - innerHeight;
      const p = clamp(-r.top / total, 0, 1);
      stage.style.setProperty('--sp', p.toFixed(4));
      const k = clamp(p / INTRO, 0, 1), seg = (1 - INTRO) / n;
      const q = clamp((p - INTRO) / seg, 0, n - 0.0001);
      const active = Math.floor(q), local = q - active;
      const f = active + (active < n - 1 ? ease(clamp((local - 0.82) / 0.18, 0, 1)) : 0);
      devices.forEach((d, i) => {
        const dd = i - f, ad = Math.abs(dd);
        let x = dd < 0 ? dd * 120 : dd * 64, y = 0, z = -ad * 420, ry = -12 - dd * 30, rx = 5, rz = 0, op = clamp(dd < 0 ? 1 + dd * 1.6 : 1 - ad * 0.55, 0, 1);
        if (k < 1) {
          /* start: the three devices fanned out like a hand of cards, all visible */
          const e = ease(k), s = 1 - e, o = i - (n - 1) / 2;
          const fan = { x: o * 34, y: Math.abs(o) * 6, z: -520, ry: -o * 10, rx: 14, rz: o * 7, op: 1 };
          x = fan.x * s + x * e; y = fan.y * s + y * e; z = fan.z * s + z * e;
          ry = fan.ry * s + ry * e; rx = fan.rx * s + rx * e; rz = fan.rz * s + rz * e; op = fan.op * s + op * e;
        }
        d.style.transform = `translate3d(${x.toFixed(2)}%, ${y.toFixed(2)}%, ${z.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg)`;
        d.style.opacity = op.toFixed(3);
        d.style.zIndex = String(100 - Math.round(ad * 10));
        const bp = i < active ? 1 : i > active ? 0 : (k < 1 ? 0 : clamp((local - 0.06) / 0.7, 0, 1));
        const cur = setFlow(i, bp);
        if (i === active) {
          if (active !== lastActive) { projs.forEach((pp, j) => pp.classList.toggle('is-active', j === active)); lastActive = active; lastStep = -1; setBackdrop(active); }
          if (cur !== lastStep) {
            lastStep = cur;
            $$('.st-steps li', projs[active]).forEach((li, j) => { li.classList.toggle('on', j <= cur); li.classList.toggle('cur', j === cur); });
            if (motionOn() && k >= 1) blip(440 + cur * 110, 0.06);
          }
        }
      });
      const showNote = k >= 1;
      notes.forEach((nt) => nt.classList.toggle('is-active', showNote && +nt.dataset.i === active && +nt.dataset.step === lastStep));
    });
    onMotionFns.push(() => { isStatic = null; tick(); });
    addEventListener('resize', () => { isStatic = null; tick(); });
  }

  /* ---------- More projects: cursor preview and text scramble ---------- */
  const preview = $('.preview');
  if (preview && fine) {
    const img = $('img', preview);
    let tx = 0, ty = 0, cx = 0, cy = 0, lastX = 0, loop = 0;
    const step = () => {
      cx += (tx - cx) * 0.18; cy += (ty - cy) * 0.18;
      preview.style.setProperty('--px', `${cx}px`); preview.style.setProperty('--py', `${cy}px`);
      preview.style.setProperty('--pr', `${clamp((tx - cx) * 0.08, -10, 10) - 2}deg`);
      loop = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.5 ? requestAnimationFrame(step) : 0;
    };
    $$('.more-row').forEach((row) => {
      row.addEventListener('pointerenter', (e) => { img.src = row.dataset.preview; tx = cx = Math.min(e.clientX + 28, innerWidth - 320); ty = cy = e.clientY - 120; step(); preview.classList.add('is-on'); });
      row.addEventListener('pointermove', (e) => { tx = Math.min(e.clientX + 28, innerWidth - 320); ty = e.clientY - 120; lastX = e.clientX; if (!loop) loop = requestAnimationFrame(step); });
      row.addEventListener('pointerleave', () => preview.classList.remove('is-on'));
    });
  }
  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+=';
  $$('[data-scramble]').forEach((el) => {
    const final = el.textContent; let raf = 0;
    el.closest('button').addEventListener('pointerenter', () => {
      if (!motionOn()) return;
      cancelAnimationFrame(raf); const t0 = performance.now();
      const step = (now) => {
        const k = clamp((now - t0) / 420, 0, 1), keep = Math.floor(k * final.length);
        el.textContent = final.slice(0, keep) + [...final.slice(keep)].map((c) => (c === ' ' ? ' ' : GLYPHS[(Math.random() * GLYPHS.length) | 0])).join('');
        if (k < 1) raf = requestAnimationFrame(step); else el.textContent = final;
      };
      raf = requestAnimationFrame(step);
    });
  });

  /* ---------- Case-study dialog with "Watch it run" ---------- */
  const dlg = $('.case');
  if (dlg) {
    const tabs = $$('.case-tabs [data-tab]', dlg), panels = $$('[data-panel]', dlg), frame = $('.frame', dlg);
    let current = null;
    const show = (name) => {
      tabs.forEach((t) => t.setAttribute('aria-selected', String(t.dataset.tab === name)));
      panels.forEach((p) => { p.hidden = p.dataset.panel !== name; });
      if (name === 'watch' && current && current.embed && !frame.firstChild) {
        const f = document.createElement('iframe');
        f.src = current.embed + (current.embed.includes('youtube') ? '?rel=0' : '');
        f.title = current.title; f.loading = 'lazy';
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
      $('.case-links', dlg).replaceChildren(...p.links.map((l) => { const a = document.createElement('a'); a.className = 'chip-link'; a.href = l.url; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.textContent = l.label; const s = document.createElement('span'); s.className = 'arr'; s.setAttribute('aria-hidden', 'true'); s.textContent = '↗'; a.append(s); return a; }));
      const watchTab = tabs.find((t) => t.dataset.tab === 'watch');
      watchTab.hidden = !p.embed;
      if (p.embed) $('.case-open', dlg).href = (p.links.find((l) => /demo|vid|démo/i.test(l.label)) || {}).url || p.embed;
      show('details');
      dlg._opener = opener;
      if (lenis) lenis.stop();
      dlg.showModal();
      $('.case-x', dlg).focus();
    };
    document.addEventListener('click', (e) => { const b = e.target.closest('[data-open]'); if (b) { e.preventDefault(); open(b.dataset.open, b); } });
    $('.case-x', dlg).addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    dlg.addEventListener('close', () => { frame.replaceChildren(); if (lenis) lenis.start(); if (dlg._opener) dlg._opener.focus(); });
  }

  /* ---------- Pegboard: light up the skills behind a project ---------- */
  const board = $('.pegboard');
  if (board) {
    const pegs = $$('.peg', board), btns = $$('.peg-btn');
    let pinned = '';
    const light = (ref) => {
      board.classList.toggle('is-filtered', !!ref);
      pegs.forEach((p) => p.classList.toggle('hit', !!ref && p.dataset.refs.split(' ').includes(ref)));
    };
    btns.forEach((b) => {
      b.addEventListener('click', () => { pinned = b.dataset.src; btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b))); light(pinned); });
      if (fine) { b.addEventListener('pointerenter', () => light(b.dataset.src)); b.addEventListener('pointerleave', () => light(pinned)); }
    });
    // Board leans back a little and straightens as it scrolls into view.
    onScrollFns.push(() => { if (!motionOn()) { board.style.setProperty('--bx', '0deg'); return; } const r = board.getBoundingClientRect(); const p = clamp((innerHeight - r.top) / (innerHeight * 0.8), 0, 1); board.style.setProperty('--bx', `${((1 - p) * 18).toFixed(2)}deg`); });
  }

  /* ---------- More projects: filter by field, sliding pill, staggered re-entry ---------- */
  const pfWrap = $('.proj-filters'), moreList = $('.more-list');
  if (pfWrap && moreList) {
    const pfs = $$('.pf', pfWrap), ink = $('.pf-ink', pfWrap), items = $$('li', moreList), base = +moreList.dataset.base || 0;
    const moveInk = (b) => { ink.style.width = `${b.offsetWidth}px`; ink.style.transform = `translate(${b.offsetLeft}px, ${b.offsetTop}px)`; ink.style.height = `${b.offsetHeight}px`; };
    const apply = (field, animate) => {
      let n = 0;
      items.forEach((li) => {
        const show = field === 'all' || li.dataset.cat.split(' ').includes(field);
        li.hidden = !show;
        li.classList.remove('pf-in');
        if (!show) return;
        $('.more-n', li).textContent = String(base + ++n).padStart(2, '0');
        if (animate && motionOn()) { li.style.setProperty('--pd', `${Math.min(n - 1, 10) * 45}ms`); void li.offsetWidth; li.classList.add('pf-in', 'is-in'); }
      });
    };
    pfs.forEach((b) => b.addEventListener('click', () => {
      pfs.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      moveInk(b); apply(b.dataset.field, true); blip(660, 0.04);
    }));
    const pressed = () => pfs.find((b) => b.getAttribute('aria-pressed') === 'true') || pfs[0];
    requestAnimationFrame(() => { moveInk(pressed()); pfWrap.classList.add('ink-ready'); });
    addEventListener('resize', () => moveInk(pressed()));
    if (document.fonts) document.fonts.ready.then(() => moveInk(pressed()));
  }

  /* ---------- Skills: board or list view ---------- */
  const viewBtns = $$('.view-btn'), views = $$('.skills-view');
  const viewSw = $('.view-sw');
  if (viewSw && viewBtns.length) {
    const ink = document.createElement('span'); ink.className = 'view-ink'; ink.setAttribute('aria-hidden', 'true'); viewSw.prepend(ink);
    const moveInk = () => { const b = viewBtns.find((x) => x.getAttribute('aria-pressed') === 'true'); if (!b) return; ink.style.width = `${b.offsetWidth}px`; ink.style.translate = `${b.offsetLeft}px 0`; };
    const setView = (v) => {
      viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === v)));
      moveInk();
      const swap = () => views.forEach((el) => { el.hidden = el.dataset.view !== v; if (!el.hidden) { el.classList.remove('view-in'); void el.offsetWidth; el.classList.add('view-in'); } });
      swap();
      store.set('rb-skills-view', v);
      if (window.ScrollTrigger) requestAnimationFrame(() => window.ScrollTrigger.refresh());
    };
    viewBtns.forEach((b) => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') !== 'true') { setView(b.dataset.view); blip(620, 0.04); } }));
    const saved = store.get('rb-skills-view');
    if (saved === 'list') { viewBtns.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.view === 'list'))); views.forEach((el) => { el.hidden = el.dataset.view !== 'list'; }); }
    requestAnimationFrame(moveInk); addEventListener('resize', moveInk);
    if (document.fonts) document.fonts.ready.then(moveInk);
  }

  /* ---------- Skills list: category filter ---------- */
  const rows = $$('.skills tbody tr');
  $$('#skills-list .filter').forEach((btn) => btn.addEventListener('click', () => {
    $$('#skills-list .filter').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
    rows.forEach((r) => { r.hidden = btn.dataset.filter !== 'all' && r.dataset.cat !== btn.dataset.filter; });
  }));

  /* ---------- Flip cards ---------- */
  $$('.flip-btn').forEach((b) => b.addEventListener('click', () => b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'))));

  /* ---------- Coins: stagger their spin-in ---------- */
  $$('.coin-item').forEach((c, i) => c.style.setProperty('--d', `${i * 140}ms`));

  /* ---------- Let's talk: the glow trails the pointer with a little lag, drifts when left alone ---------- */
  const talk = $('.talk'), blob = $('.blob');
  if (talk && blob) {
    let idle = 0, tx = null, ty = null, bx = 0, by = 0, hoverUntil = 0;
    const frame = (now) => {
      const w = talk.clientWidth, h = talk.clientHeight;
      if (now > hoverUntil || tx === null) { tx = w * (0.5 + Math.sin(now / 2600) * 0.3); ty = h * (0.55 + Math.cos(now / 3100) * 0.2); }
      if (!motionOn()) { bx = tx; by = ty; } else { bx += (tx - bx) * 0.08; by += (ty - by) * 0.08; }
      blob.style.setProperty('--bx', `${bx.toFixed(1)}px`); blob.style.setProperty('--by', `${by.toFixed(1)}px`);
      idle = requestAnimationFrame(frame);
    };
    new IntersectionObserver(([en]) => { if (en.isIntersecting) { if (!idle) idle = requestAnimationFrame(frame); } else { cancelAnimationFrame(idle); idle = 0; } }).observe(talk);
    const follow = (e) => { const r = talk.getBoundingClientRect(); tx = e.clientX - r.left; ty = e.clientY - r.top; hoverUntil = performance.now() + (e.pointerType === 'mouse' ? 1800 : 2600); };
    talk.addEventListener('pointermove', follow);
    talk.addEventListener('pointerdown', follow);
  }

  /* ---------- Contact form: sends through FormSubmit without leaving the page ---------- */
  const form = $('.talk-form');
  if (form) {
    const F = data.i18n.form, send = $('.f-send', form), status = $('.f-status', form), msg = $('textarea', form), msgL = $('.f-msg-l', form), done = $('.f-done', form);
    const topic = () => ($('input[name="topic"]:checked', form) || {}).value || 'message';
    const syncTopic = () => {
      const cv = topic() !== 'message', c = cv ? F.cv : F.msg;
      msg.required = !cv; msg.placeholder = c.ph; msgL.textContent = c.label;
      send.firstChild.textContent = `${c.send} `;
      form.elements._subject.value = cv ? c.subject[topic() === 'cv-fr' ? 'fr' : 'en'] : c.subject;
      form.classList.toggle('is-cv', cv);
    };
    const fallback = document.createElement('a');
    fallback.className = 'btn btn-ghost f-mail'; fallback.hidden = true; fallback.textContent = F.mailApp;
    $('.f-foot', form).append(fallback);
    $$('input[name="topic"]', form).forEach((r) => r.addEventListener('change', () => { syncTopic(); blip(560, 0.04); }));
    syncTopic();
    form.addEventListener('submit', async (e) => {
      if (!window.fetch || !window.FormData) return; // plain POST, FormSubmit redirects to success.html
      e.preventDefault();
      if (form.elements._honey.value) return;
      const fd = new FormData(form);
      fd.set('topic', $('input[name="topic"]:checked + span', form).textContent);
      form.classList.add('is-sending'); send.disabled = true; status.textContent = F.sending; status.className = 'f-status';
      fallback.hidden = true;
      // Give up after 20 s: the form service sometimes stops answering, and a spinner forever is worse than a way out.
      const ctrl = window.AbortController ? new AbortController() : null;
      const timer = ctrl && setTimeout(() => ctrl.abort(), 20000);
      try {
        const res = await fetch(data.formAjax, { method: 'POST', headers: { Accept: 'application/json' }, body: fd, signal: ctrl ? ctrl.signal : undefined });
        const out = await res.json().catch(() => ({}));
        if (!res.ok || String(out.success) !== 'true') throw new Error(out.message || res.status);
        $('.f-done-t', form).textContent = topic() === 'message' ? F.msg.sent : F.cv.sent;
        form.classList.add('is-done'); done.hidden = false; status.textContent = '';
        blip(880, 0.06);
      } catch (err) {
        // Way out: the same message, ready in the visitor's own email app.
        const f = form.elements;
        const body = `${f.message.value.trim()}${f.message.value.trim() ? '\n\n' : ''}${f.name.value}\n${f.email.value}`;
        fallback.href = `mailto:${data.email}?subject=${encodeURIComponent(f._subject.value)}&body=${encodeURIComponent(body)}`;
        fallback.hidden = false;
        status.textContent = F.fail; status.className = 'f-status is-err';
      } finally { clearTimeout(timer); form.classList.remove('is-sending'); send.disabled = false; }
    });
    $('.f-again', form).addEventListener('click', () => { form.reset(); syncTopic(); form.classList.remove('is-done'); done.hidden = true; $('input[name="name"]', form).focus(); });
  }

  /* ---------- Copy email ---------- */
  const copyBtn = $('.copy');
  if (copyBtn) {
    const status = $('.copy-status');
    copyBtn.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(copyBtn.dataset.copy); status.textContent = data.i18n.copied; }
      catch { const sel = getSelection(), range = document.createRange(); range.selectNodeContents(copyBtn.previousElementSibling); sel.removeAllRanges(); sel.addRange(range); }
      setTimeout(() => { status.textContent = ''; }, 2000);
    });
  }

  /* ---------- Extra entrances: timeline, contact details, footer ---------- */
  const extraEls = $$('.path, .details, .foot-in');
  if (!('IntersectionObserver' in window)) extraEls.forEach((el) => el.classList.add('is-in'));
  else {
    const xo = new IntersectionObserver((entries) => entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); xo.unobserve(en.target); } }), { threshold: 0.2 });
    extraEls.forEach((el) => xo.observe(el));
  }

  /* ---------- Nav: sliding pill under the active link ---------- */
  const navUl = $('ul', nav);
  if (navUl) {
    const navInk = document.createElement('span');
    navInk.className = 'nav-ink'; navInk.setAttribute('aria-hidden', 'true');
    navUl.prepend(navInk);
    let lastA = null;
    const moveNav = (force) => {
      const a = $('a.is-active', navUl);
      const inline = getComputedStyle(navUl).flexDirection === 'row';
      nav.classList.toggle('ink-on', !!a && inline);
      if (!a || !inline || (a === lastA && !force)) return;
      lastA = a;
      navInk.style.width = `${a.offsetWidth}px`; navInk.style.height = `${a.offsetHeight}px`;
      navInk.style.transform = `translate(${a.offsetLeft}px, ${a.offsetTop}px)`;
    };
    onScrollFns.push(() => moveNav(false));
    addEventListener('resize', () => moveNav(true));
    if (document.fonts) document.fonts.ready.then(() => moveNav(true));
  }

  /* ---------- One scroll loop for everything ---------- */
  let queued = false;
  function tick() { if (queued) return; queued = true; requestAnimationFrame(() => { queued = false; onScrollFns.forEach((f) => f()); }); }
  addEventListener('scroll', tick, { passive: true });
  addEventListener('resize', tick);
  tick();
})();
