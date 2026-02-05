/* =========================
   Utilities
========================= */

const $ = (sel, parent = document) => parent.querySelector(sel);
const $$ = (sel, parent = document) => Array.from(parent.querySelectorAll(sel));

/* =========================
   Theme (dark/light)
========================= */
const root = document.documentElement;
const themeBtn = $("#themeBtn");
const themeIcon = $("#themeIcon");

function setTheme(theme) {
  root.setAttribute("data-theme", theme);
  localStorage.setItem("theme", theme);
  themeIcon.textContent = theme === "light" ? "🌞" : "🌙";
}

const savedTheme = localStorage.getItem("theme");
setTheme(savedTheme === "light" ? "light" : "dark");

themeBtn?.addEventListener("click", () => {
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  setTheme(next);
});

/* =========================
   Footer year
========================= */
$("#year").textContent = new Date().getFullYear();

/* =========================
   Scroll progress bar
========================= */
const progress = $(".progress");
window.addEventListener("scroll", () => {
  const h = document.documentElement;
  const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  progress.style.width = `${scrolled}%`;
});

/* =========================
   Scroll reveal
========================= */
const revealTargets = $$(".reveal");
const revealIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add("show");
  });
}, { threshold: 0.12 });

revealTargets.forEach(el => revealIO.observe(el));

/* =========================
   Scroll snap toggle
========================= */
const snapToggleBtn = $("#snapToggleBtn");
function setSnap(enabled) {
  if (enabled) root.classList.add("snap");
  else root.classList.remove("snap");
  localStorage.setItem("snap", enabled ? "on" : "off");
}

setSnap(localStorage.getItem("snap") !== "off");

snapToggleBtn?.addEventListener("click", () => {
  setSnap(!root.classList.contains("snap"));
});

/* =========================
   Cursor glow
========================= */
const glow = $(".cursor-glow");
window.addEventListener("mousemove", (e) => {
  glow.style.left = `${e.clientX}px`;
  glow.style.top = `${e.clientY}px`;
});

/* =========================
   Magnetic buttons
========================= */
function makeMagnetic(el) {
  const strength = 12; // px
  el.addEventListener("mousemove", (e) => {
    const r = el.getBoundingClientRect();
    const x = e.clientX - (r.left + r.width / 2);
    const y = e.clientY - (r.top + r.height / 2);
    el.style.transform = `translate(${(x / r.width) * strength}px, ${(y / r.height) * strength}px)`;
  });
  el.addEventListener("mouseleave", () => {
    el.style.transform = "translate(0px, 0px)";
  });
}
$$(".magnetic").forEach(makeMagnetic);

/* =========================
   KPI counters
========================= */
function animateCount(el, target) {
  let start = 0;
  const duration = 900;
  const startTime = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const value = Math.round(start + (target - start) * t);
    el.textContent = String(value);
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const kpiEls = $$(".mini-kpi");
const kpiIO = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    animateCount(el, Number(el.dataset.count || "0"));
    kpiIO.unobserve(el);
  });
}, { threshold: 0.4 });

kpiEls.forEach(el => kpiIO.observe(el));

