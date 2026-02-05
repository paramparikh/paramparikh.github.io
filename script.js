// Scroll progress bar
const progress = document.querySelector(".progress");
window.addEventListener("scroll", () => {
  const h = document.documentElement;
  const scrolled = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  progress.style.width = `${scrolled}%`;
});

// Reveal-on-scroll
const revealTargets = document.querySelectorAll(".section, .hero");
revealTargets.forEach(el => el.classList.add("reveal"));

const io = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add("show");
  });
}, { threshold: 0.12 });

revealTargets.forEach(el => io.observe(el));

// --- Theme toggle ---
const root = document.documentElement;
const themeBtn = document.getElementById("themeBtn");
const savedTheme = localStorage.getItem("theme");
if (savedTheme === "light") root.classList.add("light");

themeBtn.addEventListener("click", () => {
  root.classList.toggle("light");
  localStorage.setItem("theme", root.classList.contains("light") ? "light" : "dark");
  themeBtn.textContent = root.classList.contains("light") ? "🌞" : "🌙";
});
themeBtn.textContent = root.classList.contains("light") ? "🌞" : "🌙";

// --- Footer year ---
document.getElementById("year").textContent = new Date().getFullYear();

// --- KPI counter animation ---
function animateCount(el, target, suffix="") {
  let start = 0;
  const duration = 900;
  const startTime = performance.now();

  function tick(now) {
    const t = Math.min(1, (now - startTime) / duration);
    const value = Math.round(start + (target - start) * t);
    el.textContent = `${value}${suffix}`;
    if (t < 1) requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

const kpiEls = document.querySelectorAll(".kpiNum");
const kpiObserver = new IntersectionObserver((entries) => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    const target = Number(el.dataset.count);
    const suffix = el.nextElementSibling.textContent.includes("$M") ? "" : "";
    animateCount(el, target, "");
    kpiObserver.unobserve(el);
  });
}, { threshold: 0.4 });

kpiEls.forEach(el => kpiObserver.observe(el));

// --- Skills + filters (edit these anytime) ---
const skills = [
  { name: "Python", group: "Data/ML" },
  { name: "Power BI", group: "Data/ML" },
  { name: "Forecasting", group: "Data/ML" },
  { name: "Financial Modeling", group: "Analytics" },
  { name: "Pricing & Margin Analysis", group: "Analytics" },
  { name: "Dashboards", group: "Analytics" },
  { name: "Automation", group: "Engineering" },
  { name: "JavaScript", group: "Engineering" },
  { name: "HTML/CSS", group: "Engineering" },
  { name: "Contract / RFP Work", group: "Business" },
  { name: "Cross-functional Leadership", group: "Business" },
];

const groups = ["All", ...new Set(skills.map(s => s.group))];
const filterWrap = document.getElementById("skillFilters");
const chipWrap = document.getElementById("skillChips");

let active = "All";
function renderSkills() {
  filterWrap.innerHTML = "";
  groups.forEach(g => {
    const b = document.createElement("button");
    b.className = `btn small ${active === g ? "" : "ghost"}`;
    b.textContent = g;
    b.onclick = () => { active = g; renderSkills(); };
    filterWrap.appendChild(b);
  });

  chipWrap.innerHTML = "";
  skills
    .filter(s => active === "All" || s.group === active)
    .forEach(s => {
      const c = document.createElement("span");
      c.className = "chip";
      c.textContent = s.name;
      chipWrap.appendChild(c);
    });
}
renderSkills();

// --- Projects (we’ll refine these into real portfolio case studies) ---
const projects = [
  {
    title: "Supply Chain Forecasting (Camber Pharmaceuticals)",
    summary: "Forecasting + inventory frameworks (ROP / safety stock / MOQ).",
    bullets: [
      "Built forecasting & inventory models to improve planning accuracy.",
      "Delivered reorder point, safety stock, and order quantity frameworks."
    ]
  },
  {
    title: "Financial / Valuation Analysis (Walmart & Target)",
    summary: "Modeled statements and performed valuation + recommendation report.",
    bullets: [
      "Built multi-year projections and valuation analyses (DCF/comps).",
      "Produced written investment recommendation report."
    ]
  },
  {
    title: "Pricing & Dashboard Automation (AllShifts)",
    summary: "Deal modeling + dashboards + workflow automation.",
    bullets: [
      "Built pricing models and reporting dashboards for leadership decisions.",
      "Automated workflows to reduce manual effort and improve throughput."
    ]
  },
];

const cards = document.getElementById("projectCards");
projects.forEach(p => {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <h3>${p.title}</h3>
    <p>${p.summary}</p>
    <div class="more">
      <ul>${p.bullets.map(b => `<li>${b}</li>`).join("")}</ul>
    </div>
  `;
  card.addEventListener("click", () => card.classList.toggle("open"));
  cards.appendChild(card);
});

// Interactive globe (Globe.gl)
const globeEl = document.getElementById("globe");
if (globeEl && window.Globe) {
  const g = Globe()(globeEl)
    .backgroundColor("rgba(0,0,0,0)")
    .globeImageUrl("https://unpkg.com/three-globe/example/img/earth-dark.jpg")
    .bumpImageUrl("https://unpkg.com/three-globe/example/img/earth-topology.png")
    .atmosphereColor("rgba(160,200,255,0.9)")
    .atmosphereAltitude(0.18)
    .showGraticules(true);

  // Start view
  g.pointOfView({ lat: 20, lng: -10, altitude: 2.4 });

  // Subtle auto-rotate
  const controls = g.controls();
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.8;
  controls.enableZoom = false;

  // Resize handling
  function resize() {
    const size = globeEl.getBoundingClientRect();
    g.width([size.width]).height([size.height]);
  }
  window.addEventListener("resize", resize);
  resize();
}
