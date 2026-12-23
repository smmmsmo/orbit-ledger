// The movement on this page. Visitors who ask their device for less motion get a still page.
(function () {
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s) { return document.querySelector(s); }
  function $$(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }
  function loop(fn) { // fn(seconds since start, seconds since last frame)
    if (still) { fn(0, 0); return; }
    var start = performance.now(), last = start;
    requestAnimationFrame(function f(now) {
      fn(Math.max(0, now - start) / 1000, Math.min(.05, Math.max(0, now - last) / 1000)); last = now; requestAnimationFrame(f);
    });
  }
  function fit(c) { // sharp canvas at any screen density
    var x = c.getContext('2d'), o = { x: x, w: 0, h: 0 };
    function size() {
      var d = Math.min(devicePixelRatio || 1, 2);
      o.w = c.clientWidth; o.h = c.clientHeight; c.width = o.w * d; c.height = o.h * d; x.setTransform(d, 0, 0, d, 0, 0);
      if (o.redraw) o.redraw();
    }
    addEventListener('resize', size); size(); return o;
  }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  var mouse = { x: -999, y: -999 };
  addEventListener('pointermove', function (e) { mouse.x = e.clientX; mouse.y = e.clientY; });
  // Stars drift with the pointer, and now and then one falls.
  var c = document.createElement('canvas'); c.className = 'sky'; c.setAttribute('aria-hidden', 'true'); document.body.prepend(c);
  var o = fit(c), stars = [], fall = null, next = 2, px = 0, py = 0;
  for (var i = 0; i < 190; i++) stars.push({ x: Math.random(), y: Math.random(), z: rnd(.2, 1), p: rnd(0, 6), s: rnd(.6, 2) });
  // The three links travel around the sun. They wait while you point at them.
  var sys = $('.system'), links = $$('.link'), R = [20, 29, 38], base = [-.8, 1.35, 3.5], angle = 0, speed = 1, hold = false;
  sys.addEventListener('pointerover', function (e) { hold = !!e.target.closest('.link'); });
  sys.addEventListener('pointerleave', function () { hold = false; });
  sys.addEventListener('focusin', function (e) { hold = e.target.matches(':focus-visible'); });
  sys.addEventListener('focusout', function () { hold = false; });
  function draw(t, dt) {
    var x = o.x; x.clearRect(0, 0, o.w, o.h);
    if (mouse.x > -900) { px += ((mouse.x / o.w - .5) * 40 - px) * .04; py += ((mouse.y / o.h - .5) * 40 - py) * .04; }
    stars.forEach(function (s) {
      var sx = (s.x * o.w - px * s.z + o.w) % o.w, sy = ((s.y * o.h - py * s.z - scrollY * s.z * .25) % o.h + o.h) % o.h;
      x.globalAlpha = .35 + .55 * Math.abs(Math.sin(t * .8 * s.s + s.p)); x.fillStyle = s.p > 5 ? '#ffd27a' : '#dfe8ff';
      x.beginPath(); x.arc(sx, sy, s.z * 1.5, 0, 7); x.fill();
    });
    if (!still && t > next) { fall = { x: rnd(.1, .8) * o.w, y: rnd(0, .35) * o.h, a: 1 }; next = t + rnd(3, 7); }
    if (fall) {
      fall.x += 620 * dt; fall.y += 260 * dt; fall.a -= dt * 1.1;
      if (fall.a <= 0) fall = null; else {
        var g = x.createLinearGradient(fall.x, fall.y, fall.x - 130, fall.y - 55); g.addColorStop(0, '#fff'); g.addColorStop(1, '#fff0');
        x.globalAlpha = fall.a; x.strokeStyle = g; x.lineWidth = 2.5; x.beginPath(); x.moveTo(fall.x, fall.y); x.lineTo(fall.x - 130, fall.y - 55); x.stroke();
      }
    }
    speed += ((hold ? 0 : 1) - speed) * .1; angle += dt * speed * .085;
    links.forEach(function (a, i) {
      var q = base[i] + angle; a.style.left = 50 + R[i] * Math.cos(q) + '%'; a.style.top = 50 + R[i] * Math.sin(q) + '%';
    });
  }
  if (still) o.redraw = function () { draw(0, 0); };
  loop(draw);
})();
