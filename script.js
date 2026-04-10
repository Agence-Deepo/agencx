(function () {
  const canvas = document.getElementById("starfield");
  if (!canvas || !canvas.getContext) return;

  const ctx = canvas.getContext("2d");
  let stars = [];
  let w = 0;
  let h = 0;
  let raf = 0;
  const LINK_DIST = 120;
  let mouseX = -9999;
  let mouseY = -9999;

  document.addEventListener("mousemove", function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;
  });

  function resize() {
    w = canvas.width = window.innerWidth;
    h = canvas.height = window.innerHeight;
    const count = Math.min(140, Math.floor((w * h) / 12000));
    stars = [];
    for (let i = 0; i < count; i++) {
      const depth = Math.random();
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        r: depth * 1.6 + 0.3,
        baseAlpha: depth * 0.55 + 0.3,
        twinkleSpeed: Math.random() * 0.04 + 0.008,
        twinklePhase: Math.random() * Math.PI * 2,
        twinkleAmp: Math.random() * 0.45 + 0.25,
        driftX: (Math.random() - 0.5) * 0.15,
        driftY: (Math.random() - 0.5) * 0.08,
        warm: Math.random() > 0.82,
        blue: Math.random() > 0.93,
        glowPulse: Math.random() * Math.PI * 2,
        glowSpeed: Math.random() * 0.015 + 0.005,
        depth: depth,
        alpha: 0,
      });
    }
  }

  function drawConstellationLines() {
    for (let i = 0; i < stars.length; i++) {
      const a = stars[i];
      for (let j = i + 1; j < stars.length; j++) {
        const b = stars[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < LINK_DIST) {
          const proximity = 1 - dist / LINK_DIST;
          const lineAlpha = proximity * 0.18 * Math.min(a.alpha, b.alpha);

          const midX = (a.x + b.x) / 2;
          const midY = (a.y + b.y) / 2;
          const dxM = midX - mouseX;
          const dyM = midY - mouseY;
          const mouseDist = Math.sqrt(dxM * dxM + dyM * dyM);
          const mouseBoost = mouseDist < 200 ? (1 - mouseDist / 200) * 0.25 : 0;

          ctx.beginPath();
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.strokeStyle = `rgba(255, 255, 255, ${lineAlpha + mouseBoost})`;
          ctx.lineWidth = 0.5 + proximity * 0.5;
          ctx.stroke();
        }
      }
    }
  }

  function draw() {
    ctx.clearRect(0, 0, w, h);

    for (const s of stars) {
      s.x += s.driftX;
      s.y += s.driftY;

      if (s.x < -5) s.x = w + 5;
      if (s.x > w + 5) s.x = -5;
      if (s.y < -5) s.y = h + 5;
      if (s.y > h + 5) s.y = -5;

      s.twinklePhase += s.twinkleSpeed;
      s.glowPulse += s.glowSpeed;

      const twinkle = 1 - s.twinkleAmp + Math.sin(s.twinklePhase) * s.twinkleAmp;
      const alpha = s.baseAlpha * twinkle;
      s.alpha = alpha;

      let r = 255, g = 255, b = 255;
      if (s.warm) { r = 255; g = 230; b = 170; }
      if (s.blue) { r = 180; g = 210; b = 255; }

      const glowSize = s.r * (1.6 + Math.sin(s.glowPulse) * 0.5);
      const grad = ctx.createRadialGradient(s.x, s.y, 0, s.x, s.y, glowSize);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${alpha})`);
      grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${alpha * 0.25})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      ctx.beginPath();
      ctx.arc(s.x, s.y, glowSize, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${r}, ${g}, ${b}, ${Math.min(alpha * 1.5, 1)})`;
      ctx.fill();

      if (s.depth > 0.75 && twinkle > 0.85) {
        const sparkLen = s.r * 2.5 * twinkle;
        const sparkAlpha = alpha * 0.5;
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${sparkAlpha})`;
        ctx.lineWidth = 0.5;
        ctx.beginPath();
        ctx.moveTo(s.x - sparkLen, s.y);
        ctx.lineTo(s.x + sparkLen, s.y);
        ctx.moveTo(s.x, s.y - sparkLen);
        ctx.lineTo(s.x, s.y + sparkLen);
        ctx.stroke();
      }
    }

    drawConstellationLines();
    raf = requestAnimationFrame(draw);
  }

  window.addEventListener("resize", () => {
    cancelAnimationFrame(raf);
    resize();
    draw();
  });

  resize();
  draw();
})();

(function () {
  const burger = document.getElementById("burger");
  const nav = document.getElementById("nav");
  const overlay = document.getElementById("navOverlay");
  if (!burger || !nav || !overlay) return;

  function open() {
    burger.classList.add("is-open");
    burger.setAttribute("aria-expanded", "true");
    nav.classList.add("is-open");
    overlay.classList.add("is-visible");
    document.body.style.overflow = "hidden";
  }

  function close() {
    burger.classList.remove("is-open");
    burger.setAttribute("aria-expanded", "false");
    nav.classList.remove("is-open");
    overlay.classList.remove("is-visible");
    document.body.style.overflow = "";
  }

  burger.addEventListener("click", function () {
    nav.classList.contains("is-open") ? close() : open();
  });

  overlay.addEventListener("click", close);

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", close);
  });
})();

(function () {
  if (window.matchMedia("(pointer: coarse)").matches) return;

  const outer = document.getElementById("cursorOuter");
  const dot = document.getElementById("cursorDot");
  if (!outer || !dot) return;

  let mx = -100, my = -100;
  let ox = -100, oy = -100;

  document.addEventListener("mousemove", function (e) {
    mx = e.clientX;
    my = e.clientY;
    dot.style.left = mx + "px";
    dot.style.top = my + "px";
  });

  function lerp(a, b, n) { return a + (b - a) * n; }

  function tick() {
    ox = lerp(ox, mx, 0.15);
    oy = lerp(oy, my, 0.15);
    outer.style.left = ox + "px";
    outer.style.top = oy + "px";
    requestAnimationFrame(tick);
  }
  tick();

  var hoverTargets = document.querySelectorAll("a, button, .btn");
  hoverTargets.forEach(function (el) {
    el.addEventListener("mouseenter", function () {
      outer.classList.add("is-hover");
      dot.classList.add("is-hover");
    });
    el.addEventListener("mouseleave", function () {
      outer.classList.remove("is-hover");
      dot.classList.remove("is-hover");
    });
  });

  document.addEventListener("mouseleave", function () {
    outer.style.opacity = "0";
    dot.style.opacity = "0";
  });
  document.addEventListener("mouseenter", function () {
    outer.style.opacity = "1";
    dot.style.opacity = "1";
  });
})();

(function () {
  var sections = document.querySelectorAll(".page-section");
  var dots = document.querySelectorAll(".section-dots .dot");
  var scrollHint = document.getElementById("scrollHint");
  var sectionIds = ["accueil", "apropos", "services", "portfolio", "contact"];
  var transitioning = false;

  function getActiveSection() {
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].classList.contains("is-active")) return sections[i];
    }
    return sections[0];
  }

  function updateDots(targetId) {
    var idx = sectionIds.indexOf(targetId);
    dots.forEach(function (d, i) {
      d.classList.toggle("dot--active", i === idx);
    });
  }

  function updateScrollHint(targetId) {
    if (!scrollHint) return;
    scrollHint.style.opacity = targetId === "accueil" ? "1" : "0";
    scrollHint.style.transition = "opacity 0.4s ease";
  }

  function navigateTo(targetId) {
    if (transitioning) return;

    var current = getActiveSection();
    var currentId = current.getAttribute("id");
    if (currentId === targetId) return;

    var target = document.getElementById(targetId);
    if (!target || !target.classList.contains("page-section")) return;

    transitioning = true;
    updateDots(targetId);
    updateScrollHint(targetId);

    target.style.transition = "none";
    target.classList.remove("slide-out-left");
    target.classList.add("slide-in-right");
    target.offsetHeight;
    target.style.transition = "";

    current.classList.remove("is-active");
    current.classList.add("slide-out-left");

    requestAnimationFrame(function () {
      target.classList.remove("slide-in-right");
      target.classList.add("is-active");
    });

    function onDone() {
      current.removeEventListener("transitionend", onDone);
      current.classList.remove("slide-out-left");
      transitioning = false;
    }

    current.addEventListener("transitionend", onDone);

    setTimeout(function () {
      if (transitioning) {
        current.classList.remove("slide-out-left");
        transitioning = false;
      }
    }, 700);
  }

  document.querySelectorAll('.nav-main a, a.nav-link').forEach(function (link) {
    link.addEventListener("click", function (e) {
      var href = this.getAttribute("href");
      if (!href || href.charAt(0) !== "#") return;
      var id = href.substring(1);
      if (sectionIds.indexOf(id) === -1) return;
      e.preventDefault();
      navigateTo(id);
    });
  });

  document.querySelector(".brand").addEventListener("click", function (e) {
    e.preventDefault();
    navigateTo("accueil");
  });
})();
