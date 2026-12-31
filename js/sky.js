(function (global) {
  "use strict";

  var canvas = document.getElementById("sky");
  var ctx = canvas.getContext("2d", { alpha: false });
  var reduced = global.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var mobile = Math.min(global.innerWidth, global.innerHeight) < 720;
  var dpr = 1;
  var w = 0;
  var h = 0;
  var stars = [];
  var rockets = [];
  var sparks = [];
  var glows = [];
  var running = true;
  var last = 0;
  var autoTimer = 0;
  var celebrating = false;
  var sprites = {};
  var maxSparks = reduced ? 80 : mobile ? 520 : 1100;
  var palette = [
    [244, 214, 138],
    [255, 236, 190],
    [255, 196, 92],
    [255, 168, 92],
    [186, 214, 255],
    [255, 232, 214],
    [232, 176, 96]
  ];

  function rand(a, b) {
    return a + Math.random() * (b - a);
  }

  function pick(list) {
    return list[(Math.random() * list.length) | 0];
  }

  function makeSprite(rgb) {
    var c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    var g = c.getContext("2d");
    var grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    grd.addColorStop(0, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",1)");
    grd.addColorStop(0.22, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",0.55)");
    grd.addColorStop(1, "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + ",0)");
    g.fillStyle = grd;
    g.fillRect(0, 0, 64, 64);
    return c;
  }

  function spriteFor(rgb) {
    var key = rgb.join(",");
    if (!sprites[key]) sprites[key] = makeSprite(rgb);
    return sprites[key];
  }

  function resize() {
    mobile = Math.min(global.innerWidth, global.innerHeight) < 720;
    maxSparks = reduced ? 80 : mobile ? 520 : 1100;
    dpr = Math.min(global.devicePixelRatio || 1, mobile ? 1.6 : 2);
    w = global.innerWidth;
    h = global.innerHeight;
    canvas.width = Math.floor(w * dpr);
    canvas.height = Math.floor(h * dpr);
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedStars();
  }

  function seedStars() {
    var count = reduced ? 50 : mobile ? 90 : 160;
    stars = [];
    for (var i = 0; i < count; i++) {
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h * 0.78,
        r: rand(0.4, 1.5),
        a: rand(0.25, 0.95),
        tw: rand(0.6, 2.2),
        p: Math.random() * Math.PI * 2
      });
    }
  }

  function drawMountains() {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.78);
    ctx.lineTo(w * 0.12, h * 0.7);
    ctx.lineTo(w * 0.22, h * 0.76);
    ctx.lineTo(w * 0.34, h * 0.66);
    ctx.lineTo(w * 0.48, h * 0.74);
    ctx.lineTo(w * 0.61, h * 0.64);
    ctx.lineTo(w * 0.74, h * 0.73);
    ctx.lineTo(w * 0.86, h * 0.67);
    ctx.lineTo(w, h * 0.75);
    ctx.lineTo(w, h);
    ctx.closePath();
    var g = ctx.createLinearGradient(0, h * 0.62, 0, h);
    g.addColorStop(0, "#0c1428");
    g.addColorStop(1, "#070b18");
    ctx.fillStyle = g;
    ctx.fill();
    ctx.restore();
  }

  function spawnRocket(tx, ty, fromFinale) {
    if (rockets.length > (mobile ? 10 : 18)) return;
    var x = tx == null ? rand(w * 0.12, w * 0.88) : tx;
    var y = ty == null ? rand(h * 0.16, h * 0.42) : ty;
    var startX = x + rand(-40, 40);
    rockets.push({
      x: startX,
      y: h + 8,
      tx: x,
      ty: Math.max(40, Math.min(y, h * 0.62)),
      vx: (x - startX) * 0.018,
      vy: -rand(mobile ? 9.5 : 11, mobile ? 13 : 15.5),
      color: pick(palette),
      trail: [],
      finale: !!fromFinale
    });
    if (global.NYAudio) global.NYAudio.launch();
  }

  function explode(x, y, color, big) {
    var count = reduced ? 18 : big ? (mobile ? 86 : 130) : mobile ? 54 : 88;
    var speed = big ? rand(3.8, 5.8) : rand(2.8, 4.6);
    var i;
    for (i = 0; i < count; i++) {
      if (sparks.length >= maxSparks) break;
      var ang = (Math.PI * 2 * i) / count + rand(-0.08, 0.08);
      var sp = speed * rand(0.45, 1.15);
      var col = Math.random() < 0.18 ? pick(palette) : color;
      sparks.push({
        x: x,
        y: y,
        vx: Math.cos(ang) * sp,
        vy: Math.sin(ang) * sp,
        life: 1,
        decay: rand(0.008, 0.018),
        color: col,
        size: rand(big ? 2.6 : 2.0, big ? 4.2 : 3.4),
        trail: !reduced,
        gravity: rand(0.018, 0.034),
        twinkle: Math.random() < 0.35
      });
    }
    if (!reduced) {
      for (i = 0; i < (big ? 16 : 8); i++) {
        if (sparks.length >= maxSparks) break;
        sparks.push({
          x: x,
          y: y,
          vx: rand(-1.2, 1.2),
          vy: rand(-1.2, 1.2),
          life: 1,
          decay: rand(0.02, 0.04),
          color: [255, 244, 214],
          size: rand(1.1, 2),
          trail: false,
          gravity: 0.01,
          twinkle: true
        });
      }
    }
    glows.push({ x: x, y: y, life: 1, color: color, size: big ? 120 : 78 });
    if (global.NYAudio) global.NYAudio.explode(big ? 1.25 : 1);
  }

  function finale() {
    var n = reduced ? 4 : mobile ? 9 : 14;
    var i;
    for (i = 0; i < n; i++) {
      (function (delay) {
        global.setTimeout(function () {
          spawnRocket(rand(w * 0.1, w * 0.9), rand(h * 0.12, h * 0.4), true);
        }, delay);
      })(i * (reduced ? 180 : 110));
    }
  }

  function step(dt) {
    var i;
    var r;
    for (i = rockets.length - 1; i >= 0; i--) {
      r = rockets[i];
      r.trail.push({ x: r.x, y: r.y });
      if (r.trail.length > 10) r.trail.shift();
      r.x += r.vx * dt * 60;
      r.y += r.vy * dt * 60;
      r.vy += 0.045 * dt * 60;
      var dx = r.tx - r.x;
      var dy = r.ty - r.y;
      if (r.vy >= -1.2 || r.y <= r.ty || dx * dx + dy * dy < 36) {
        explode(r.x, r.y, r.color, r.finale);
        rockets.splice(i, 1);
      }
    }

    for (i = sparks.length - 1; i >= 0; i--) {
      var s = sparks[i];
      s.x += s.vx * dt * 60;
      s.y += s.vy * dt * 60;
      s.vy += s.gravity * dt * 60;
      s.vx *= 0.986;
      s.vy *= 0.986;
      s.life -= s.decay * dt * 60;
      if (s.life <= 0) sparks.splice(i, 1);
    }

    for (i = glows.length - 1; i >= 0; i--) {
      glows[i].life -= 0.045 * dt * 60;
      if (glows[i].life <= 0) glows.splice(i, 1);
    }
  }

  function draw(now) {
    ctx.fillStyle = "#070b18";
    ctx.fillRect(0, 0, w, h);

    var sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#050814");
    sky.addColorStop(0.55, "#0b1430");
    sky.addColorStop(1, "#10182c");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    var i;
    for (i = 0; i < stars.length; i++) {
      var st = stars[i];
      var tw = reduced ? st.a : st.a * (0.55 + 0.45 * Math.sin(now * 0.001 * st.tw + st.p));
      ctx.globalAlpha = tw;
      ctx.fillStyle = "#f4efe2";
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    ctx.globalCompositeOperation = "lighter";

    for (i = 0; i < glows.length; i++) {
      var gl = glows[i];
      ctx.globalAlpha = Math.max(0, gl.life) * 0.55;
      var spr = spriteFor(gl.color);
      ctx.drawImage(spr, gl.x - gl.size, gl.y - gl.size, gl.size * 2, gl.size * 2);
    }

    for (i = 0; i < rockets.length; i++) {
      var rk = rockets[i];
      var t;
      for (t = 0; t < rk.trail.length; t++) {
        ctx.globalAlpha = (t / rk.trail.length) * 0.7;
        ctx.drawImage(spriteFor(rk.color), rk.trail[t].x - 6, rk.trail[t].y - 6, 12, 12);
      }
      ctx.globalAlpha = 1;
      ctx.drawImage(spriteFor([255, 236, 190]), rk.x - 8, rk.y - 8, 16, 16);
    }

    for (i = 0; i < sparks.length; i++) {
      var sp = sparks[i];
      var alpha = Math.max(0, sp.life);
      if (sp.twinkle) alpha *= 0.55 + 0.45 * Math.sin(now * 0.02 + sp.x);
      ctx.globalAlpha = alpha;
      var size = sp.size * (sp.trail ? 9 : 6);
      ctx.drawImage(spriteFor(sp.color), sp.x - size / 2, sp.y - size / 2, size, size);
    }

    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    drawMountains();
  }

  function frame(now) {
    if (!running) return;
    if (!last) last = now;
    var dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    if (!reduced) {
      autoTimer += dt;
      var interval = celebrating ? (mobile ? 0.7 : 0.48) : mobile ? 1.8 : 1.35;
      if (autoTimer > interval) {
        autoTimer = 0;
        spawnRocket();
      }
    }
    step(dt);
    draw(now);
    global.requestAnimationFrame(frame);
  }

  function launchAt(clientX, clientY) {
    spawnRocket(clientX, clientY, false);
  }

  function setCelebrating(on) {
    celebrating = !!on;
    if (celebrating) finale();
  }

  document.addEventListener("visibilitychange", function () {
    running = document.visibilityState !== "hidden";
    if (running) {
      last = 0;
      global.requestAnimationFrame(frame);
    }
  });

  global.addEventListener("resize", resize);
  resize();
  if (!reduced) spawnRocket(w * 0.5, h * 0.28, false);
  global.requestAnimationFrame(frame);

  global.NYSky = {
    launchAt: launchAt,
    finale: finale,
    setCelebrating: setCelebrating,
    reduced: reduced
  };
})(window);
