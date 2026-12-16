(function () {
  'use strict';
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };
  var media = function (q) { return window.matchMedia ? window.matchMedia(q).matches : false; };

  /* biography language */
  var bios = $$('.bio'), setters = $$('.lang button');
  function setLang(l) {
    bios.forEach(function (b) { b.hidden = b.getAttribute('data-lang') !== l; });
    setters.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-set') === l)); });
  }
  setters.forEach(function (b) {
    b.addEventListener('click', function () {
      var l = b.getAttribute('data-set'); setLang(l);
      try { localStorage.setItem('bio-lang', l); } catch (e) {}
    });
  });
  try { if (localStorage.getItem('bio-lang') === 'zh') setLang('zh'); } catch (e) {}

  /* the CV link shows up once assets/cv.pdf exists */
  if (location.protocol.indexOf('http') === 0) {
    fetch('assets/cv.pdf', { method: 'HEAD' }).then(function (r) { if (r.ok) $('[data-cv]').hidden = false; }, function () {});
  }
  if (media('(prefers-reduced-motion: reduce)')) $$('.thumb video').forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });

  /* abstract and BibTeX: one open per paper */
  $$('[data-open]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-open')), show = target.hidden;
      $$('[data-open]', btn.closest('.work')).forEach(function (o) {
        document.getElementById(o.getAttribute('data-open')).hidden = true; o.setAttribute('aria-expanded', 'false');
      });
      target.hidden = !show; btn.setAttribute('aria-expanded', String(show));
    });
  });
  $$('.copy').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var pre = btn.parentNode.querySelector('pre');
      var select = function () { var r = document.createRange(); r.selectNodeContents(pre); var s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = 'Selected, press copy'; };
      if (navigator.clipboard) navigator.clipboard.writeText(pre.textContent).then(function () { btn.textContent = 'Copied'; }, select);
      else select();
      setTimeout(function () { btn.textContent = 'Copy BibTeX'; }, 1800);
    });
  });

  /* enlarge paper figures */
  var dlg = $('dialog');
  $$('button.thumb').forEach(function (b) {
    b.addEventListener('click', function () { var i = $('img', b), d = $('img', dlg); d.src = i.src; d.alt = i.alt; dlg.showModal(); });
  });
  dlg.addEventListener('click', function () { dlg.close(); });
})();
