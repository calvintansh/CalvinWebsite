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
      var max = 9;
      el.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
        if (big) {
          el.style.transition = 'transform .12s ease-out, border-color .3s, box-shadow .3s';
          el.style.transform = 'perspective(900px) rotateX(' + ((0.5 - py) * max * 2).toFixed(2) + 'deg) rotateY(' + ((px - 0.5) * max * 2).toFixed(2) + 'deg) translateZ(0)';
        }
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
    /* subtle dot grid that brightens softly around the cursor */
    var canvas = $('#bg'), ctx = canvas.getContext('2d');
    var W = 0, H = 0, dpr = 1, mx = -9999, my = -9999, sy = 0, raf = 0, running = true;
    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      canvas.width = W * dpr; canvas.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      isMobile = W < 768;
      if (!running || reduced) draw(0);
    }
    var lx = -9999, ly = -9999, str = 0;
    function draw(t) {
      var light = getTheme() === 'light';
      var rgb = light ? '79,88,196' : '141,150,240';
      var gap = isMobile ? 26 : 30, R = 150, R2 = R * R;
      var oy = -((sy * 0.12) % gap);
      var active = mx > -9000;
      if (active) { lx = mx; ly = my; }
      str += ((active ? 1 : 0) - str) * (active ? 0.5 : 0.15);
      if (str < 0.01) str = 0;
      var base = light ? 0.2 : 0.18, boost = light ? 0.5 : 0.6;
      ctx.clearRect(0, 0, W, H);
      /* dots away from the pointer: one path, one fill (cheap) */
      var pulse = reduced ? 0 : Math.sin(t / 1800) * 0.02;
      ctx.fillStyle = 'rgba(' + rgb + ',' + (base + pulse).toFixed(3) + ')';
      ctx.beginPath();
      var near = [];
      for (var x = gap / 2; x < W + gap; x += gap) {
        for (var y = gap / 2 + oy; y < H + gap; y += gap) {
          var dx = x - lx, dy = y - ly;
          if (str > 0 && dx * dx + dy * dy < R2) { near.push(x, y); continue; }
          ctx.moveTo(x + 1.1, y); ctx.arc(x, y, 1.1, 0, 6.2832);
        }
      }
      ctx.fill();
      for (var i = 0; i < near.length; i += 2) {
        var d = Math.sqrt((near[i] - lx) * (near[i] - lx) + (near[i + 1] - ly) * (near[i + 1] - ly));
        var n = (1 - d / R) * str;
        ctx.fillStyle = 'rgba(' + rgb + ',' + (base + n * boost).toFixed(3) + ')';
        ctx.beginPath(); ctx.arc(near[i], near[i + 1], 1.1 + n * 1.3, 0, 6.2832); ctx.fill();
      }
    }
    function frame(t) { draw(t); raf = running ? requestAnimationFrame(frame) : 0; }
    resize(); window.addEventListener('resize', resize);
    var touching = false;
    window.addEventListener('mousemove', function (e) { if (touching) return; mx = e.clientX; my = e.clientY; }, { passive: true });
    var gotTouch = false;
    function tpos(e) { var t = e.touches[0]; if (t) { touching = true; gotTouch = true; mx = t.clientX; my = t.clientY; } }
    window.addEventListener('touchstart', tpos, { passive: true });
    function ppos(e) { if (e.pointerType === 'touch') { touching = true; gotTouch = true; mx = e.clientX; my = e.clientY; } }
    window.addEventListener('pointerdown', ppos, { passive: true });
    window.addEventListener('pointermove', ppos, { passive: true });
    window.addEventListener('touchmove', tpos, { passive: true });
    function tend(e) {
      /* a touch that only stopped a fast scroll sends no start/move: flash the spot where the finger lifted */
      var t = e.changedTouches && e.changedTouches[0];
      if (t) { lx = t.clientX; ly = t.clientY; str = 1; }
      gotTouch = false; mx = my = -9999; touching = true;
      setTimeout(function () { touching = false; }, 600);
    }
    window.addEventListener('touchend', tend, { passive: true });
    window.addEventListener('touchcancel', tend, { passive: true });
    document.documentElement.addEventListener('mouseleave', function () { mx = my = -9999; });
    window.addEventListener('scroll', function () { sy = window.scrollY; if (reduced) draw(0); }, { passive: true });
    themeListeners.push(function () { if (reduced) draw(0); });
    if (reduced) { draw(0); return; }
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) { running = false; if (raf) { cancelAnimationFrame(raf); raf = 0; } }
      else if (!raf) { running = true; raf = requestAnimationFrame(frame); }
    });
    raf = requestAnimationFrame(frame);
  })();
  /* poster: enlarge on hover, sized to fit the screen */
  (function () {
    var p = $('.poster');
    if (!p || !window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)').matches) return;
    function fit() {
      var h = p.getBoundingClientRect().height;
      var z = Math.max(1.05, Math.min(1.6, (window.innerHeight - 120) / h)) * 1.2;
      p.style.setProperty('--pz', z.toFixed(3));
    }
    p.addEventListener('mouseenter', fit);
    p.addEventListener('focus', fit);
  })();
  /* phones: jump straight to Contact instead of a long smooth scroll through the whole page */
  (function () {
    var target = $('#contact');
    if (!target) return;
    $$('a[href="#contact"]').forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (window.innerWidth > 900) return;
        e.preventDefault();
        target.scrollIntoView({ behavior: 'instant', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', '#contact');
      });
    });
  })();
})();
