// Deal math, verdicts and list shaping for Deal Radar. Pure functions, no DOM here.

export function discountPct(deal) {
  if (!deal.was || deal.was <= deal.price) return 0;
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function savings(deal) {
  return Math.max(0, +(deal.was - deal.price).toFixed(2));
}

// Honest verdict, read from discount depth alone. The site says so on every card:
// a deep cut is a strong deal, a small cut is a routine sale. No "lowest ever"
// claim is made unless the deal's own evidence line says a source called it that.
export function verdict(deal) {
  const pct = discountPct(deal);
  if (pct >= 50) return { key: "standout", label: "Standout — deep cut" };
  if (pct >= 35) return { key: "strong", label: "Strong deal" };
  if (pct >= 25) return { key: "good", label: "Good deal" };
  if (pct >= 15) return { key: "fair", label: "Fair — routine sale" };
  return { key: "weak", label: "Weak — barely a deal" };
}

export function formatMoney(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

export function categories(deals) {
  const seen = [];
  for (const d of deals) if (!seen.includes(d.category)) seen.push(d.category);
  return seen.sort();
}

export function stores(deals) {
  const seen = [];
  for (const d of deals) if (!seen.includes(d.store)) seen.push(d.store);
  return seen.sort();
}

// Filters: text query, one category, one store, a minimum discount.
export function applyFilters(deals, { query, category, store, minDiscount }) {
  const q = (query || "").trim().toLowerCase();
  return deals.filter((d) => {
    if (category && d.category !== category) return false;
    if (store && d.store !== store) return false;
    if (minDiscount && discountPct(d) < minDiscount) return false;
    if (q) {
      const hay = (d.title + " " + d.store + " " + d.category).toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function applySort(deals, mode) {
  const list = [...deals];
  if (mode === "discount") list.sort((a, b) => discountPct(b) - discountPct(a));
  else if (mode === "savings") list.sort((a, b) => savings(b) - savings(a));
  else if (mode === "price-asc") list.sort((a, b) => a.price - b.price);
  else if (mode === "price-desc") list.sort((a, b) => b.price - a.price);
  return list;
}
