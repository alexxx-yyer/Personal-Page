(function () {
  'use strict';

  var root = document.documentElement;
  var store = {
    get: function (k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem(k, v); } catch (e) {} },
    del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
  };
  var $ = function (s, el) { return (el || document).querySelector(s); };
  var $$ = function (s, el) { return Array.prototype.slice.call((el || document).querySelectorAll(s)); };

  /* ---------- theme: system → light → dark → system ---------- */
  var THEME_LABEL = { system: 'Theme: follow system', light: 'Theme: light', dark: 'Theme: dark' };
  function applyTheme(mode) {
    if (mode === 'light' || mode === 'dark') { root.setAttribute('data-theme', mode); store.set('theme', mode); }
    else { root.removeAttribute('data-theme'); store.del('theme'); mode = 'system'; }
    $$('.theme-btn').forEach(function (b) { b.setAttribute('data-mode', mode); b.setAttribute('aria-label', THEME_LABEL[mode]); });
  }
  applyTheme(root.getAttribute('data-theme') || 'system');
  $$('.theme-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var cur = b.getAttribute('data-mode');
      applyTheme(cur === 'system' ? 'light' : cur === 'light' ? 'dark' : 'system');
    });
  });

  /* ---------- mobile menu ---------- */
  var menuBtn = $('.menu-btn'), panel = $('#mobile-panel');
  if (menuBtn && panel) {
    menuBtn.addEventListener('click', function () {
      var open = panel.hidden;
      panel.hidden = !open;
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    panel.addEventListener('click', function (e) {
      if (e.target.closest('a')) { panel.hidden = true; menuBtn.setAttribute('aria-expanded', 'false'); }
    });
  }

  /* ---------- bio language ---------- */
  function setLang(lang) {
    $$('.prose[data-lang]').forEach(function (el) { el.hidden = el.getAttribute('data-lang') !== lang; });
    $$('[data-lang-btn]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-lang-btn') === lang)); });
  }
  $$('[data-lang-btn]').forEach(function (b) {
    b.addEventListener('click', function () { var l = b.getAttribute('data-lang-btn'); setLang(l); store.set('bio-lang', l); });
  });
  var savedLang = store.get('bio-lang');
  if (savedLang === 'zh' || savedLang === 'en') setLang(savedLang);

  /* ---------- FIG. 01 panels ---------- */
  var panels = $$('#fig-grid .panel');
  function activate(p) {
    panels.forEach(function (x) {
      var on = x === p;
      x.classList.toggle('is-active', on);
      x.setAttribute('aria-pressed', String(on));
    });
  }
  panels.forEach(function (p) {
    p.addEventListener('click', function () { activate(p); });
    p.addEventListener('mouseenter', function () { activate(p); });
    p.addEventListener('focus', function () { activate(p); });
  });

  /* ---------- abstract / bibtex drawers (one open per paper) ---------- */
  $$('[data-drawer]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var target = document.getElementById(btn.getAttribute('data-drawer'));
      if (!target) return;
      var opening = target.hidden;
      var scope = btn.closest('.pub-body') || document;
      $$('[data-drawer]', scope).forEach(function (o) {
        var d = document.getElementById(o.getAttribute('data-drawer'));
        if (d) d.hidden = true;
        o.classList.remove('is-on');
        o.setAttribute('aria-expanded', 'false');
      });
      if (opening) {
        target.hidden = false;
        btn.classList.add('is-on');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });

  /* ---------- copy bibtex ---------- */
  $$('[data-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var src = document.getElementById(btn.getAttribute('data-copy'));
      if (!src) return;
      var label = btn.querySelector('span') || btn;
      var done = function () { label.textContent = 'Copied'; setTimeout(function () { label.textContent = 'Copy'; }, 1400); };
      var text = src.textContent;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () { legacyCopy(text); done(); });
      } else { legacyCopy(text); done(); }
    });
  });
  function legacyCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'absolute'; ta.style.left = '-9999px';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy'); } catch (e) {}
    document.body.removeChild(ta);
  }

  /* ---------- news: year filter + earlier entries ---------- */
  var items = $$('#news-list .news-item');
  var moreBtn = $('#news-more'), filterBtn = $('#news-filter-btn'), menu = $('#news-menu'), filterLabel = $('#news-filter-label');
  var newsState = { year: 'all', expanded: false };
  var hiddenCount = items.filter(function (i) { return i.hasAttribute('data-more'); }).length;
  function renderNews() {
    items.forEach(function (it) {
      var okYear = newsState.year === 'all' || it.getAttribute('data-year') === newsState.year;
      var okMore = newsState.year !== 'all' || newsState.expanded || !it.hasAttribute('data-more');
      it.hidden = !(okYear && okMore);
    });
    if (moreBtn) {
      moreBtn.hidden = newsState.year !== 'all' || hiddenCount === 0;
      moreBtn.querySelector('span').textContent = newsState.expanded ? 'Show Less' : '+ ' + hiddenCount + ' Earlier Entries';
    }
  }
  if (items.length) {
    var years = {};
    items.forEach(function (it) { var y = it.getAttribute('data-year'); years[y] = (years[y] || 0) + 1; });
    var opts = [['all', 'All', items.length]].concat(Object.keys(years).sort().reverse().map(function (y) { return [y, y, years[y]]; }));
    if (menu) {
      opts.forEach(function (o) {
        var b = document.createElement('button');
        b.type = 'button'; b.setAttribute('role', 'menuitemradio'); b.setAttribute('data-year', o[0]);
        b.setAttribute('aria-checked', String(o[0] === 'all'));
        b.innerHTML = '<span>' + o[1] + '</span><span>' + o[2] + '</span>';
        b.addEventListener('click', function () {
          newsState.year = o[0];
          filterLabel.textContent = o[1] + ' (' + o[2] + ')';
          $$('button', menu).forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); });
          closeMenu(); renderNews();
        });
        menu.appendChild(b);
      });
    }
    renderNews();
  }
  function closeMenu() { if (menu) { menu.hidden = true; filterBtn.setAttribute('aria-expanded', 'false'); } }
  if (filterBtn && menu) {
    filterBtn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = menu.hidden;
      menu.hidden = !open;
      filterBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('click', function (e) { if (!menu.hidden && !menu.contains(e.target)) closeMenu(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeMenu(); });
  }
  if (moreBtn) moreBtn.addEventListener('click', function () { newsState.expanded = !newsState.expanded; renderNews(); });

  /* ---------- lightbox for paper figures ---------- */
  var lb = $('#lightbox'), lbImg = $('#lightbox-img');
  function openLb(src, alt) { lbImg.src = src; lbImg.alt = alt || ''; lb.hidden = false; document.body.style.overflow = 'hidden'; }
  function closeLb() { lb.hidden = true; lbImg.removeAttribute('src'); document.body.style.overflow = ''; }
  $$('.thumb.zoom').forEach(function (t) {
    var go = function () { var img = t.querySelector('img'); openLb(t.getAttribute('data-full'), img && img.alt); };
    t.addEventListener('click', go);
    t.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });
  if (lb) {
    lb.addEventListener('click', closeLb);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !lb.hidden) closeLb(); });
  }

  /* ---------- like (kept in this browser only) ---------- */
  var like = $('#like-btn');
  if (like) {
    var setLike = function (on) { like.setAttribute('aria-pressed', String(on)); like.querySelector('span').textContent = on ? 'Liked' : 'Like'; };
    setLike(store.get('liked') === '1');
    like.addEventListener('click', function () {
      var on = like.getAttribute('aria-pressed') !== 'true';
      setLike(on); on ? store.set('liked', '1') : store.del('liked');
    });
  }

  /* ---------- scroll spy: index strip + top nav ---------- */
  var indexLinks = $$('.index a');
  var navLinks = $$('.nav-desktop .nav-link[data-nav]');
  var row = $('#index-row');
  var navGroup = { 'section-projects': 'projects', 'section-publications': 'publications' };
  function setActive(id) {
    indexLinks.forEach(function (a) {
      var on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on && row) {
        var left = a.offsetLeft - row.offsetLeft - 48;
        if (left < row.scrollLeft || a.offsetLeft + a.offsetWidth > row.scrollLeft + row.clientWidth) row.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
      }
    });
    var key = navGroup[id] || 'about';
    navLinks.forEach(function (a) { a.classList.toggle('is-active', a.getAttribute('data-nav') === key); });
  }
  var sections = $$('.sections > section');
  if ('IntersectionObserver' in window && sections.length) {
    var current = null;
    var so = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target._vis = en.isIntersecting; });
      var first = sections.filter(function (s) { return s._vis; })[0];
      if (first && first.id !== current) { current = first.id; setActive(current); }
    }, { rootMargin: '-140px 0px -45% 0px' });
    sections.forEach(function (s) { so.observe(s); });
  }

  /* ---------- CV: dim the links until assets/cv.pdf exists ---------- */
  if (location.protocol.indexOf('http') === 0) {
    fetch('assets/cv.pdf', { method: 'HEAD', cache: 'no-store' }).then(function (r) { if (!r.ok) markCvMissing(); }, markCvMissing);
  }
  function markCvMissing() {
    $$('[data-cv]').forEach(function (a) {
      a.classList.add('is-missing'); a.setAttribute('aria-disabled', 'true'); a.setAttribute('tabindex', '-1'); a.title = 'CV coming soon';
    });
  }

  var y = $('#year');
  if (y) y.textContent = String(new Date().getFullYear());
})();
