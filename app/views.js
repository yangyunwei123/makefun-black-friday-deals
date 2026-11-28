// PriceChecked views: render the finder home page and one deal's detail page.
// Pure string builders — main.js puts the result into the page and wires events.

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.now) return 0;
  return Math.round((1 - deal.now / deal.was) * 100);
}

// Store badge CSS class helper
function storeClass(store) {
  const s = store.toLowerCase();
  if (s.includes("walmart")) return "store-walmart";
  if (s.includes("best buy")) return "store-bestbuy";
  if (s.includes("target")) return "store-target";
  return "store-default";
}

// Verdict config
const VERDICT_CONFIG = {
  good: { label: "Really a deal", emoji: "✓" },
  ok:   { label: "Decent, not rare", emoji: "~" },
  weak: { label: "Weak sauce", emoji: "!" },
};

export function verdictHtml(deal) {
  const v = VERDICT_CONFIG[deal.verdict] ? deal.verdict : "ok";
  const cfg = VERDICT_CONFIG[v];
  return `<div class="verdict ${v}">
    <div class="verdict-label"><span class="verdict-dot"></span>${cfg.label}</div>
    ${deal.evidence}
  </div>`;
}

// SVG icons (inline, no external resources)
const ICON_ARROW = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON_BACK  = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M13 8H3M7 12l-4-4 4-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON_SEARCH = `<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5" stroke="currentColor" stroke-width="1.8"/><path d="M13 13l3.5 3.5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
const ICON_TAG   = `<svg width="11" height="11" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 2h6l6 6-6 6-6-6V2z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><circle cx="6" cy="6" r="1" fill="currentColor"/></svg>`;

export function cardHtml(deal) {
  const pct = discountPct(deal);
  const saving = deal.was ? (deal.was - deal.now) : 0;
  return `<article class="card">
    <div class="card-header">
      <span class="store ${storeClass(deal.store)}">${deal.store}</span>
      ${pct > 0 ? `<span class="discount-badge">${pct}% off</span>` : ""}
    </div>
    <h3><a href="#/deal/${deal.id}">${deal.product}</a></h3>
    <div class="price-row">
      <span class="now">${money(deal.now)}</span>
      ${deal.was ? `<span class="was">${money(deal.was)}</span><span class="saving-pill">Save ${money(saving)}</span>` : ""}
    </div>
    ${verdictHtml(deal)}
    <div class="meta">
      <span class="meta-cat">${ICON_TAG}&thinsp;${deal.category}</span>
      &nbsp;·&nbsp;Checked ${deal.checked}<br>
      Source: ${deal.source}
    </div>
    <a class="go" href="${deal.url}" target="_blank" rel="noopener">
      See it at ${deal.store} ${ICON_ARROW}
    </a>
  </article>`;
}

export function homeHtml(deals, state, stores, categories) {
  const chips = ["All", ...categories]
    .map((c) => `<button class="chip" data-cat="${c}" aria-pressed="${state.category === c}">${c}</button>`)
    .join("");
  const storeOpts = ["All stores", ...stores]
    .map((s) => `<option ${state.store === s ? "selected" : ""}>${s}</option>`)
    .join("");
  const cards = deals.map(cardHtml).join("");

  return `
  <section class="controls" aria-label="Find a deal">
    <div class="row">
      <label class="search-box">
        ${ICON_SEARCH}
        <input id="q" type="search" placeholder='Search — try "AirPods", "OLED", "Lego"…' value="${state.query.replace(/"/g, "&quot;")}">
      </label>
      <select id="store" aria-label="Filter by store">${storeOpts}</select>
      <select id="minoff" aria-label="Filter by discount">
        <option value="0"  ${state.minOff === 0  ? "selected" : ""}>Any discount</option>
        <option value="25" ${state.minOff === 25 ? "selected" : ""}>25% off or more</option>
        <option value="40" ${state.minOff === 40 ? "selected" : ""}>40% off or more</option>
        <option value="55" ${state.minOff === 55 ? "selected" : ""}>55% off or more</option>
      </select>
      <select id="sort" aria-label="Sort deals">
        <option value="off"  ${state.sort === "off"  ? "selected" : ""}>Biggest % off</option>
        <option value="save" ${state.sort === "save" ? "selected" : ""}>Biggest $ saving</option>
        <option value="low"  ${state.sort === "low"  ? "selected" : ""}>Lowest price</option>
        <option value="high" ${state.sort === "high" ? "selected" : ""}>Highest price</option>
      </select>
    </div>
    <div class="chip-row">${chips}</div>
  </section>
  <p class="result-line">
    <strong>${deals.length}</strong> hand-checked deal${deals.length === 1 ? "" : "s"} shown
    <span class="result-dot">·</span>
    Black Friday weekend, Nov 27–30 2026
    <span class="result-dot">·</span>
    prices read at the store, in USD
  </p>
  ${deals.length
    ? `<section class="grid">${cards}</section>`
    : `<div class="empty">No checked deal matches that mix. Loosen a filter — every deal here is real, so the list is short on purpose.</div>`}`;
}

export function detailHtml(deal) {
  const pct = discountPct(deal);
  const saving = deal.was ? deal.was - deal.now : 0;
  return `<div class="detail-wrapper">
  <a class="back" href="#/">${ICON_BACK} All deals</a>
  <article class="detail">
    <div class="detail-top">
      <span class="store ${storeClass(deal.store)}" style="font-size:12px">${deal.store}</span>
      ${pct > 0 ? `<div class="detail-discount"><strong>${pct}%</strong><small>off</small></div>` : ""}
    </div>
    <h2>${deal.product}</h2>
    <div class="price-row">
      <span class="now">${money(deal.now)}</span>
      ${deal.was ? `<span class="was">${money(deal.was)}</span><span class="saving-pill">Save ${money(saving)}</span>` : ""}
    </div>
    ${verdictHtml(deal)}
    <dl class="detail-facts">
      <dt>Store</dt><dd>${deal.store}</dd>
      <dt>Category</dt><dd>${deal.category}</dd>
      <dt>Sale price</dt><dd>${money(deal.now)} USD</dd>
      ${deal.was ? `<dt>Usual price</dt><dd>${money(deal.was)} USD (the was/list price shown at the store)</dd>` : ""}
      <dt>Price checked</dt><dd>${deal.checked}</dd>
      <dt>Where read</dt><dd>${deal.source}</dd>
      ${deal.note ? `<dt>Good to know</dt><dd>${deal.note}</dd>` : ""}
    </dl>
    <a class="go" href="${deal.url}" target="_blank" rel="noopener">
      See it at ${deal.store} ${ICON_ARROW}
    </a>
  </article>
</div>`;
}
