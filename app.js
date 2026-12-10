/* Calvin Tan Song Hao: personal site interactions */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var isMobile = window.innerWidth < 768;

  var CONTACT = {
    first: 'Calvin', last: 'Tan Song Hao', name: 'Calvin Tan Song Hao',
    phone: '+6588308802', email: 'calvintansh@gmail.com',
    linkedin: 'https://www.linkedin.com/in/calvintansh',
    title: 'Data Analyst / Business Intelligence'
  };

  /* ---------- theme ---------- */
  var themeListeners = [];
  function getTheme() { return root.getAttribute('data-theme') === 'light' ? 'light' : 'dark'; }
  function setTheme(t) {
    root.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
    themeListeners.forEach(function (fn) { fn(t); });
  }
  (function initTheme() {
    var saved = null;
    try { saved = localStorage.getItem('theme'); } catch (e) {}
    if (!saved && window.matchMedia('(prefers-color-scheme: light)').matches) saved = 'light';
    if (saved === 'light' || saved === 'dark') root.setAttribute('data-theme', saved);
    $('#themeToggle').addEventListener('click', function () { setTheme(getTheme() === 'dark' ? 'light' : 'dark'); });
  })();

  /* ---------- toast + vcf ---------- */
  var toastTimer;
  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function saveContact() {
    var vcf = ['BEGIN:VCARD', 'VERSION:3.0',
      'N:' + CONTACT.last + ';' + CONTACT.first + ';;;',
      'FN:' + CONTACT.name,
      'TITLE:' + CONTACT.title,
      'TEL;TYPE=CELL:' + CONTACT.phone,
      'EMAIL;TYPE=INTERNET:' + CONTACT.email,
      'URL:' + CONTACT.linkedin,
      'NOTE:Data analytics and engineering professional. Singapore.',
      'END:VCARD'].join('\r\n');
    var blob = new Blob([vcf], { type: 'text/vcard;charset=utf-8' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = 'Calvin-Tan-Song-Hao.vcf';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1500);
    toast('Contact file downloaded. Open it to save me.');
  }
  ['saveContact', 'saveContactHero'].forEach(function (id) {
    var b = document.getElementById(id); if (b) b.addEventListener('click', saveContact);
  });

  $('#yr').textContent = new Date().getFullYear();

  /* ---------- hero intro ---------- */
  requestAnimationFrame(function () { setTimeout(function () { $('.hero-title').classList.add('ready'); }, 120); });

  /* ---------- reveal on scroll ---------- */
  (function () {
    var els = $$('.reveal');
    els.forEach(function (el) {
      var sibs = $$('.reveal', el.parentElement).filter(function (s) { return s.parentElement === el.parentElement; });
      el.style.setProperty('--d', (sibs.indexOf(el) % 6) * 0.08 + 's');
    });
    if (!('IntersectionObserver' in window) || reduced) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- count-up stats ---------- */
  (function () {
    var nums = $$('.count');
    // real values are in the markup (works without JS); reset to 0 only when we will animate them
    if (!reduced && 'IntersectionObserver' in window) nums.forEach(function (el) { el.textContent = (0).toFixed(parseInt(el.dataset.dec || '0', 10)); });
    function run(el) {
      var to = parseFloat(el.dataset.to), dec = parseInt(el.dataset.dec || '0', 10);
      if (reduced) { el.textContent = to.toFixed(dec); return; }
      var t0 = null, dur = 1600;
      function step(ts) {
        if (t0 === null) t0 = ts;
        var p = Math.min((ts - t0) / dur, 1), e = 1 - Math.pow(1 - p, 4);
        el.textContent = (to * e).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) { nums.forEach(run); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.6 });
    nums.forEach(function (n) { io.observe(n); });
  })();

  /* ---------- nav state, progress bar, timeline fill ---------- */
  (function () {
    var nav = $('#nav'), bar = $('#progress'), fill = $('#tlFill'), tl = $('#timeline');
    var ticking = false;
    function update() {
      var y = window.scrollY, h = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.width = (h > 0 ? (y / h) * 100 : 0) + '%';
      nav.classList.toggle('scrolled', y > 30);
      if (tl && fill) {
        var r = tl.getBoundingClientRect();
        var p = (window.innerHeight * 0.6 - r.top) / r.height;
        fill.style.height = Math.max(0, Math.min(1, p)) * 100 + '%';
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
    window.addEventListener('resize', update);
    update();

    var links = $$('.nav-links a');
    var logo = $('.logo');
    var sections = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
    function markActive() {
      var pivot = window.innerHeight * 0.45, cur = null;
      sections.forEach(function (s) { if (s.getBoundingClientRect().top <= pivot) cur = s.id; });
      var atBottom = window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2;
      if (atBottom && sections.length) cur = sections[sections.length - 1].id;
      links.forEach(function (a) {
        var on = a.getAttribute('href') === '#' + cur;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
      });
      if (logo) {
        logo.classList.toggle('active', cur === null);
        if (cur === null) logo.setAttribute('aria-current', 'true'); else logo.removeAttribute('aria-current');
      }
    }
    window.addEventListener('scroll', markActive, { passive: true });
    window.addEventListener('resize', markActive);
    markActive();

    // mobile menu
    var btn = $('#menuBtn');
    function setMenu(open) {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    btn.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    links.forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) setMenu(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) setMenu(false); });
  })();

  /* ---------- custom cursor, magnetic buttons, tilt ---------- */
  if (finePointer && !reduced) {
    document.body.classList.add('cursor-on');
    var cur = $('#cursor'), dot = $('#cursorDot');
    var mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
    var live = false;
    window.addEventListener('mousemove', function (e) {
      if (!live) { live = true; document.body.classList.add('cursor-live'); }
      cur.style.transform = 'translate(' + e.clientX + 'px,' + e.clientY + 'px)';
    });
    document.documentElement.addEventListener('mouseleave', function () { live = false; document.body.classList.remove('cursor-live'); });
    document.addEventListener('mouseover', function (e) {
      cur.classList.toggle('hover', !!e.target.closest('a, button, .chip, .stat, .tilt'));
    });

    $$('.magnetic').forEach(function (el) {
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var x = (e.clientX - r.left - r.width / 2) * 0.28, y = (e.clientY - r.top - r.height / 2) * 0.4;
        el.style.transform = 'translate(' + x + 'px,' + y + 'px)';
      });
      el.addEventListener('mouseleave', function () { el.style.transform = ''; });
    });

    $$('.tilt').forEach(function (el) {
      var big = el.classList.contains('photo-frame');
      var max = big ? 9 : 5;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        el.style.transition = 'transform .12s ease-out, border-color .3s, box-shadow .3s';
        el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * max * 2).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * max * 2).toFixed(2) + 'deg) translateZ(0)';
        el.style.setProperty('--mx', px * 100 + '%'); el.style.setProperty('--my', py * 100 + '%');
      });
      el.addEventListener('mouseleave', function () {
        el.style.transition = 'transform .7s cubic-bezier(.2,.8,.2,1), border-color .3s, box-shadow .3s';
        el.style.transform = '';
      });
    });
  }

  /* ---------- Three.js particle network background ---------- */
  (function initBackground() {
    var canvas = $('#bg');
    if (!window.THREE || reduced) return;
    var renderer;
    try { renderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true }); }
    catch (e) { return; }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setClearColor(0x000000, 0);

    var scene = new THREE.Scene();
    var camera = new THREE.PerspectiveCamera(60, 1, 0.1, 400);
    camera.position.z = 70;
    var group = new THREE.Group(); scene.add(group);

    var N = isMobile ? 55 : 130, MAXD = isMobile ? 20 : 22;
    var BX = 90, BY = 55, BZ = 35;
    var pos = new Float32Array(N * 3), col = new Float32Array(N * 3), vel = new Float32Array(N * 3), base = [];
    var cA = new THREE.Color(0x6366f1), cB = new THREE.Color(0x38bdf8), tmp = new THREE.Color();
    for (var i = 0; i < N; i++) {
      pos[i * 3] = (Math.random() - 0.5) * BX * 2;
      pos[i * 3 + 1] = (Math.random() - 0.5) * BY * 2;
      pos[i * 3 + 2] = (Math.random() - 0.5) * BZ * 2;
      vel[i * 3] = (Math.random() - 0.5) * 0.05;
      vel[i * 3 + 1] = (Math.random() - 0.5) * 0.05;
      vel[i * 3 + 2] = (Math.random() - 0.5) * 0.03;
      tmp.copy(cA).lerp(cB, Math.random());
      base.push([tmp.r, tmp.g, tmp.b]);
      col[i * 3] = tmp.r; col[i * 3 + 1] = tmp.g; col[i * 3 + 2] = tmp.b;
    }
    // soft round sprite
    var sc = document.createElement('canvas'); sc.width = sc.height = 64;
    var sx = sc.getContext('2d'), g = sx.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.35, 'rgba(255,255,255,.7)'); g.addColorStop(1, 'rgba(255,255,255,0)');
    sx.fillStyle = g; sx.fillRect(0, 0, 64, 64);
    var sprite = new THREE.CanvasTexture(sc);

    var pg = new THREE.BufferGeometry();
    pg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    pg.setAttribute('color', new THREE.BufferAttribute(col, 3));
    var pm = new THREE.PointsMaterial({ size: isMobile ? 2.6 : 2.2, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, sizeAttenuation: true });
    group.add(new THREE.Points(pg, pm));

    var MAXSEG = N * 7;
    var lp = new Float32Array(MAXSEG * 6), lc = new Float32Array(MAXSEG * 6);
    var lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(lp, 3).setUsage(THREE.DynamicDrawUsage));
    lg.setAttribute('color', new THREE.BufferAttribute(lc, 3).setUsage(THREE.DynamicDrawUsage));
    var lm = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, depthWrite: false, blending: THREE.AdditiveBlending });
    group.add(new THREE.LineSegments(lg, lm));

    var light = getTheme() === 'light';
    function applyTheme(t) {
      light = t === 'light';
      var bl = light ? THREE.NormalBlending : THREE.AdditiveBlending;
      pm.blending = bl; lm.blending = bl;
      pm.opacity = light ? 0.85 : 1; lm.opacity = light ? 0.35 : 0.55;
      pm.needsUpdate = lm.needsUpdate = true;
    }
    applyTheme(getTheme()); themeListeners.push(applyTheme);

    function resize() {
      var w = window.innerWidth, h = window.innerHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h; camera.updateProjectionMatrix();
      isMobile = w < 768;
    }
    resize(); window.addEventListener('resize', resize);

    var tx = 0, ty = 0, sy = 0;
    window.addEventListener('mousemove', function (e) { tx = (e.clientX / innerWidth - 0.5); ty = (e.clientY / innerHeight - 0.5); }, { passive: true });
    window.addEventListener('scroll', function () { sy = window.scrollY; }, { passive: true });

    var clock = new THREE.Clock();
    function frame() {
      var t = clock.getElapsedTime();
      for (var i = 0; i < N; i++) {
        var k = i * 3;
        pos[k] += vel[k]; pos[k + 1] += vel[k + 1]; pos[k + 2] += vel[k + 2];
        if (pos[k] > BX || pos[k] < -BX) vel[k] *= -1;
        if (pos[k + 1] > BY || pos[k + 1] < -BY) vel[k + 1] *= -1;
        if (pos[k + 2] > BZ || pos[k + 2] < -BZ) vel[k + 2] *= -1;
      }
      pg.attributes.position.needsUpdate = true;

      var s = 0;
      for (var a = 0; a < N && s < MAXSEG; a++) {
        for (var b = a + 1; b < N && s < MAXSEG; b++) {
          var dx = pos[a * 3] - pos[b * 3], dy = pos[a * 3 + 1] - pos[b * 3 + 1], dz = pos[a * 3 + 2] - pos[b * 3 + 2];
          var d = Math.sqrt(dx * dx + dy * dy + dz * dz);
          if (d < MAXD) {
            var f = light ? 1 : 1 - d / MAXD, o = s * 6;
            lp[o] = pos[a * 3]; lp[o + 1] = pos[a * 3 + 1]; lp[o + 2] = pos[a * 3 + 2];
            lp[o + 3] = pos[b * 3]; lp[o + 4] = pos[b * 3 + 1]; lp[o + 5] = pos[b * 3 + 2];
            lc[o] = base[a][0] * f; lc[o + 1] = base[a][1] * f; lc[o + 2] = base[a][2] * f;
            lc[o + 3] = base[b][0] * f; lc[o + 4] = base[b][1] * f; lc[o + 5] = base[b][2] * f;
            s++;
          }
        }
      }
      lg.setDrawRange(0, s * 2);
      lg.attributes.position.needsUpdate = true; lg.attributes.color.needsUpdate = true;

      group.rotation.y += ((tx * 0.5 + t * 0.03) - group.rotation.y) * 0.04;
      group.rotation.x += ((ty * 0.3) - group.rotation.x) * 0.04;
      group.position.y += ((sy * 0.015) - group.position.y) * 0.06;
      renderer.render(scene, camera);
      raf = running ? requestAnimationFrame(frame) : 0;
    }

    // stop work when the tab is hidden or the GPU context is lost
    var running = true, raf = 0;
    function start() { if (!running) { running = true; } if (!raf) raf = requestAnimationFrame(frame); }
    function stop() { running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
    document.addEventListener('visibilitychange', function () { if (document.hidden) stop(); else { running = true; start(); } });
    canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); stop(); canvas.style.display = 'none'; });
    start();
  })();
})();
