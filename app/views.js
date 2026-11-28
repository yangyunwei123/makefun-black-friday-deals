// PriceChecked views: pure HTML template builders for the deal finder and detail ledger.
// main.js mounts these into #app and wires events + GSAP motion.

const ESC_MAP = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export function esc(str) {
  return String(str).replace(/[&<>"']/g, (ch) => ESC_MAP[ch]);
}

export function money(n) {
  const fixed = Number(n).toFixed(2);
  const [whole, cents] = fixed.split(".");
  const formattedWhole = Number(whole).toLocaleString("en-US");
  return "$" + formattedWhole + (cents === "00" ? "" : "." + cents);
}

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.now) return 0;
  return Math.round((1 - deal.now / deal.was) * 100);
}

function storeClass(store) {
  const s = store.toLowerCase();
  if (s.includes("walmart")) return "store-walmart";
  if (s.includes("best buy")) return "store-bestbuy";
  if (s.includes("target")) return "store-target";
  return "store-default";
}

function hostOf(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "store website";
  }
}

// Inline SVG icons (consistent 1.6-1.8px stroke, zero external requests)
const ICON_SEARCH = `<svg width="16" height="16" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.75" cy="8.75" r="5.5" stroke="currentColor" stroke-width="1.7"/><path d="M13 13L16.75 16.75" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
const ICON_CLOSE = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4.5 4.5L11.5 11.5M11.5 4.5L4.5 11.5" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`;
const ICON_OUTBOUND = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 11L11 5M11 5H6.2M11 5V9.8" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON_BACK = `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M12.5 8H3.5M7 4.5L3.5 8L7 11.5" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON_CLOCK = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.8V8L10.2 9.4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const ICON_DOC = `<svg width="13" height="13" viewBox="0 0 16 16" fill="none" aria-hidden="true"><rect x="3" y="2.2" width="10" height="11.6" rx="1.6" stroke="currentColor" stroke-width="1.5"/><path d="M5.5 6H10.5M5.5 8.8H10.5M5.5 11.4H8.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
const ICON_INFO = `<svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.5"/><path d="M8 7.2V11M8 5.2H8.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;

