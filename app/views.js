// PriceChecked views: render the finder home page and one deal's detail page.
// Pure string builders — main.js puts the result into the page and wires events.

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.now) return 0;
  return Math.round((1 - deal.now / deal.was) * 100);
}

// The honest-signal wording for a deal. The level is set per deal in data.js from
// what the store page and the checking notes actually supported; this only phrases it.
const VERDICT_TEXT = {
  good: "Really a deal",
  ok: "Decent, not rare",
  weak: "Weak sauce",
};

export function verdictHtml(deal) {
  const v = VERDICT_TEXT[deal.verdict] ? deal.verdict : "ok";
  return `<div class="verdict ${v}"><b>${VERDICT_TEXT[v]}</b>${deal.evidence}</div>`;
}

export function cardHtml(deal) {
  const pct = discountPct(deal);
  return `<article class="card">
    <span class="store">${deal.store}</span>
    <h3><a href="#/deal/${deal.id}">${deal.product}</a></h3>
    <div class="price-row">
      <span class="now">${money(deal.now)}</span>
      ${deal.was ? `<span class="was">${money(deal.was)}</span><span class="off">${pct}% off</span>` : ""}
    </div>
    ${verdictHtml(deal)}
    <p class="meta">${deal.category} · Checked ${deal.checked}<br>Source: ${deal.source}</p>
    <a class="go" href="${deal.url}" target="_blank" rel="noopener">See it at ${deal.store} →</a>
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
      <label class="search-box"><input id="q" type="search" placeholder="Search deals — try “AirPods”, “OLED”, “Lego”…" value="${state.query.replace(/"/g, "&quot;")}"></label>
      <select id="store" aria-label="Filter by store">${storeOpts}</select>
      <select id="minoff" aria-label="Filter by discount">
        <option value="0" ${state.minOff === 0 ? "selected" : ""}>Any discount</option>
        <option value="25" ${state.minOff === 25 ? "selected" : ""}>25% off or more</option>
        <option value="40" ${state.minOff === 40 ? "selected" : ""}>40% off or more</option>
        <option value="55" ${state.minOff === 55 ? "selected" : ""}>55% off or more</option>
      </select>
      <select id="sort" aria-label="Sort deals">
        <option value="off" ${state.sort === "off" ? "selected" : ""}>Biggest % off</option>
        <option value="save" ${state.sort === "save" ? "selected" : ""}>Biggest $ saving</option>
        <option value="low" ${state.sort === "low" ? "selected" : ""}>Lowest price</option>
        <option value="high" ${state.sort === "high" ? "selected" : ""}>Highest price</option>
      </select>
    </div>
    <div class="chip-row">${chips}</div>
  </section>
  <p class="result-line"><strong>${deals.length}</strong> hand-checked deal${deals.length === 1 ? "" : "s"} shown · Black Friday weekend, Nov 27–30 2026 · prices read at the store, in USD</p>
  ${deals.length ? `<section class="grid">${cards}</section>` : `<div class="empty">No checked deal matches that mix. Loosen a filter — every deal here is real, so the list is short on purpose.</div>`}`;
}

export function detailHtml(deal) {
  const pct = discountPct(deal);
  const saving = deal.was ? deal.was - deal.now : 0;
  return `<p><a class="back" href="#/">← All deals</a></p>
  <article class="detail">
    <span class="store" style="font-size:12px;font-weight:700;letter-spacing:.6px;text-transform:uppercase;background:var(--accent-soft);color:var(--accent);padding:3px 9px;border-radius:999px;">${deal.store}</span>
    <h2>${deal.product}</h2>
    <div class="price-row"><span class="now">${money(deal.now)}</span>
    ${deal.was ? `<span class="was">${money(deal.was)}</span><span class="off">${pct}% off · save ${money(saving)}</span>` : ""}</div>
    ${verdictHtml(deal)}
    <dl>
      <dt>Store</dt><dd>${deal.store}</dd>
      <dt>Category</dt><dd>${deal.category}</dd>
      <dt>Sale price</dt><dd>${money(deal.now)} USD</dd>
      ${deal.was ? `<dt>Usual price</dt><dd>${money(deal.was)} USD (the was/list price shown at the store)</dd>` : ""}
      <dt>Price checked</dt><dd>${deal.checked}</dd>
      <dt>Where read</dt><dd>${deal.source}</dd>
      ${deal.note ? `<dt>Good to know</dt><dd>${deal.note}</dd>` : ""}
    </dl>
    <a class="go" href="${deal.url}" target="_blank" rel="noopener">See it at ${deal.store} →</a>
  </article>`;
}
