// Deal Radar wiring: search, filters, sort and hash routing. No network calls.

import { deals } from "./deals.js";
import { categories, stores, applyFilters, applySort, discountPct } from "./filters.js";
import { cardHtml, statsHtml, detailHtml, findDeal } from "./render.js";

const listEl = document.getElementById("deal-list");
const detailEl = document.getElementById("deal-detail");
const statsEl = document.getElementById("stats");
const countEl = document.getElementById("result-count");
const searchEl = document.getElementById("search");
const storeEl = document.getElementById("store-filter");
const discountEl = document.getElementById("discount-filter");
const sortEl = document.getElementById("sort");
const chipsEl = document.getElementById("category-chips");

const state = { query: "", category: "", store: "", minDiscount: 0, sort: "discount" };

function buildChips() {
  const all = document.createElement("button");
  all.className = "chip";
  all.type = "button";
  all.textContent = "All categories";
  all.setAttribute("aria-pressed", state.category === "" ? "true" : "false");
  all.addEventListener("click", () => { state.category = ""; syncChips(); renderList(); });
  chipsEl.append(all);
  for (const c of categories(deals)) {
    const b = document.createElement("button");
    b.className = "chip";
    b.type = "button";
    b.textContent = c;
    b.dataset.category = c;
    b.setAttribute("aria-pressed", state.category === c ? "true" : "false");
    b.addEventListener("click", () => { state.category = c; syncChips(); renderList(); });
    chipsEl.append(b);
  }
}

function syncChips() {
  for (const b of chipsEl.querySelectorAll(".chip")) {
    const c = b.dataset.category || "";
    b.setAttribute("aria-pressed", state.category === c ? "true" : "false");
  }
}

function buildStoreOptions() {
  const any = document.createElement("option");
  any.value = "";
  any.textContent = "All stores";
  storeEl.append(any);
  for (const s of stores(deals)) {
    const o = document.createElement("option");
    o.value = s;
    o.textContent = s;
    storeEl.append(o);
  }
}

function currentList() {
  const filtered = applyFilters(deals, state);
  return applySort(filtered, state.sort);
}

function renderList() {
  const list = currentList();
  statsEl.innerHTML = statsHtml(deals);
  if (list.length === 0) {
    listEl.innerHTML = `<p class="empty">No deals match those filters. Loosen the search or the discount filter and try again.</p>`;
  } else {
    listEl.innerHTML = list.map(cardHtml).join("");
  }
  const shown = list.length;
  const total = deals.length;
  countEl.textContent = shown === total
    ? `Showing all ${total} deals, biggest discount first.`
    : `Showing ${shown} of ${total} deals.`;
}

function showDetail(id) {
  const deal = findDeal(id);
  if (!deal) { showList(); return; }
  listEl.hidden = true;
  document.querySelector(".controls").hidden = true;
  statsEl.hidden = true;
  countEl.hidden = true;
  detailEl.hidden = false;
  detailEl.innerHTML = detailHtml(deal);
  window.scrollTo(0, 0);
}

function showList() {
  detailEl.hidden = true;
  listEl.hidden = false;
  document.querySelector(".controls").hidden = false;
  statsEl.hidden = false;
  countEl.hidden = false;
  renderList();
}

function route() {
  const hash = location.hash || "#/";
  const dealMatch = hash.match(/^#\/deal\/([\w-]+)$/);
  if (dealMatch) { showDetail(dealMatch[1]); return; }
  const catMatch = hash.match(/^#\/category\/(.+)$/);
  if (catMatch) {
    const name = decodeURIComponent(catMatch[1]);
    if (categories(deals).includes(name)) state.category = name;
    syncChips();
  }
  showList();
}

searchEl.addEventListener("input", () => { state.query = searchEl.value; renderList(); });
storeEl.addEventListener("change", () => { state.store = storeEl.value; renderList(); });
discountEl.addEventListener("change", () => { state.minDiscount = Number(discountEl.value); renderList(); });
sortEl.addEventListener("change", () => { state.sort = sortEl.value; renderList(); });
window.addEventListener("hashchange", route);

buildChips();
buildStoreOptions();
route();
