// ===== Editable content =====
const ROTATOR_WORDS = ["Backend first.", "Tested by default.", "Open source at heart."];
const PERSPECTIVES = [
  { title: "Design the system before the screen.", text: "I start with domains and boundaries: modular services, versioned REST contracts and error handling in one place. A good backend makes everything built on top of it simpler." },
  { title: "If it isn't tested, it isn't done.", text: "Integration tests, Docker and CI/CD pipelines make every release repeatable. Vesper alone is backed by 300+ Pytest tests, and TripCraft's API flows are covered by JUnit integration tests." },
  { title: "Better software, built together.", text: "I contribute to observability and AI-tooling projects like SigNoz, Cognee and Coral, keep 30+ public repositories and build at hackathons." },
];

const root = document.documentElement;
document.getElementById("year").textContent = new Date().getFullYear();

// ===== Motion toggle =====
const motionBtn = document.getElementById("motionToggle");
const motionOff = () => document.body.classList.contains("no-motion");
const setMotion = (off) => {
  document.body.classList.toggle("no-motion", off);
  motionBtn.querySelector("span").textContent = off ? "Motion off" : "Motion on";
  motionBtn.setAttribute("aria-pressed", String(off));
  document.documentElement.style.scrollBehavior = off ? "auto" : "";
  if (off) document.querySelectorAll("[data-count]").forEach(countUp);
  if (!forceStatic) localStorage.setItem("motionOff", off ? "1" : "0");
};
// "?nomotion" in the URL shows a static version (handy for testing / screenshots)
const forceStatic = new URLSearchParams(location.search).has("nomotion");
setMotion(forceStatic || localStorage.getItem("motionOff") === "1" || matchMedia("(prefers-reduced-motion: reduce)").matches);
motionBtn.addEventListener("click", () => setMotion(!document.body.classList.contains("no-motion")));

// ===== Mobile menu =====
const menuBtn = document.getElementById("menuBtn");
const navLinks = document.getElementById("navLinks");
menuBtn.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuBtn.textContent = open ? "Close" : "Menu";
  menuBtn.setAttribute("aria-expanded", String(open));
});
const closeMenu = () => {
  navLinks.classList.remove("open");
  menuBtn.textContent = "Menu";
  menuBtn.setAttribute("aria-expanded", "false");
};
navLinks.querySelectorAll("a").forEach((a) => a.addEventListener("click", closeMenu));
document.addEventListener("click", (e) => { if (!e.target.closest(".nav")) closeMenu(); });
document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeMenu(); });
addEventListener("resize", () => { if (innerWidth > 900) closeMenu(); });

// ===== Image placeholders (until you add real screenshots) =====
document.querySelectorAll("img.ph").forEach((img) => {
  if (img.getAttribute("src")) return;
  const box = document.createElement("div");
  box.className = "ph-box";
  box.textContent = img.dataset.ph || "Image";
  img.replaceWith(box);
});

// ===== Count-up =====
function countUp(el) {
  const target = parseFloat(el.dataset.count);
  const dec = parseInt(el.dataset.decimals || "0", 10);
  const suffix = el.dataset.suffix || "";
  const fmt = (v) => v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suffix;
  if (motionOff()) { el.textContent = fmt(target); return; }
  const start = performance.now(), dur = 1600;
  const tick = (now) => {
    const p = Math.min((now - start) / dur, 1);
    el.textContent = fmt(target * (1 - Math.pow(1 - p, 3)));
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

// ===== Scroll reveal =====
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add("in");
    e.target.querySelectorAll("[data-count]").forEach(countUp);
    io.unobserve(e.target);
  });
}, { threshold: 0.15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".proof-strip").forEach((el) => io.observe(el));
document.querySelectorAll(".reveal").forEach((el, i) => {
  el.style.transitionDelay = `${(i % 3) * 80}ms`;
  io.observe(el);
});

// ===== Rotating words =====
const rotWord = document.getElementById("rotWord");
const rotCount = document.getElementById("rotCount");
let r = 0;
setInterval(() => {
  if (motionOff()) return;
  rotWord.classList.add("out");
  setTimeout(() => {
    r = (r + 1) % ROTATOR_WORDS.length;
    rotWord.textContent = ROTATOR_WORDS[r];
    rotCount.textContent = `0${r + 1} / 0${ROTATOR_WORDS.length}`;
    rotWord.classList.remove("out");
  }, 400);
}, 2800);

// ===== Perspective switcher =====
const pTitle = document.getElementById("perspTitle");
const pText = document.getElementById("perspText");
pText.textContent = PERSPECTIVES[0].text;
document.querySelectorAll(".tab[data-persp]").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab[data-persp]").forEach((t) => t.classList.remove("active"));
    tab.classList.add("active");
    const p = PERSPECTIVES[+tab.dataset.persp];
    pTitle.classList.add("fade"); pText.classList.add("fade");
    setTimeout(() => {
      pTitle.textContent = p.title; pText.textContent = p.text;
      pTitle.classList.remove("fade"); pText.classList.remove("fade");
    }, motionOff() ? 0 : 300);
  });
});

// =====================================================================
//  HERO: scroll progress, hiding nav, hero parallax, particle portrait
// =====================================================================
const progressBar = document.getElementById("scrollProgress");
const nav = document.getElementById("nav");
const hero = document.getElementById("hero");
const heroContent = document.getElementById("heroContent");
const portrait = document.querySelector(".portrait");
const pointer = { x: 0, y: 0, cx: -9999, cy: -9999, active: false };
let lastY = window.scrollY;

