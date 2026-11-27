// Rendering for Deal Radar: deal cards, the board stats and the detail page.
// All text comes from the deals data; nothing here fetches anything.

import { deals } from "./deals.js";
import { discountPct, savings, verdict, formatMoney } from "./filters.js";

function esc(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function checkedLabel(deal) {
  // checked is an ISO UTC timestamp; show it short, e.g. "Nov 27, 2026, 11:32 UTC".
  const d = new Date(deal.checked);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n) => String(n).padStart(2, "0");
  return `${months[d.getUTCMonth()]} ${d.getUTCDate()}, ${d.getUTCFullYear()}, ${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} UTC`;
}

export function cardHtml(deal) {
  const v = verdict(deal);
  return `
<article class="card">
  <div class="card-top">
    <span class="store-tag">${esc(deal.store)}</span>
    <span class="category">${esc(deal.category)}</span>
  </div>
  <h3><a href="#/deal/${esc(deal.id)}">${esc(deal.title)}</a></h3>
  <div class="price-row">
    <span class="sale">${formatMoney(deal.price)}</span>
    <span class="was">${formatMoney(deal.was)}</span>
    <span class="off-badge">${discountPct(deal)}% off</span>
  </div>
  <p class="save-line">You save ${formatMoney(savings(deal))} vs the usual price</p>
  <span class="verdict verdict-${v.key}">${esc(v.label)}</span>
  <p class="evidence">${esc(deal.evidence)}</p>
  <p class="meta">Checked ${checkedLabel(deal)} &middot; Source: ${esc(deal.source)}</p>
  <a class="store-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View at ${esc(deal.store)} &nearr;</a>
</article>`;
}

export function statsHtml(list) {
  const total = list.length;
  const avg = total ? Math.round(list.reduce((s, d) => s + discountPct(d), 0) / total) : 0;
  const best = total ? Math.max(...list.map(discountPct)) : 0;
  const saved = list.reduce((s, d) => s + savings(d), 0);
  return `
<div class="stat"><span class="num">${total}</span><span class="lbl">deals checked today</span></div>
<div class="stat"><span class="num">${avg}%</span><span class="lbl">average discount</span></div>
<div class="stat"><span class="num">${best}%</span><span class="lbl">deepest cut</span></div>
<div class="stat"><span class="num">${formatMoney(saved)}</span><span class="lbl">total savings if you bought one of each</span></div>`;
}

export function detailHtml(deal) {
  const v = verdict(deal);
  return `
<a class="back" href="#/">&larr; Back to all deals</a>
<h2>${esc(deal.title)}</h2>
<p class="store-line">${esc(deal.store)} &middot; ${esc(deal.category)}</p>
<div class="big-price">
  <span class="sale">${formatMoney(deal.price)}</span>
  <span class="was">${formatMoney(deal.was)}</span>
  <span class="off-badge">${discountPct(deal)}% off</span>
</div>
<p class="save-line">You save ${formatMoney(savings(deal))} vs the usual price of ${formatMoney(deal.was)}.</p>
<div class="verdict-box">
  <span class="verdict verdict-${v.key}">${esc(v.label)}</span>
  <p>${esc(deal.evidence)}</p>
  <p>The verdict is a plain read of the discount: ${discountPct(deal)}% off the store’s usual price. A deep cut is a strong deal; a small cut is a routine sale.</p>
</div>
<table class="facts">
  <tr><th>Store</th><td>${esc(deal.store)}</td></tr>
  <tr><th>Sale price</th><td>${formatMoney(deal.price)}</td></tr>
  <tr><th>Usual price</th><td>${formatMoney(deal.was)}</td></tr>
  <tr><th>Discount</th><td>${discountPct(deal)}% — ${formatMoney(savings(deal))} off</td></tr>
  <tr><th>Checked</th><td>${checkedLabel(deal)}</td></tr>
  <tr><th>Where read</th><td>${esc(deal.source)}</td></tr>
</table>
<a class="store-link" href="${esc(deal.url)}" target="_blank" rel="noopener">View this deal at ${esc(deal.store)} &nearr;</a>`;
}

export function findDeal(id) {
  return deals.find((d) => d.id === id);
}
