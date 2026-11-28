// PriceChecked — app wiring: hash routes (#/ and #/deal/<id>), live search,
// and the category / store / discount filters plus sorting over the local data.
// No network calls: every deal lives in data.js beside this file.

import { DEALS } from "./data.js";
import { homeHtml, detailHtml, discountPct } from "./views.js";

const root = document.getElementById("app");

const state = { query: "", category: "All", store: "All stores", minOff: 0, sort: "off" };

const allStores = [...new Set(DEALS.map((d) => d.store))].sort();
const allCategories = [...new Set(DEALS.map((d) => d.category))].sort();

function visibleDeals() {
  const q = state.query.trim().toLowerCase();
  let list = DEALS.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All stores" && d.store !== state.store) return false;
    if (discountPct(d) < state.minOff) return false;
    if (q && !(d.product + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    off: (a, b) => discountPct(b) - discountPct(a),
    save: (a, b) => (b.was - b.now || 0) - (a.was - a.now || 0),
    low: (a, b) => a.now - b.now,
    high: (a, b) => b.now - a.now,
  }[state.sort];
  return list.sort(by);
}

function renderHome() {
  root.innerHTML = homeHtml(visibleDeals(), state, allStores, allCategories);
  const q = document.getElementById("q");
  q.addEventListener("input", () => {
    state.query = q.value;
    const pos = q.selectionStart;
    renderHome();
    const again = document.getElementById("q");
    again.focus();
    again.setSelectionRange(pos, pos);
  });
  document.getElementById("store").addEventListener("change", (e) => { state.store = e.target.value; renderHome(); });
  document.getElementById("minoff").addEventListener("change", (e) => { state.minOff = Number(e.target.value); renderHome(); });
  document.getElementById("sort").addEventListener("change", (e) => { state.sort = e.target.value; renderHome(); });
  root.querySelectorAll(".chip").forEach((chip) =>
    chip.addEventListener("click", () => { state.category = chip.dataset.cat; renderHome(); })
  );
}

function render() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/(.+)$/);
  if (m) {
    const deal = DEALS.find((d) => d.id === m[1]);
    root.innerHTML = deal ? detailHtml(deal) : `<div class="empty">That deal is gone from the list. <a href="#/">Back to all deals</a></div>`;
    window.scrollTo(0, 0);
  } else {
    renderHome();
  }
}

window.addEventListener("hashchange", render);
render();