const onScroll = () => {
  const y = window.scrollY;
  const max = document.documentElement.scrollHeight - innerHeight;
  progressBar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;

  // hide nav when scrolling down, show when scrolling up
  if (!navLinks.classList.contains("open")) nav.classList.toggle("hidden", y > 240 && y > lastY);
  lastY = y;

  // hero: content drifts up & fades, portrait recedes
  const p = Math.min(Math.max(y / hero.offsetHeight, 0), 1);
  const q = Math.max(0, (p - 0.25) / 0.75);
  if (!motionOff()) {
    heroContent.style.transform = `translate3d(0, ${-65 * q}px, 0)`;
    heroContent.style.opacity = String(1 - 0.65 * q);
  } else {
    heroContent.style.transform = ""; heroContent.style.opacity = "";
  }
  portrait.style.setProperty("--po", String(1 - 0.9 * p));
  portrait.style.setProperty("--ps", String(1 + 0.06 * p));
  portrait.style.setProperty("--py", `${-60 * p}px`);
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

const trackPointer = (e) => {
  pointer.x = e.clientX / innerWidth - 0.5;
  pointer.y = e.clientY / innerHeight - 0.5;
  const r = portrait.getBoundingClientRect();
  pointer.cx = (e.clientX - r.left) / r.width;
  pointer.cy = (e.clientY - r.top) / r.height;
  pointer.active = true;
};
addEventListener("pointermove", trackPointer, { passive: true });
// touch: ripple follows the finger, then fades out
addEventListener("touchstart", (e) => trackPointer(e.touches[0]), { passive: true });
addEventListener("touchmove", (e) => trackPointer(e.touches[0]), { passive: true });
addEventListener("touchend", () => { pointer.active = false; }, { passive: true });
document.addEventListener("pointerleave", () => { pointer.active = false; });

// ---------- Particle portrait (canvas) ----------
(() => {
  const canvas = document.getElementById("portraitCanvas");
  const P = window.PORTRAIT;
  if (!canvas || !P) return;
  const ctx = canvas.getContext("2d");
  const B36 = "0123456789abcdefghijklmnopqrstuvwxyz";
  const pts = [];
  for (let i = 0; i < P.data.length; i++) {
    const v = B36.indexOf(P.data[i]) / 35;
    if (v < 0.09) continue;
    const gx = (i % P.cols + 0.5) / P.cols, gy = (Math.floor(i / P.cols) + 0.5) / P.rows;
    pts.push({ gx, gy, v, ox: (Math.random() - 0.5) * 0.6, oy: (Math.random() - 0.5) * 0.6, d: Math.random() * 0.6 });
  }
  let W = 0, H = 0, dpr = 1;
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 1.5);
    W = canvas.clientWidth; H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
  };
  new ResizeObserver(resize).observe(canvas); resize();

  const start = performance.now();
  let smx = 0, smy = 0, pcx = -9, pcy = -9;
  const BUCKETS = 6;
  const paths = Array.from({ length: BUCKETS * 2 }, () => null);

  // phones/tablets: render at ~30fps to save battery
  const lowPower = matchMedia("(max-width: 900px), (pointer: coarse)").matches;
  let lastFrame = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    if (motionOff() || window.scrollY > hero.offsetHeight * 1.1 || document.hidden) return;
    if (lowPower && now - lastFrame < 32) return;
    lastFrame = now;
    const t = (now - start) / 1000;

    // smooth pointer parallax for the whole portrait
    smx += (pointer.x - smx) * 0.06; smy += (pointer.y - smy) * 0.06;
    portrait.style.setProperty("--px", `${smx * -18}px`);

    const tx = pointer.active ? pointer.cx : -9, ty = pointer.active ? pointer.cy : -9;
    pcx += (tx - pcx) * 0.12; pcy += (ty - pcy) * 0.12;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    for (let i = 0; i < paths.length; i++) paths[i] = new Path2D();

    const scanY = ((t * 0.12) % 1.4) - 0.2;               // slow scan line sweeping down
    const cell = W / P.cols;
    for (const p of pts) {
      // intro: particles arrive from scattered positions
      const k = Math.min(Math.max((t - p.d) / 1.6, 0), 1);
      const e = 1 - Math.pow(1 - k, 3);
      let x = p.gx + p.ox * (1 - e), y = p.gy + p.oy * (1 - e);

      // gentle breathing wave
      const wave = Math.sin((x * 9 + y * 6) - t * 1.6);
      x += wave * 0.0016;

      // pointer ripple / repel
      const dx = x - pcx, dy = (y - pcy) * (H / W), d = Math.hypot(dx, dy) + 1e-4;
      const force = Math.exp(-d * 9) * 0.05 + Math.sin(d * 40 - t * 5) * Math.exp(-d * 6) * 0.006;
      x += (dx / d) * force; y += (dy / d) * force * (W / H);

      const glow = Math.exp(-d * 10) + Math.exp(-Math.abs(y - scanY) * 40) * 0.6;
      const size = (0.5 + p.v * 1.7) * (cell / 4.2) * (1 + glow * 0.6);
      const hot = glow > 0.35 ? 1 : 0;
      const b = Math.min(BUCKETS - 1, Math.floor(p.v * e * BUCKETS * (0.75 + 0.25 * (wave + 1) / 2 + glow * 0.4)));
      paths[hot * BUCKETS + b].rect(x * W - size / 2, y * H - size / 2, size, size);
    }
    for (let h = 0; h < 2; h++) {
      ctx.fillStyle = h ? "#ff8c59" : "#ebe3d6";
      for (let b = 0; b < BUCKETS; b++) {
        ctx.globalAlpha = (0.12 + (b / (BUCKETS - 1)) * 0.75) * (h ? 1 : 0.9);
        ctx.fill(paths[h * BUCKETS + b]);
      }
    }
    ctx.globalAlpha = 1;
  };
  requestAnimationFrame(frame);
})();
