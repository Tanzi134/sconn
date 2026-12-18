/* Sconn Technologies — vanilla JS */
(function () {
  'use strict';
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };
  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();

  /* header */
  var hd = $('#hd'), prog = $('#prog'), toTop = $('#toTop'), tick = false;
  function onScroll() {
    var y = window.scrollY || 0, max = document.documentElement.scrollHeight - window.innerHeight;
    if (hd) hd.classList.toggle('is-compact', y > 60);
    if (prog) prog.style.width = (max > 0 ? y / max * 100 : 0) + '%';
    if (toTop) toTop.classList.toggle('is-visible', y > 700);
    tick = false;
  }
  window.addEventListener('scroll', function () { if (!tick) { tick = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();
  if (toTop) toTop.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); });

  /* catalogue drawer */
  var cat = $('#cat'), catQ = $('#catQ'), catHome = $('#catHome'), catRes = $('#catRes'), lastFocus = null;
  if (cat && window.SC_CATS) {
    catHome.innerHTML = window.SC_CATS.map(function (c) { return '<a class="cat__t" href="' + c.u + '"><svg class="icon" aria-hidden="true"><use href="#i-' + c.i + '"/></svg><b>' + esc(c.t) + '</b><small>' + c.n + ' models</small></a>'; }).join('');
    var setCat = function (o) {
      cat.classList.toggle('is-open', o); cat.setAttribute('aria-hidden', o ? 'false' : 'true'); document.body.classList.toggle('lock', o);
      if (o) { lastFocus = document.activeElement; setTimeout(function () { catQ.focus(); }, 400); } else if (lastFocus) lastFocus.focus();
    };
    $$('[data-cat-open]').forEach(function (b) { b.addEventListener('click', function () { setCat(true); }); });
    $$('[data-cat-close]').forEach(function (b) { b.addEventListener('click', function () { setCat(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cat.classList.contains('is-open')) setCat(false); if (e.key === '/' && !/input|textarea|select/i.test((e.target.tagName || '')) && !cat.classList.contains('is-open')) { e.preventDefault(); setCat(true); } });
    catQ.addEventListener('input', function () {
      var q = catQ.value.trim().toLowerCase();
      if (!q) { catRes.hidden = true; catHome.hidden = false; return; }
      var hits = window.SC_INDEX.filter(function (it) { return (it.n + ' ' + it.d + ' ' + it.c + ' ' + it.s).toLowerCase().indexOf(q) > -1; }).slice(0, 40);
      var mk = function (s) { var i = s.toLowerCase().indexOf(q); return i < 0 ? esc(s) : esc(s.slice(0, i)) + '<mark>' + esc(s.slice(i, i + q.length)) + '</mark>' + esc(s.slice(i + q.length)); };
      catHome.hidden = true; catRes.hidden = false;
      catRes.innerHTML = hits.length ? hits.map(function (it) { return '<a class="cat__r" href="' + it.u + '"><img src="' + it.i + '" alt="" loading="lazy"><span><b>' + mk(it.n) + '</b><small>' + esc(it.c) + ' · ' + esc(it.s) + (it.d ? ' — ' + mk(it.d) : '') + '</small></span></a>'; }).join('') : '<p class="cat__none">No product found for “' + esc(q) + '”.</p>';
    });
    catQ.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = $('.cat__r', catRes); if (a) window.location.href = a.getAttribute('href'); } });
  }

  /* reveal */
  var rev = $$('[data-reveal]');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); } }); }, { threshold: .06, rootMargin: '0px 0px -30px 0px' });
    rev.forEach(function (el) { io.observe(el); });
  } else { rev.forEach(function (el) { el.classList.add('is-visible'); }); }

  /* hero */
  var slides = $$('.slide'), dots = $$('.hero__dots button');
  if (slides.length) {
    var si = 0, st, DUR = 5500, hero = $('.hero');
    var show = function (i) {
      si = (i + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === si); });
      dots.forEach(function (d, k) { d.classList.remove('is-on', 'done'); if (k < si) d.classList.add('done'); });
      void dots[si].offsetWidth; dots[si].classList.add('is-on'); dots[si].style.setProperty('--dur', DUR + 'ms');
      clearTimeout(st); if (!reduce) st = setTimeout(function () { show(si + 1); }, DUR);
    };
    dots.forEach(function (d, k) { d.addEventListener('click', function () { show(k); }); });
    var pv = $('#hPrev'), nx = $('#hNext');
    if (pv) pv.addEventListener('click', function () { show(si - 1); });
    if (nx) nx.addEventListener('click', function () { show(si + 1); });
    var sx = 0;
    hero.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
    hero.addEventListener('touchend', function (e) { var d = e.changedTouches[0].clientX - sx; if (Math.abs(d) > 50) show(si + (d < 0 ? 1 : -1)); }, { passive: true });
    show(0);
  }

  /* about tabs */
  $$('[data-tabs]').forEach(function (w) {
    var tabs = $$('.tabs__l button', w), ps = $$('.tabs__p article', w);
    tabs.forEach(function (t, i) { t.addEventListener('click', function () { tabs.forEach(function (x, k) { x.classList.toggle('is-on', k === i); x.setAttribute('aria-selected', k === i ? 'true' : 'false'); }); ps.forEach(function (p, k) { p.hidden = k !== i; }); }); });
  });

  /* product page: search + section chips + hash highlight */
  var pq = $('#pQ');
  if (pq) {
    var cards = $$('.card'), grps = $$('.grp'), chips = $$('#pChips button'), none = $('#pNone'), sec = 'all';
    var flt = function () {
      var t = pq.value.trim().toLowerCase(), n = 0;
      cards.forEach(function (c) { var ok = (sec === 'all' || c.getAttribute('data-s') === sec) && (!t || c.getAttribute('data-t').indexOf(t) > -1); c.hidden = !ok; if (ok) { n++; c.classList.add('is-visible'); } });
      grps.forEach(function (g) { g.hidden = !$$('.card', g).some(function (c) { return !c.hidden; }); });
      none.hidden = n > 0;
    };
    pq.addEventListener('input', flt);
    chips.forEach(function (c) { c.addEventListener('click', function () { sec = c.getAttribute('data-s'); chips.forEach(function (x) { x.classList.toggle('is-on', x === c); }); flt(); }); });
    var hit = function () {
      var h = location.hash.replace('#', ''), el = h && document.getElementById(h);
      if (el && el.classList.contains('card')) { el.classList.add('is-visible'); setTimeout(function () { el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' }); el.classList.remove('is-hit'); void el.offsetWidth; el.classList.add('is-hit'); }, 300); }
    };
    hit(); window.addEventListener('hashchange', hit);
  }

  /* lightbox */
  var lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap'), grp = [], gi = 0;
  if (lb) {
    var rd = function () { var im = grp[gi]; lbImg.src = im.currentSrc || im.src; lbImg.alt = im.alt || ''; lbCap.textContent = im.getAttribute('data-cap') || ''; $('.lb__n--p', lb).style.display = $('.lb__n--n', lb).style.display = grp.length < 2 ? 'none' : ''; };
    var step = function (d) { gi = (gi + d + grp.length) % grp.length; rd(); };
    document.addEventListener('click', function (e) {
      var img = e.target.closest('img[data-zoom]');
      if (img) { grp = $$('img[data-zoom]').filter(function (x) { return !x.closest('[hidden]'); }); gi = Math.max(0, grp.indexOf(img)); rd(); if (lb.showModal) lb.showModal(); return; }
      if (e.target === lb || e.target.closest('[data-close]')) lb.close();
      if (e.target.closest('[data-prev]')) step(-1);
      if (e.target.closest('[data-next]')) step(1);
    });
    document.addEventListener('keydown', function (e) { if (!lb.open) return; if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
  }

  /* contact form: prefill from enquiry link, mailto */
  $$('form[data-mail]').forEach(function (form) {
    var st = $('.form__status', form), q = {};
    location.search.replace(/^\?/, '').split('&').forEach(function (p) { var a = p.split('='); if (a[0]) q[a[0]] = decodeURIComponent((a[1] || '').replace(/\+/g, ' ')); });
    if (q.cat && form.elements.product) { var o = $$('option', form.elements.product).filter(function (x) { return x.textContent.toLowerCase().indexOf(q.cat.toLowerCase().replace(/s$/, '')) === 0; })[0]; if (o) form.elements.product.value = o.value; }
    if (q.model && form.elements.desc) form.elements.desc.value = 'I would like to enquire about ' + q.model + '.';
    form.addEventListener('submit', function (e) {
      e.preventDefault(); var ok = true;
      $$('.field', form).forEach(function (f) {
        var i = $('input,textarea,select', f), bad = i.hasAttribute('required') && !i.value.trim();
        if (!bad && i.type === 'email' && i.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value)) bad = true;
        f.classList.toggle('has-error', bad); if (bad) ok = false;
      });
      if (!ok) { if (st) st.textContent = ''; return; }
      var v = function (k) { return form.elements[k] ? form.elements[k].value.trim() : ''; };
      var msg = 'Name: ' + v('name') + '\nContact: ' + v('phone') + '\nEmail: ' + v('email') + '\nProduct: ' + v('product') + '\n\n' + v('desc');
      window.location.href = 'mailto:sconntechnologies@gmail.com?subject=' + encodeURIComponent('Enquiry' + (v('product') ? ': ' + v('product') : '') + ' — website') + '&body=' + encodeURIComponent(msg);
      if (st) st.textContent = 'Opening your email app…';
    });
  });
})();
