// PriceChecked — app wiring: hash routes (#/ and #/deal/<id>), live search,
// category/store/discount filters, sorting, and restrained content-safe GSAP motion.
// Zero network requests: every deal lives in ./data.js and GSAP is vendored locally.

import { DEALS } from "./data.js";
import { homeShellHtml, resultsHtml, detailHtml, notFoundHtml, discountPct } from "./views.js";

const root = document.getElementById("app");
const gsap = window.gsap;

const state = {
  query: "",
  category: "All",
  store: "All stores",
  minOff: 0,
  sort: "off",
};

const allStores = [...new Set(DEALS.map((d) => d.store))].sort();
const allCategories = [...new Set(DEALS.map((d) => d.category))].sort();

const categoryCounts = DEALS.reduce((acc, d) => {
  acc[d.category] = (acc[d.category] || 0) + 1;
  return acc;
}, {});

const verdictCounts = DEALS.reduce(
  (acc, d) => {
    if (d.verdict === "good" || d.verdict === "ok" || d.verdict === "weak") {
      acc[d.verdict] += 1;
    }
    return acc;
  },
  { good: 0, ok: 0, weak: 0 }
);

function isFiltered() {
  return (
    state.query.trim() !== "" ||
    state.category !== "All" ||
    state.store !== "All stores" ||
    state.minOff > 0
  );
}

function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  const list = DEALS.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (discountPct(d) < state.minOff) return false;
    if (q && !(d.product + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });

  const comparators = {
    off: (a, b) => discountPct(b) - discountPct(a),
    save: (a, b) => (b.was - b.now || 0) - (a.was - a.now || 0),
    low: (a, b) => a.now - b.now,
    high: (a, b) => b.now - a.now,
  };
  return list.sort(comparators[state.sort]);
}

// Restrained GSAP motion using matchMedia for prefers-reduced-motion.
// All elements remain at opacity: 1 at all times so static screenshots are always content-safe.
let motionCtx = null;

function runMotion(fn) {
  if (!gsap) return;
  if (motionCtx) {
    motionCtx.revert();
    motionCtx = null;
  }
  const mm = gsap.matchMedia();
  motionCtx = mm;
  mm.add("(prefers-reduced-motion: no-preference)", () => {
    fn();
  });
}

function animateHomeEnter() {
  runMotion(() => {
    const cards = Array.from(root.querySelectorAll(".grid .card")).slice(0, 9);
    const tl = gsap.timeline({ defaults: { ease: "power2.out", clearProps: "transform" } });
    tl.from(".finder-intro, .controls", { y: 6, duration: 0.3, stagger: 0.05 });
    if (cards.length) {
      tl.from(
        cards,
        {
          y: 10,
          duration: 0.36,
          stagger: { each: 0.025, from: "start" },
        },
        "<0.06"
      );
    }
  });
}

function animateFilterSettle() {
  runMotion(() => {
    const cards = Array.from(root.querySelectorAll("#results-area .card")).slice(0, 9);
    if (!cards.length) return;
    gsap.killTweensOf(cards);
    gsap.from(cards, {
      y: 7,
      duration: 0.24,
      stagger: { each: 0.02, from: "start" },
      ease: "power2.out",
      clearProps: "transform",
    });
  });
}

function animateDetailEnter() {
  runMotion(() => {
    const panels = root.querySelectorAll(".detail-sheet, .detail-aside-card");
    const bar = root.querySelector(".price-bar-paid");
    const tl = gsap.timeline({ defaults: { ease: "power2.out", clearProps: "transform" } });
    if (panels.length) {
      tl.from(panels, { y: 8, duration: 0.34, stagger: 0.06 });
    }
    if (bar) {
      tl.from(bar, { scaleX: 0.9, transformOrigin: "left center", duration: 0.38 }, "<0.05");
    }
  });
}

function syncControls() {
  const qEl = document.getElementById("q");
  const qClear = document.getElementById("q-clear");
  const storeEl = document.getElementById("store");
  const minoffEl = document.getElementById("minoff");
  const sortEl = document.getElementById("sort");
  if (qEl && qEl.value !== state.query) qEl.value = state.query;
  if (qClear) qClear.hidden = state.query === "";
  if (storeEl) storeEl.value = state.store;
  if (minoffEl) minoffEl.value = String(state.minOff);
  if (sortEl) sortEl.value = state.sort;
  root.querySelectorAll(".chip").forEach((chip) => {
    chip.setAttribute("aria-pressed", String(chip.dataset.cat === state.category));
  });
}

function updateResults({ animate = false } = {}) {
  const area = document.getElementById("results-area");
  if (!area) return;
  area.innerHTML = resultsHtml(visibleDeals(), DEALS.length, isFiltered(), state.query);
  if (animate) animateFilterSettle();
}

function resetAllFilters() {
  state.query = "";
  state.category = "All";
  state.store = "All stores";
  state.minOff = 0;
  syncControls();
  updateResults({ animate: true });
}

function renderHome() {
  root.innerHTML = homeShellHtml(
    visibleDeals(),
    DEALS.length,
    state,
    allStores,
    allCategories,
    categoryCounts,
    verdictCounts,
    isFiltered()
  );

  const q = document.getElementById("q");
  const qClear = document.getElementById("q-clear");

  q.addEventListener("input", () => {
    state.query = q.value;
    qClear.hidden = state.query === "";
    updateResults({ animate: false });
  });

  qClear.addEventListener("click", () => {
    state.query = "";
    q.value = "";
    qClear.hidden = true;
    updateResults({ animate: true });
    q.focus();
  });

  document.getElementById("store").addEventListener("change", (e) => {
    state.store = e.target.value;
    updateResults({ animate: true });
  });

  document.getElementById("minoff").addEventListener("change", (e) => {
    state.minOff = Number(e.target.value);
    updateResults({ animate: true });
  });

  document.getElementById("sort").addEventListener("change", (e) => {
    state.sort = e.target.value;
    updateResults({ animate: true });
  });

  root.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.category = chip.dataset.cat;
      root.querySelectorAll(".chip").forEach((c) => {
        c.setAttribute("aria-pressed", String(c === chip));
      });
      updateResults({ animate: true });
    });
  });

  animateHomeEnter();
}

root.addEventListener("click", (e) => {
  if (e.target.closest("#reset-filters, .js-reset-filters")) {
    resetAllFilters();
  }
});

document.querySelector(".skip-link")?.addEventListener("click", (e) => {
  e.preventDefault();
  root.focus();
  root.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("jump-methodology")?.addEventListener("click", () => {
  document.getElementById("methodology")?.scrollIntoView({ behavior: "smooth" });
});

document.getElementById("jump-top")?.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function render() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/(.+)$/);
  if (m) {
    const deal = DEALS.find((d) => d.id === decodeURIComponent(m[1]));
    root.innerHTML = deal ? detailHtml(deal, DEALS) : notFoundHtml();
    window.scrollTo(0, 0);
    if (deal) animateDetailEnter();
  } else {
    renderHome();
    if (hash === "#/" || hash === "") window.scrollTo(0, 0);
  }
}

window.addEventListener("hashchange", render);
render();