const VERDICT_CONFIG = {
  good: {
    label: "Really a deal",
    icon: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.6"/><path d="M5.3 8.2L7.1 10L10.8 6.2" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  },
  ok: {
    label: "Decent, not rare",
    icon: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><circle cx="8" cy="8" r="6.2" stroke="currentColor" stroke-width="1.6"/><path d="M5.4 8H10.6" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>`,
  },
  weak: {
    label: "Weak sauce",
    icon: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.4L14.2 13H1.8L8 2.4Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 6.4V9.4M8 11.4H8.01" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`,
  },
};

export function verdictHtml(deal, extraClass = "") {
  const v = VERDICT_CONFIG[deal.verdict] ? deal.verdict : "ok";
  const cfg = VERDICT_CONFIG[v];
  const cls = extraClass ? `verdict ${v} ${extraClass}` : `verdict ${v}`;
  return `<div class="${cls}">
    <div class="verdict-head">${cfg.icon}<span>${cfg.label}</span></div>
    <p class="verdict-body">${esc(deal.evidence)}</p>
  </div>`;
}

function storeBadgeHtml(store) {
  return `<span class="store ${storeClass(store)}"><span class="store-dot" aria-hidden="true"></span>${esc(store)}</span>`;
}

export function cardHtml(deal) {
  const pct = discountPct(deal);
  const saving = deal.was && deal.was > deal.now ? deal.was - deal.now : 0;

  return `<article class="card">
    <div class="card-top">
      <div class="card-badges-left">
        ${storeBadgeHtml(deal.store)}
        <span class="cat-tag">${esc(deal.category)}</span>
      </div>
      ${pct > 0 ? `<span class="discount-badge">${pct}% off</span>` : ""}
    </div>

    <h3 class="card-title"><a href="#/deal/${esc(deal.id)}">${esc(deal.product)}</a></h3>

    <div class="price-row">
      <span class="now">${money(deal.now)}</span>
      ${deal.was ? `<span class="was" aria-label="Usual price ${money(deal.was)}">${money(deal.was)}</span>` : ""}
      ${saving > 0 ? `<span class="saving-pill">Save ${money(saving)}</span>` : ""}
    </div>

    ${verdictHtml(deal)}

    <div class="meta">
      <div class="meta-item">${ICON_CLOCK}<span>Checked ${esc(deal.checked)}</span></div>
      <div class="meta-item">${ICON_DOC}<span>${esc(deal.source)}</span></div>
    </div>

    <div class="card-actions">
      <a class="card-details" href="#/deal/${esc(deal.id)}">Details</a>
      <a class="go" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">
        See it at ${esc(deal.store)} ${ICON_OUTBOUND}
      </a>
    </div>
  </article>`;
}

export function resultsHtml(deals, totalCount, isFiltered, query) {
  const countNoun = deals.length === 1 ? "deal" : "deals";
  const cards = deals.map(cardHtml).join("");

  const emptyBlock = `<section class="empty" aria-label="No matching deals">
    <h2>No checked deal matches that filter mix</h2>
    <p>${
      query.trim()
        ? `Nothing matched “${esc(query.trim())}” with the active filters. Every listing here was read by hand from a real product page, so the catalog stays intentionally focused.`
        : `No checked deal matched those filter thresholds. Every listing here was read by hand from a real product page, so the catalog stays intentionally focused.`
    }</p>
    <div class="empty-actions">
      <button type="button" class="empty-btn js-reset-filters">Show all ${totalCount} checked deals</button>
    </div>
  </section>`;

  return `
    <div class="result-bar">
      <p class="result-line" role="status" aria-live="polite">
        Showing <strong>${deals.length}</strong> of <strong>${totalCount}</strong> hand-checked ${countNoun}<span class="result-dates"><span class="result-sep" aria-hidden="true">·</span>Nov 27–30, 2026</span><span class="result-sep" aria-hidden="true">·</span>USD
      </p>
      <button type="button" id="reset-filters" class="reset-btn" ${isFiltered ? "" : "hidden"}>
        ${ICON_CLOSE} Clear filters
      </button>
    </div>
    ${deals.length ? `<section class="grid" aria-label="Checked Black Friday deals">${cards}</section>` : emptyBlock}
  `;
}

export function homeShellHtml(deals, totalCount, state, stores, categories, categoryCounts, verdictCounts, isFiltered) {
  const chips = ["All", ...categories]
    .map((c) => {
      const count = c === "All" ? totalCount : (categoryCounts[c] || 0);
      return `<button type="button" class="chip" data-cat="${esc(c)}" aria-pressed="${state.category === c}">
        <span>${esc(c)}</span>
        <span class="chip-count">${count}</span>
      </button>`;
    })
    .join("");

  const storeOpts = ["All stores", ...stores]
    .map((s) => `<option value="${esc(s)}" ${state.store === s ? "selected" : ""}>${esc(s)}</option>`)
    .join("");

  return `
    <section class="finder-intro" aria-label="Deal verification summary">
      <div class="intro-copy">
        <h1 class="page-title">Hand-checked Black Friday deals, rated honestly.</h1>
        <p class="page-lead">Every price opened at Walmart, Best Buy, or Target on Nov 28, 2026 — compared against the store's usual tag and cross-checked across stores.</p>
      </div>
      <div class="verdict-ledger" aria-label="Verdict breakdown across all ${totalCount} checked deals">
        <span class="ledger-pill good"><span class="ledger-dot" aria-hidden="true"></span>${verdictCounts.good} Really a deal</span>
        <span class="ledger-pill ok"><span class="ledger-dot" aria-hidden="true"></span>${verdictCounts.ok} Decent, not rare</span>
        <span class="ledger-pill weak"><span class="ledger-dot" aria-hidden="true"></span>${verdictCounts.weak} Weak sauce</span>
      </div>
    </section>

    <section class="controls" aria-label="Search, filter, and sort deals">
      <div class="controls-top">
        <div class="search-box">
          <span class="search-icon">${ICON_SEARCH}</span>
          <input id="q" type="search" aria-label="Search deals by product, store, or category"
            placeholder="Search AirPods, OLED, LEGO…"
            value="${esc(state.query)}" autocomplete="off">
          <button type="button" id="q-clear" class="search-clear" aria-label="Clear search" ${state.query ? "" : "hidden"}>
            ${ICON_CLOSE}
          </button>
        </div>

        <label class="select-field" for="store">
          <span class="select-label">Store</span>
          <select id="store" aria-label="Filter by store">${storeOpts}</select>
        </label>

        <label class="select-field" for="minoff">
          <span class="select-label">Min off</span>
          <select id="minoff" aria-label="Filter by minimum discount">
            <option value="0"  ${state.minOff === 0  ? "selected" : ""}>Any discount</option>
            <option value="25" ${state.minOff === 25 ? "selected" : ""}>25% or more</option>
            <option value="40" ${state.minOff === 40 ? "selected" : ""}>40% or more</option>
            <option value="55" ${state.minOff === 55 ? "selected" : ""}>55% or more</option>
          </select>
        </label>

        <label class="select-field select-field--sort" for="sort">
          <span class="select-label">Sort</span>
          <select id="sort" aria-label="Sort deals">
            <option value="off"  ${state.sort === "off"  ? "selected" : ""}>Biggest % off</option>
            <option value="save" ${state.sort === "save" ? "selected" : ""}>Biggest $ saving</option>
            <option value="low"  ${state.sort === "low"  ? "selected" : ""}>Lowest price</option>
            <option value="high" ${state.sort === "high" ? "selected" : ""}>Highest price</option>
          </select>
        </label>
      </div>

      <div class="chip-row" role="group" aria-label="Filter by category">${chips}</div>
    </section>

    <div id="results-area">
      ${resultsHtml(deals, totalCount, isFiltered, state.query)}
    </div>
  `;
}

function relatedDeals(deal, allDeals) {
  const words = deal.product.toLowerCase().split(/\s+/).slice(0, 2).join(" ");
  return allDeals
    .filter((d) => d.id !== deal.id && d.category === deal.category)
    .sort((a, b) => {
      const aMatch = a.product.toLowerCase().includes(words) ? 1 : 0;
      const bMatch = b.product.toLowerCase().includes(words) ? 1 : 0;
      if (bMatch !== aMatch) return bMatch - aMatch;
      return a.now - b.now;
    })
    .slice(0, 4);
}

export function detailHtml(deal, allDeals = []) {
  const pct = discountPct(deal);
  const saving = deal.was && deal.was > deal.now ? deal.was - deal.now : 0;
  const paidPct = deal.was && deal.was > 0 ? Math.max(8, Math.min(100, Math.round((deal.now / deal.was) * 100))) : 100;
  const peers = relatedDeals(deal, allDeals);

  return `
    <div class="detail-page">
      <div class="detail-nav">
        <a class="back" href="#/">${ICON_BACK} Back to all deals</a>
      </div>

      <div class="detail-layout">
        <article class="detail-sheet">
          <div class="detail-head">
            <div class="detail-tags">
              ${storeBadgeHtml(deal.store)}
              <span class="edition-tag">${esc(deal.category)}</span>
            </div>
            ${pct > 0 ? `<span class="discount-badge">${pct}% off</span>` : ""}
          </div>

          <h1 class="detail-title">${esc(deal.product)}</h1>

          <div class="price-panel">
            <div class="detail-price-row">
              <span class="now">${money(deal.now)}</span>
              ${deal.was ? `<span class="was" aria-label="Usual price ${money(deal.was)}">${money(deal.was)}</span>` : ""}
              ${saving > 0 ? `<span class="saving-pill">Save ${money(saving)}</span>` : ""}
            </div>
            ${
              deal.was && saving > 0
                ? `<div class="price-bar-wrap">
                    <div class="price-bar-track" aria-hidden="true">
                      <div class="price-bar-paid" style="width: ${paidPct}%"></div>
                    </div>
                    <div class="price-bar-legend">
                      <span>You pay ${money(deal.now)} (${paidPct}% of usual)</span>
                      <span class="price-bar-saved">You save ${money(saving)} (${pct}%)</span>
                    </div>
                  </div>`
                : ""
            }
          </div>

          ${verdictHtml(deal, "detail-verdict")}

          ${
            deal.note
              ? `<div class="detail-note">
                  ${ICON_INFO}
                  <div><strong>Good to know:</strong> ${esc(deal.note)}</div>
                </div>`
              : ""
          }

          <div class="detail-cta-group">
            <a class="go" href="${esc(deal.url)}" target="_blank" rel="noopener noreferrer">
              See it at ${esc(deal.store)} ${ICON_OUTBOUND}
            </a>
            <p class="cta-host">Opens product page on ${esc(hostOf(deal.url))} in a new tab</p>
          </div>
        </article>

        <aside class="detail-aside" aria-label="Verification ledger and comparisons">
          <section class="detail-aside-card">
            <h2 class="aside-heading">Verification ledger</h2>
            <dl class="detail-facts">
              <div class="fact-row"><dt>Store</dt><dd>${esc(deal.store)}</dd></div>
              <div class="fact-row"><dt>Category</dt><dd>${esc(deal.category)}</dd></div>
              <div class="fact-row"><dt>Sale price</dt><dd>${money(deal.now)} USD</dd></div>
              ${
                deal.was
                  ? `<div class="fact-row"><dt>Usual price</dt><dd>${money(deal.was)} USD (shown next to sale price at ${esc(deal.store)})</dd></div>`
                  : ""
              }
              ${saving > 0 ? `<div class="fact-row"><dt>Saving</dt><dd>${money(saving)} USD (${pct}% off)</dd></div>` : ""}
              <div class="fact-row"><dt>Checked</dt><dd>${esc(deal.checked)}</dd></div>
              <div class="fact-row"><dt>Source</dt><dd>${esc(deal.source)}</dd></div>
            </dl>
          </section>

          ${
            peers.length
              ? `<section class="detail-aside-card">
                  <h2 class="aside-heading">Also checked in ${esc(deal.category)}</h2>
                  <div class="peer-list">
                    ${peers
                      .map((p) => {
                        const pPct = discountPct(p);
                        return `<a class="peer-link" href="#/deal/${esc(p.id)}">
                          <div class="peer-top">
                            <span class="peer-store">${esc(p.store)}${pPct > 0 ? ` · ${pPct}% off` : ""}</span>
                            <span class="peer-price">${money(p.now)}</span>
                          </div>
                          <span class="peer-name">${esc(p.product)}</span>
                        </a>`;
                      })
                      .join("")}
                  </div>
                </section>`
              : ""
          }
        </aside>
      </div>
    </div>
  `;
}

export function notFoundHtml() {
  return `
    <section class="empty" aria-label="Deal not found">
      <h1>That deal is not in the checked list</h1>
      <p>It may have been removed or the URL hash does not match one of the 28 hand-checked Black Friday listings.</p>
      <div class="empty-actions">
        <a class="empty-btn" href="#/">Back to all deals</a>
      </div>
    </section>
  `;
}
