/* ═══════════════════════════════════════════════
   CORPORACIÓN EL MOSHACO — Main Script
   ═══════════════════════════════════════════════ */

/* ─── DOM REFS ──────────────────────────────────── */
const body        = document.body;
const header      = document.querySelector("[data-header]");
const menuButton  = document.querySelector("[data-menu-button]");
const menu        = document.querySelector("[data-menu]");
const progressBar = document.getElementById("progress-bar");
const realPhotos  = document.querySelectorAll('img[src$=".png"]');

/* ─── MOBILE MENU ───────────────────────────────── */
function setMenu(open) {
  body.classList.toggle("menu-open", open);
  menuButton?.setAttribute("aria-expanded", String(open));
  menu?.setAttribute("aria-hidden", String(!open));
  if (menu) menu.inert = !open;
}

menuButton?.addEventListener("click", () => {
  setMenu(!body.classList.contains("menu-open"));
});

menu?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => setMenu(false));
});

function markMissingPhoto(image) {
  if (image.classList.contains("is-missing-photo")) return;

  image.classList.add("is-missing-photo");
  const holder = image.closest(".product-media, .stage-card, .logo-medallion, .brand-logo");
  if (!holder) return;

  holder.classList.add("is-missing-photo");

  if (!holder.querySelector(".missing-photo")) {
    const message = document.createElement("span");
    message.className = "missing-photo";
    message.textContent = `Falta foto real: ${image.alt || "producto"}`;
    holder.appendChild(message);
  }
}

realPhotos.forEach((image) => {
  image.addEventListener("error", () => markMissingPhoto(image));
  if (image.complete && image.naturalWidth === 0) {
    markMissingPhoto(image);
  }
});

/* ─── HEADER SCROLL STATE ───────────────────────── */
const sentinel = document.createElement("span");
sentinel.setAttribute("aria-hidden", "true");
sentinel.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none;";
document.body.prepend(sentinel);

new IntersectionObserver(
  ([entry]) => header?.classList.toggle("is-scrolled", !entry.isIntersecting),
  { threshold: 0 }
).observe(sentinel);

/* ─── SCROLL PROGRESS BAR ───────────────────────── */
function updateProgressBar() {
  if (!progressBar) return;
  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const pct = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
  progressBar.style.width = pct + "%";
}

/* ─── PARALLAX HERO CIRCLES ─────────────────────── */
const heroCircles = document.querySelectorAll(".hero-deco-circle");

function updateParallax() {
  if (window.matchMedia("(max-width: 760px)").matches) return;
  const scrollY = window.scrollY;
  heroCircles.forEach((circle, i) => {
    const speed = 0.08 + i * 0.05;
    circle.style.transform = `translateY(${scrollY * speed}px)`;
  });
}

/* ─── UNIFIED SCROLL HANDLER ────────────────────── */
let rafId = null;

function onScroll() {
  if (rafId) return;
  rafId = requestAnimationFrame(() => {
    updateProgressBar();
    updateParallax();
    rafId = null;
  });
}

window.addEventListener("scroll", onScroll, { passive: true });
updateProgressBar();

/* ─── REVEAL ON SCROLL ──────────────────────────── */
const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.14, rootMargin: "0px 0px -6% 0px" }
);

document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* ─── COUNTER ANIMATIONS ────────────────────────── */
function animateCounter(el) {
  const target   = Number(el.dataset.count ?? 0);
  const duration = 1200;
  const start    = performance.now();

  (function tick(now) {
    const progress = Math.min((now - start) / duration, 1);
    const eased    = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(target * eased).toString();
    if (progress < 1) requestAnimationFrame(tick);
  })(start);
}

new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        animateCounter(entry.target);
        entry.target.closest(".stat-board")
          ?.querySelectorAll(".stat-item")
          .forEach((item, i) => {
            setTimeout(() => item.classList.add("is-visible"), i * 80);
          });
      }
    });
  },
  { threshold: 0.6 }
).observe(document.querySelector("[data-count]") ?? document.body);

/* ─── 3-D TILT CARDS ────────────────────────────── */
document.querySelectorAll(".tilt-card").forEach((card) => {
  card.addEventListener("pointermove", (e) => {
    if (window.matchMedia("(max-width: 760px)").matches) return;
    const rect = card.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width  - 0.5;
    const y = (e.clientY - rect.top)  / rect.height - 0.5;
    card.style.transform = `perspective(1100px) rotateX(${y * -4}deg) rotateY(${x * 5}deg) translateY(-3px)`;
  });

  card.addEventListener("pointerleave", () => {
    card.style.transform = "";
  });
});

/* ─── TICKER PAUSE ON HOVER (already CSS) ───────── */
/* Handled by CSS .ticker-track:hover */

/* ─── SMOOTH ANCHOR SCROLL ──────────────────────── */
document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
  anchor.addEventListener("click", (e) => {
    const target = document.querySelector(anchor.getAttribute("href"));
    if (!target) return;
    e.preventDefault();
    const top = target.getBoundingClientRect().top + window.scrollY - 90;
    window.scrollTo({ top, behavior: "smooth" });
  });
});
