// HTML for the deal board, built from the deal data. Every value is escaped first.

export const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

export const usd = (n) =>
  `$${Number(n).toLocaleString("en-US", { minimumFractionDigits: n % 1 === 0 ? 0 : 2, maximumFractionDigits: 2 })}`;

export const percentOff = (d) => Math.round((1 - d.price / d.was) * 100);

export const saved = (d) => d.was - d.price;

export const when = (iso) =>
  new Date(iso).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "UTC",
  }) + " UTC";

const VERDICT_LABEL = {
  "new low": "New low",
  "strong deal": "Strong deal",
  "modest cut": "Modest cut",
};

export function verdictPill(d) {
  const cls = d.verdict === "new low" ? "verdict-new" : d.verdict === "strong deal" ? "verdict-strong" : "verdict-modest";
  return `<span class="pill ${cls}">${escape(VERDICT_LABEL[d.verdict] ?? d.verdict)}</span>`;
}

export function card(d) {
  return `<li class="deal-card">
  <h2><a href="#/deal/${encodeURIComponent(d.id)}">${escape(d.title)}</a></h2>
  <div class="meta"><span class="pill">${escape(d.store)}</span><span class="pill">${escape(d.category)}</span>${verdictPill(d)}</div>
  <div class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${percentOff(d)}% off</span></div>
  <p class="save">You save ${usd(saved(d))}</p>
  <p class="note">${escape(d.note)}</p>
  <a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">Shop at ${escape(d.store)} &rarr;</a>
  <p class="checked">Checked ${when(d.checked)}</p>
</li>`;
}

export function rows(list) {
  if (list.length === 0) {
    return `<li class="empty">No deal matches those filters. Try clearing the search or a filter.</li>`;
  }
  return list.map(card).join("\n");
}

export function board(list, total, filters) {
  return `<h1>Black Friday deals, checked today</h1>
<p class="lede">${total} real deals from Amazon, Best Buy, Target and Walmart — each with its sale price, usual price and the time it was checked. Sorted by biggest discount first.</p>
<form class="controls" id="filters" onsubmit="return false">
  <label>Search <input type="search" name="q" value="${escape(filters.q)}" placeholder="TV, AirPods, LEGO&hellip;"></label>
  <label>Category <select name="category">${filterOptions(filters.categories, filters.category, "All categories")}</select></label>
  <label>Store <select name="store">${filterOptions(filters.stores, filters.store, "All stores")}</select></label>
  <label>Min. discount <select name="minOff">${discountOptions(filters.minOff)}</select></label>
  <label>Sort by <select name="sort">${sortOptions(filters.sort)}</select></label>
</form>
<p class="count"><strong>${list.length}</strong> of ${total} deals shown</p>
<ul class="deals">${rows(list)}</ul>`;
}

function filterOptions(values, current, allLabel) {
  const opts = [`<option value="">${escape(allLabel)}</option>`];
  for (const v of values) {
    opts.push(`<option value="${escape(v)}"${v === current ? " selected" : ""}>${escape(v)}</option>`);
  }
  return opts.join("");
}

function discountOptions(current) {
  return [0, 20, 30, 40, 50, 60]
    .map((n) => `<option value="${n}"${n === current ? " selected" : ""}>${n === 0 ? "Any discount" : n + "% off or more"}</option>`)
    .join("");
}

function sortOptions(current) {
  const choices = [
    ["discount", "Biggest discount"],
    ["saving", "Biggest saving ($)"],
    ["price-low", "Lowest price"],
    ["price-high", "Highest price"],
  ];
  return choices
    .map(([v, label]) => `<option value="${v}"${v === current ? " selected" : ""}>${label}</option>`)
    .join("");
}

export function detail(d) {
  return `<article class="detail">
<p><a class="back" href="#/">&larr; All deals</a></p>
<h1>${escape(d.title)}</h1>
<div class="meta"><span class="pill">${escape(d.store)}</span><span class="pill">${escape(d.category)}</span>${verdictPill(d)}</div>
<div class="price-row"><span class="price">${usd(d.price)}</span><span class="was">${usd(d.was)}</span><span class="off">${percentOff(d)}% off</span></div>
<p class="save">You save ${usd(saved(d))} off the usual price of ${usd(d.was)}.</p>
<dl class="facts">
  <dt>Store</dt><dd>${escape(d.store)}</dd>
  <dt>Category</dt><dd>${escape(d.category)}</dd>
  <dt>Sale price</dt><dd>${usd(d.price)}</dd>
  <dt>Usual price</dt><dd>${usd(d.was)}</dd>
  <dt>Discount</dt><dd>${percentOff(d)}% off — ${usd(saved(d))} saved</dd>
  <dt>Verdict</dt><dd>${escape(VERDICT_LABEL[d.verdict] ?? d.verdict)} — ${escape(d.note)}</dd>
  <dt>Price checked</dt><dd>${when(d.checked)}</dd>
  <dt>Read in</dt><dd>${escape(d.source)}</dd>
</dl>
<p><a class="store-link" href="${escape(d.url)}" target="_blank" rel="noopener">Shop it at ${escape(d.store)} &rarr;</a></p>
<p class="evidence">Why this verdict: the sale price and usual price above were read on ${when(d.checked)} from ${escape(d.source)}. A "new low" means no lower price for this product was reported anywhere this season; a "strong deal" is a cut of 25% or more on a current model; a "modest cut" is a genuine discount under 25%.</p>
</article>`;
}

export function missing() {
  return `<h1>Deal not found</h1><p>There is no deal at this address. <a href="#/">See all deals</a>.</p>`;
}
