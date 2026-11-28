// Filtering and sorting for the deal board. Pure functions over the deal list.

import { percentOff, saved } from "./views.js";

export function distinct(list, key) {
  return [...new Set(list.map((d) => d[key]))].sort();
}

export function applyFilters(list, f) {
  const q = f.q.trim().toLowerCase();
  return list.filter((d) => {
    if (q && !`${d.title} ${d.store} ${d.category} ${d.verdict}`.toLowerCase().includes(q)) return false;
    if (f.category && d.category !== f.category) return false;
    if (f.store && d.store !== f.store) return false;
    if (f.minOff && percentOff(d) < f.minOff) return false;
    return true;
  });
}

export function applySort(list, sort) {
  const out = [...list];
  if (sort === "saving") out.sort((a, b) => saved(b) - saved(a));
  else if (sort === "price-low") out.sort((a, b) => a.price - b.price);
  else if (sort === "price-high") out.sort((a, b) => b.price - a.price);
  else out.sort((a, b) => percentOff(b) - percentOff(a) || saved(b) - saved(a));
  return out;
}

export function readFilters(form) {
  const data = new FormData(form);
  return {
    q: String(data.get("q") ?? ""),
    category: String(data.get("category") ?? ""),
    store: String(data.get("store") ?? ""),
    minOff: Number(data.get("minOff") ?? 0),
    sort: String(data.get("sort") ?? "discount"),
  };
}

export function defaultFilters() {
  return { q: "", category: "", store: "", minOff: 0, sort: "discount" };
}
