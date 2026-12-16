/* DEPTH.FIELD: a perspective wireframe of a disparity-like surface.
   Gentle waves plus a raised "glass pane" bump; drifts on its own and
   tilts toward the pointer. Pauses when off screen or when the tab is hidden. */
(function () {
  'use strict';
  var wrap = document.getElementById('field');
  var cv = document.getElementById('field-canvas');
  var angEl = document.getElementById('field-ang');
  if (!wrap || !cv || !cv.getContext) return;

  var ctx = cv.getContext('2d');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var W = 0, H = 0, dpr = 1;
  var N = 14, EXT = 1.25;
  var yaw = 0.42, pitch = 0.42, tYaw = yaw, tPitch = pitch;
  var pointer = null;               // {x, y} in 0..1 while hovering
  var t = 0, last = 0, running = false, visible = true;
  var INK = '243, 241, 236', AMBER = '223, 177, 107';

  function resize() {
    var r = wrap.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = r.width; H = r.height;
    cv.width = Math.max(1, Math.round(W * dpr));
    cv.height = Math.max(1, Math.round(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function surface(x, z, tt) {
    var wave = 0.13 * Math.sin(1.7 * x + tt * 0.55) * Math.cos(1.25 * z - tt * 0.35);
    var dx = x - 0.28, dz = z + 0.12;
    var bump = 0.34 * Math.exp(-(dx * dx + dz * dz) * 3.0);
    return wave + bump;
  }

  function project(x, y, z) {
    var cy = Math.cos(yaw), sy = Math.sin(yaw), cp = Math.cos(pitch), sp = Math.sin(pitch);
    var x1 = x * cy - z * sy;
    var z1 = x * sy + z * cy;
    var y2 = y * cp - z1 * sp;
    var z2 = y * sp + z1 * cp;
    var D = 3.4, F = H * 1.8;
    var s = F / (D - z2);
    return { x: W * 0.62 + x1 * s, y: H * 0.5 - y2 * s, z: z2 };
  }

  function bracket(x, y, r, color) {
    var k = 3.2;
    ctx.strokeStyle = color; ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(x - r, y - r + k); ctx.lineTo(x - r, y - r); ctx.lineTo(x - r + k, y - r);
    ctx.moveTo(x + r - k, y - r); ctx.lineTo(x + r, y - r); ctx.lineTo(x + r, y - r + k);
    ctx.moveTo(x - r, y + r - k); ctx.lineTo(x - r, y + r); ctx.lineTo(x - r + k, y + r);
    ctx.moveTo(x + r - k, y + r); ctx.lineTo(x + r, y + r); ctx.lineTo(x + r, y + r - k);
    ctx.stroke();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // soft amber haze around the bump
    var hp = project(0.28, 0.34, -0.12);
    var g = ctx.createRadialGradient(hp.x, hp.y, 0, hp.x, hp.y, H * 0.9);
    g.addColorStop(0, 'rgba(' + AMBER + ', 0.07)');
    g.addColorStop(1, 'rgba(' + AMBER + ', 0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // grid points
    var P = [];
    for (var i = 0; i < N; i++) {
      P[i] = [];
      for (var j = 0; j < N; j++) {
        var x = -EXT + (2 * EXT * i) / (N - 1);
        var z = -EXT + (2 * EXT * j) / (N - 1);
        P[i][j] = project(x, surface(x, z, t), z);
      }
    }
    function alphaOf(z) { return Math.max(0.05, Math.min(0.42, 0.2 + z * 0.16)); }

    ctx.lineWidth = 0.75;
    for (i = 0; i < N; i++) {
      for (j = 0; j < N; j++) {
        var p = P[i][j];
        if (i < N - 1) {
          var q = P[i + 1][j];
          ctx.strokeStyle = 'rgba(' + INK + ',' + alphaOf((p.z + q.z) / 2).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
        }
        if (j < N - 1) {
          var r = P[i][j + 1];
          ctx.strokeStyle = 'rgba(' + INK + ',' + alphaOf((p.z + r.z) / 2).toFixed(3) + ')';
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(r.x, r.y); ctx.stroke();
        }
      }
    }
    // nodes
    for (i = 0; i < N; i++) {
      for (j = 0; j < N; j++) {
        p = P[i][j];
        ctx.fillStyle = 'rgba(' + INK + ',' + (alphaOf(p.z) * 1.4).toFixed(3) + ')';
        ctx.fillRect(p.x - 0.75, p.y - 0.75, 1.5, 1.5);
      }
    }

    // tracked points: the peak (amber) and a background point (ink)
    var a = P[8][5], b = P[4][9];
    ctx.fillStyle = 'rgb(' + AMBER + ')';
    ctx.beginPath(); ctx.arc(a.x, a.y, 2.6, 0, Math.PI * 2); ctx.fill();
    bracket(a.x, a.y, 7.5, 'rgba(' + AMBER + ', 0.85)');
    ctx.fillStyle = 'rgba(' + INK + ', 0.95)';
    ctx.beginPath(); ctx.arc(b.x, b.y, 2.1, 0, Math.PI * 2); ctx.fill();
    bracket(b.x, b.y, 7, 'rgba(' + INK + ', 0.6)');
    // dashed correspondence between them
    ctx.setLineDash([2, 3]);
    ctx.strokeStyle = 'rgba(' + AMBER + ', 0.45)';
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    ctx.setLineDash([]);

    if (angEl) {
      var fmt = function (v) { var d = v * 180 / Math.PI; return (d >= 0 ? '+' : '') + d.toFixed(1) + '°'; };
      angEl.textContent = fmt(yaw) + ' · ' + fmt(pitch);
    }
  }

  function step(now) {
    if (!running) return;
    var dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016;
    last = now;
    t += dt;
    var autoYaw = 0.42 + 0.22 * Math.sin(t * 0.17);
    var autoPitch = 0.42 + 0.05 * Math.sin(t * 0.23);
    if (pointer) {
      tYaw = autoYaw + (pointer.x - 0.5) * 0.9;
      tPitch = 0.42 + (pointer.y - 0.5) * 0.5;
    } else {
      tYaw = autoYaw; tPitch = autoPitch;
    }
    yaw += (tYaw - yaw) * 0.06;
    pitch += (tPitch - pitch) * 0.06;
    draw();
    requestAnimationFrame(step);
  }

  function start() {
    if (running || reduce) return;
    running = true; last = 0;
    requestAnimationFrame(step);
  }
  function stop() { running = false; }
  function sync() { (visible && !document.hidden) ? start() : stop(); }

  resize(); draw();
  if ('ResizeObserver' in window) new ResizeObserver(function () { resize(); draw(); }).observe(wrap);
  else window.addEventListener('resize', function () { resize(); draw(); });

  wrap.addEventListener('pointermove', function (e) {
    var r = wrap.getBoundingClientRect();
    pointer = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
    if (reduce) { yaw = 0.42 + (pointer.x - 0.5) * 0.9; pitch = 0.42 + (pointer.y - 0.5) * 0.5; draw(); }
  });
  wrap.addEventListener('pointerleave', function () { pointer = null; });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { visible = en[0].isIntersecting; sync(); }).observe(wrap);
  }
  document.addEventListener('visibilitychange', sync);
  sync();
})();