/* =========================
   Sparklines
========================= */
function drawSpark(canvas, values) {
  const dpr = Math.max(1, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = Math.floor(w * dpr);
  canvas.height = Math.floor(h * dpr);

  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.clearRect(0, 0, w, h);

  // Background line
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 2;

  const min = Math.min(...values);
  const max = Math.max(...values);
  const pad = 6;

  function y(v) {
    const t = (v - min) / (max - min + 1e-9);
    return (h - pad) - t * (h - pad * 2);
  }

  // Gradient stroke (no external libs)
  const grad = ctx.createLinearGradient(0, 0, w, 0);
  grad.addColorStop(0, "rgba(122,167,255,0.95)");
  grad.addColorStop(0.5, "rgba(167,139,250,0.95)");
  grad.addColorStop(1, "rgba(52,211,153,0.95)");

  ctx.strokeStyle = grad;
  ctx.beginPath();
  values.forEach((v, i) => {
    const x = pad + (i / (values.length - 1)) * (w - pad * 2);
    const yy = y(v);
    if (i === 0) ctx.moveTo(x, yy);
    else ctx.lineTo(x, yy);
  });
  ctx.stroke();

  // Glow dot at end
  const lastX = pad + (w - pad * 2);
  const lastY = y(values[values.length - 1]);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  ctx.beginPath();
  ctx.arc(lastX, lastY, 3, 0, Math.PI * 2);
  ctx.fill();
}

function initSparks() {
  const sparks = $$(".spark");
  const series = {
    onboardings: [2, 4, 5, 8, 10, 12, 14, 15, 18, 22, 28, 32],
    agreements:  [1, 1, 2, 2, 3, 4, 5, 6, 8, 9, 10, 10],
    awards:      [0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 2],
  };

  sparks.forEach(c => {
    const key = c.dataset.spark;
    const values = series[key] || series.onboardings;
    drawSpark(c, values);
  });
}
window.addEventListener("resize", initSparks);
initSparks();

/* =========================
   Slider controls
========================= */
const track = $("#track");
$("#prev")?.addEventListener("click", () => track.scrollBy({ left: -460, behavior: "smooth" }));
$("#next")?.addEventListener("click", () => track.scrollBy({ left: 460, behavior: "smooth" }));

/* Keyboard slider support */
track?.addEventListener("keydown", (e) => {
  if (e.key === "ArrowLeft") track.scrollBy({ left: -460, behavior: "smooth" });
  if (e.key === "ArrowRight") track.scrollBy({ left: 460, behavior: "smooth" });
});

/* =========================
   Skills filters
========================= */
const skills = [
  { name: "Contracts / RFPs", group: "Business Ops" },
  { name: "Procurement Ops", group: "Business Ops" },
  { name: "Pricing Strategy", group: "Business Ops" },
  { name: "Margin Analysis", group: "Business Ops" },
  { name: "Stakeholder Management", group: "Business Ops" },

  { name: "Python", group: "Data & Engineering" },
  { name: "SQL", group: "Data & Engineering" },
  { name: "Automation", group: "Data & Engineering" },
  { name: "APIs / Integrations", group: "Data & Engineering" },

  { name: "Power BI", group: "Analytics" },
  { name: "Dashboard Design", group: "Analytics" },
  { name: "KPI Definitions", group: "Analytics" },
  { name: "Forecasting", group: "Analytics" },
  { name: "Experimentation", group: "Analytics" },
];

const groups = ["All", ...new Set(skills.map(s => s.group))];
const filterWrap = $("#skillFilters");
const chipWrap = $("#skillChips");
let activeGroup = "All";

function renderSkills() {
  filterWrap.innerHTML = "";
  groups.forEach(g => {
    const b = document.createElement("button");
    b.className = `btn ${g === activeGroup ? "primary" : "ghost"} magnetic`;
    b.type = "button";
    b.textContent = g;
    b.addEventListener("click", () => {
      activeGroup = g;
      renderSkills();
      // reapply magnetic to newly created buttons
      makeMagnetic(b);
    });
    filterWrap.appendChild(b);
    makeMagnetic(b);
  });

  chipWrap.innerHTML = "";
  skills
    .filter(s => activeGroup === "All" || s.group === activeGroup)
    .forEach(s => {
      const c = document.createElement("span");
      c.className = "chip";
      c.textContent = s.name;
      chipWrap.appendChild(c);
    });
}
renderSkills();

/* =========================
   Contact form
   - If Formspree endpoint is not set, show a helpful message.
   - Also provide mailto fallback button.
========================= */
const form = $("#contactForm");
const statusEl = $("#formStatus");
const mailtoBtn = $("#mailtoBtn");

function formHasEndpoint() {
  const action = form.getAttribute("action") || "";
  return action.includes("formspree.io/f/") && !action.endsWith("REPLACE_ME");
}

if (!formHasEndpoint()) {
  statusEl.textContent = "Formspree endpoint not set yet — submissions won’t send. Click “Email Instead” for now.";
}

mailtoBtn?.addEventListener("click", () => {
  const name = form.name.value?.trim() || "";
  const email = form.email.value?.trim() || "";
  const subject = form.subject.value?.trim() || "Message from website";
  const message = form.message.value?.trim() || "";

  const body =
`Name: ${name}
Email: ${email}

${message}`;

  const mailto = `mailto:param.parikh745@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  window.location.href = mailto;
});

/* Optional: show success message if Formspree is set */
form?.addEventListener("submit", async (e) => {
  if (!formHasEndpoint()) {
    // prevent confusing submit
    e.preventDefault();
    statusEl.textContent = "Set your Formspree endpoint first (or use Email Instead).";
    return;
  }

  // Let the browser submit normally if you prefer.
  // We intercept for nicer UX:
  e.preventDefault();
  statusEl.textContent = "Sending…";

  try {
    const res = await fetch(form.action, {
      method: "POST",
      headers: { "Accept": "application/json" },
      body: new FormData(form)
    });

    if (res.ok) {
      form.reset();
      statusEl.textContent = "Sent! I’ll reply soon.";
    } else {
      statusEl.textContent = "Something went wrong. Please use Email Instead.";
    }
  } catch {
    statusEl.textContent = "Network error. Please use Email Instead.";
  }
});

/* =========================
   Scroll to top
========================= */
$("#scrollTopBtn")?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

/* =========================
   Background: Deal-flow animation (canvas)
   - Nodes represent domains: Contracts, Procurement, Pricing, Analytics
   - Particles move between them like a workflow / pipeline
========================= */
const canvas = $("#bg");
const ctx = canvas.getContext("2d");

let W = 0, H = 0, dpr = 1;
function resizeCanvas() {
  dpr = Math.max(1, window.devicePixelRatio || 1);
  W = window.innerWidth;
  H = window.innerHeight;
  canvas.width = Math.floor(W * dpr);
  canvas.height = Math.floor(H * dpr);
  canvas.style.width = `${W}px`;
  canvas.style.height = `${H}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
window.addEventListener("resize", resizeCanvas);
resizeCanvas();

const nodes = [
  { label: "Contracts",   x: 0.20, y: 0.30 },
  { label: "Procurement", x: 0.38, y: 0.52 },
  { label: "Pricing",     x: 0.58, y: 0.34 },
  { label: "Analytics",   x: 0.75, y: 0.58 },
  { label: "Decision",    x: 0.86, y: 0.36 },
].map(n => ({ ...n, px: 0, py: 0 }));

function layoutNodes() {
  nodes.forEach(n => {
    n.px = n.x * W;
    n.py = n.y * H;
  });
}
layoutNodes();
window.addEventListener("resize", layoutNodes);

function themeColors() {
  const theme = root.getAttribute("data-theme");
  if (theme === "light") {
    return {
      bg: "rgba(247,248,255,1)",
      line: "rgba(11,16,32,0.12)",
      dot: "rgba(11,16,32,0.28)",
      glow: "rgba(122,167,255,0.20)",
      particle: "rgba(11,16,32,0.35)",
      label: "rgba(11,16,32,0.40)"
    };
  }
  return {
    bg: "rgba(11,16,32,0)",
    line: "rgba(238,242,255,0.10)",
    dot: "rgba(238,242,255,0.20)",
    glow: "rgba(122,167,255,0.22)",
    particle: "rgba(238,242,255,0.35)",
    label: "rgba(238,242,255,0.30)"
  };
}

let particles = [];
function spawnParticle() {
  const startIndex = Math.floor(Math.random() * (nodes.length - 1));
  const endIndex = Math.min(nodes.length - 1, startIndex + 1 + Math.floor(Math.random() * 2));
  const a = nodes[startIndex];
  const b = nodes[endIndex];

  particles.push({
    ax: a.px, ay: a.py,
    bx: b.px, by: b.py,
    t: 0,
    speed: 0.004 + Math.random() * 0.006,
    size: 1.2 + Math.random() * 1.8
  });
}

for (let i = 0; i < 80; i++) spawnParticle();

function draw() {
  const c = themeColors();
  ctx.clearRect(0, 0, W, H);

  // soft vignette overlay (lightweight)
  ctx.globalAlpha = 1;
  const vignette = ctx.createRadialGradient(W * 0.35, H * 0.25, 0, W * 0.5, H * 0.5, Math.max(W, H));
  vignette.addColorStop(0, root.getAttribute("data-theme") === "light" ? "rgba(122,167,255,0.10)" : "rgba(122,167,255,0.12)");
  vignette.addColorStop(0.5, root.getAttribute("data-theme") === "light" ? "rgba(167,139,250,0.06)" : "rgba(167,139,250,0.08)");
  vignette.addColorStop(1, root.getAttribute("data-theme") === "light" ? "rgba(0,0,0,0)" : "rgba(0,0,0,0)");
  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, W, H);

  // lines between nodes
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i < nodes.length - 1; i++) {
    ctx.moveTo(nodes[i].px, nodes[i].py);
    ctx.lineTo(nodes[i + 1].px, nodes[i + 1].py);
  }
  ctx.stroke();

  // nodes
  nodes.forEach((n, i) => {
    // glow
    ctx.fillStyle = c.glow;
    ctx.beginPath();
    ctx.arc(n.px, n.py, 18, 0, Math.PI * 2);
    ctx.fill();

    // dot
    ctx.fillStyle = c.dot;
    ctx.beginPath();
    ctx.arc(n.px, n.py, 3.2, 0, Math.PI * 2);
    ctx.fill();

    // label
    ctx.fillStyle = c.label;
    ctx.font = "12px system-ui, -apple-system, Segoe UI, Roboto, Arial";
    ctx.fillText(n.label, n.px + 10, n.py - 10);
  });

  // particles flowing
  particles.forEach(p => {
    p.t += p.speed;
    if (p.t >= 1) {
      p.t = 0;
      // pick next leg
      const idx = Math.floor(Math.random() * (nodes.length - 1));
      const a = nodes[idx];
      const b = nodes[Math.min(nodes.length - 1, idx + 1 + (Math.random() < 0.5 ? 0 : 1))];
      p.ax = a.px; p.ay = a.py;
      p.bx = b.px; p.by = b.py;
      p.speed = 0.004 + Math.random() * 0.006;
      p.size = 1.2 + Math.random() * 1.8;
    }

    // smooth interpolation
    const t = p.t;
    const x = p.ax + (p.bx - p.ax) * t;
    const y = p.ay + (p.by - p.ay) * t;

    ctx.fillStyle = c.particle;
    ctx.beginPath();
    ctx.arc(x, y, p.size, 0, Math.PI * 2);
    ctx.fill();
  });

  // keep particle count stable
  if (particles.length < 90) spawnParticle();
  requestAnimationFrame(draw);
}
draw();
