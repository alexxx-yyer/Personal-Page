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

  /* ---------------- glass demo ----------------
     Every clip is one row of four aligned 600x480 tiles:
     left camera | ARStereo | PromptStereo | FoundationStereo.
     Drawing both halves from the same video frame keeps them in sync. */
  var TW = 600, TH = 480;
  var SCENES = {
    window: '<strong>The window is closed.</strong> ARStereo returns the pane itself. In the other two, the wire fence outside shows through for parts of the clip.',
    mirror: '<strong>The wall on the left is a mirror.</strong> ARStereo keeps it flat. The other two place the reflected room behind it.',
    glasswall: '<strong>A floor-to-ceiling window.</strong> PromptStereo breaks through to the trees outside. ARStereo and FoundationStereo largely hold the glass.'
  };
  var demo = $('#demo');
  (function () {
    if (!demo) return;
    var canvas = $('canvas', demo), ctx = canvas.getContext('2d');
    var range = $('input', demo), split = $('.split', demo), tagR = $('.tag-r', demo), tagL = $('.tag-l', demo);
    var cap = $('#demo-text'), play = $('.play', demo);
    var still = new Image(), video = document.createElement('video');
    var tile = 1, pos = 46, source = null, onScreen = true, wantPlay = !media('(prefers-reduced-motion: reduce)');
    canvas.width = TW; canvas.height = TH;
    video.muted = true; video.loop = true; video.playsInline = true; video.preload = 'auto';
    video.setAttribute('muted', ''); video.setAttribute('playsinline', '');

    function draw() {
      if (!source) return;
      var x = Math.round(TW * pos / 100);
      if (x > 0) ctx.drawImage(source, 0, 0, x, TH, 0, 0, x, TH);
      if (x < TW) ctx.drawImage(source, tile * TW + x, 0, TW - x, TH, x, 0, TW - x, TH);
    }
    function setPos(v) {
      pos = v; split.style.left = v + '%';
      tagL.style.opacity = v < 24 ? 0 : 1; tagR.style.opacity = v > 72 ? 0 : 1;
      draw();
    }
    function loop() {
      if (video.paused) return;
      if (video.readyState >= 2) { source = video; draw(); }
      requestAnimationFrame(loop);
    }
    function sync() {
      if (wantPlay && onScreen && !document.hidden) { var p = video.play(); if (p) p.then(loop, function () {}); }
      else video.pause();
      play.setAttribute('aria-label', wantPlay ? 'Pause clip' : 'Play clip');
      $('.ic-pause', play).style.display = wantPlay ? '' : 'none';
      $('.ic-play', play).style.display = wantPlay ? 'none' : '';
    }
    function setScene(name) {
      $$('.scenes button', demo).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-scene') === name)); });
      cap.innerHTML = SCENES[name];
      video.pause();
      still = new Image();
      still.onload = function () { source = this; draw(); };
      still.src = 'assets/clips/' + name + '.jpg';
      video.src = 'assets/clips/' + name + '.mp4';
      sync();
    }

    range.addEventListener('input', function () { touched = true; setPos(+range.value); });
    $$('.methods button', demo).forEach(function (b) {
      b.addEventListener('click', function () {
        $$('.methods button', demo).forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        tile = +b.getAttribute('data-tile'); tagR.textContent = b.textContent.replace(' (ours)', ''); draw();
      });
    });
    $$('.scenes button', demo).forEach(function (b) { b.addEventListener('click', function () { setScene(b.getAttribute('data-scene')); }); });
    play.addEventListener('click', function () { wantPlay = !wantPlay; sync(); });
    document.addEventListener('visibilitychange', sync);
    if ('IntersectionObserver' in window) new IntersectionObserver(function (e) { onScreen = e[0].isIntersecting; sync(); }).observe(canvas);

    /* one opening move: the depth wipes in from the right, then it is yours */
    var touched = false;
    setScene('window');
    if (media('(prefers-reduced-motion: reduce)')) { setPos(46); range.value = 46; }
    else {
      var t0 = null;
      setPos(100);
      requestAnimationFrame(function wipe(t) {
        if (touched) return;
        if (t0 === null) t0 = t + 350;
        var k = Math.max(0, Math.min(1, (t - t0) / 1100));
        var v = 100 - 54 * (1 - Math.pow(1 - k, 3));
        setPos(v); range.value = v;
        if (k < 1) requestAnimationFrame(wipe);
      });
    }
  })();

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
