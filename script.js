(function () {
  'use strict';
  var d = document, root = d.documentElement;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- idioma ES / EN ---------- */
  function setLang(l, save) {
    l = l === 'en' ? 'en' : 'es';
    root.lang = l;
    if (save) { try { localStorage.setItem('picket-lang', l); } catch (e) {} }
    $$('.langsw button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.lang === l ? 'true' : 'false'); });
    var t = $('title'); if (t && t.dataset[l]) d.title = t.dataset[l];
    var m = $('meta[name="description"]'); if (m && m.dataset[l]) m.setAttribute('content', m.dataset[l]);
    $$('[data-ph-es]').forEach(function (e) { e.placeholder = e.getAttribute('data-ph-' + l); });
    $$('[data-al-es]').forEach(function (e) { e.setAttribute('aria-label', e.getAttribute('data-al-' + l)); });
    $$('[data-alt-es]').forEach(function (e) { e.setAttribute('alt', e.getAttribute('data-alt-' + l)); });
    var tk = window.Tawk_API; if (tk && typeof tk.setAttributes === 'function') { try { tk.setAttributes({ language: l }, function () {}); } catch (e) {} }
  }
  $$('.langsw button').forEach(function (b) { b.addEventListener('click', function () { setLang(b.dataset.lang, true); }); });
  setLang(root.lang, false);

  /* ---------- menú móvil ---------- */
  var mb = $('.menu-btn'), mn = $('.mobile-nav');
  if (mb && mn) {
    mb.addEventListener('click', function () { var o = mn.classList.toggle('open'); mb.setAttribute('aria-expanded', o ? 'true' : 'false'); });
    $$('a', mn).forEach(function (a) { a.addEventListener('click', function () { mn.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); }); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape') { mn.classList.remove('open'); mb.setAttribute('aria-expanded', 'false'); } });
  }

  /* ---------- barra superior y sección activa ---------- */
  var nav = $('.nav');
  function onScroll() { if (nav) nav.classList.toggle('scrolled', window.scrollY > 8); }
  onScroll(); window.addEventListener('scroll', onScroll, { passive: true });
  var links = $$('.desktop-nav a[href^="#"]'), secs = links.map(function (a) { return $(a.getAttribute('href')); }).filter(Boolean);
  if (secs.length && 'IntersectionObserver' in window) {
    var so = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('on', a.getAttribute('href') === '#' + e.target.id); }); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    secs.forEach(function (s) { so.observe(s); });
  }

  /* ---------- aparición al hacer scroll ---------- */
  var rv = $$('.reveal, .notifs');
  if ('IntersectionObserver' in window && !reduce) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } }); }, { threshold: .12 });
    rv.forEach(function (e) { io.observe(e); });
  } else rv.forEach(function (e) { e.classList.add('visible'); });

  /* ---------- pestañas (funciones, resultados) ---------- */
  $$('[data-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box), panels = $$('[role="tabpanel"]', box);
    function sel(i, focus) {
      tabs.forEach(function (t, k) { t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { sel(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, k = i;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') k = (i + 1) % n;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') k = (i - 1 + n) % n;
        else if (e.key === 'Home') k = 0; else if (e.key === 'End') k = n - 1; else return;
        e.preventDefault(); sel(k, true);
      });
    });
    sel(0);
  });

  /* ---------- cómo funciona: pasos con avance automático ---------- */
  var steps = $('.steps');
  if (steps) {
    var st = $$('.step', steps), cur = 0, timer = null, paused = false, stopped = reduce;
    function show(i) {
      cur = i;
      st.forEach(function (s, k) { s.setAttribute('aria-selected', k === i ? 'true' : 'false'); var b = $('.bar i', s); if (b) { b.style.animation = 'none'; void b.offsetWidth; b.style.animation = ''; } });
    }
    function tick() { clearTimeout(timer); if (stopped) return; timer = setTimeout(function () { if (!paused && d.visibilityState === 'visible') show((cur + 1) % st.length); tick(); }, 4600); }
    st.forEach(function (s, i) {
      s.addEventListener('click', function () { stopped = true; steps.classList.remove('auto'); clearTimeout(timer); show(i); });
    });
    steps.addEventListener('mouseenter', function () { paused = true; });
    steps.addEventListener('mouseleave', function () { paused = false; });
    steps.addEventListener('focusin', function () { paused = true; });
    steps.addEventListener('focusout', function () { paused = false; });
    if (!stopped) steps.classList.add('auto');
    show(0); tick();
  }

  /* ---------- notificaciones de ejemplo (descartar / restaurar) ---------- */
  $$('.notification').forEach(function (n) {
    n.addEventListener('click', function () { n.classList.toggle('read'); n.style.opacity = n.classList.contains('read') ? '.55' : ''; });
  });

  /* ---------- formulario: correo de respuesta para Formspree ---------- */
  var form = d.getElementById('contactForm');
  var email = form && form.querySelector('input[name="email"]'), reply = form && form.querySelector('input[name="_replyto"]');
  if (email) email.addEventListener('input', function () { if (reply) reply.value = email.value; });
})();

/* soporte: abrir el chat de tawk.to (Sary) */
function openSupportChat(event) {
  event.preventDefault();
  if (window.Tawk_API && typeof window.Tawk_API.maximize === 'function') { window.Tawk_API.maximize(); return; }
  alert(document.documentElement.lang === 'en' ? 'Support chat will be available shortly.' : 'El chat de soporte estará disponible en breve.');
}
