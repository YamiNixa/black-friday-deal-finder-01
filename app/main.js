// Deal Beacon's router: hash routes for the board and for one deal each.
//
//   #/            the board, with search + category/store/discount filters + sort
//   #/deal/<id>   one deal, with its verdict and evidence
//
// The board re-renders its list in place as filters change, so a screenshot can
// show a filter visibly working. window.__shotReady is false while a page renders
// and true once it is on screen, so a screenshot script knows when to capture.

import { deals } from "./data.js";
import { board, detail, missing, rows } from "./views.js";
import { applyFilters, applySort, defaultFilters, distinct, readFilters } from "./filters.js";

const app = document.getElementById("app");
const categories = distinct(deals, "category");
const stores = distinct(deals, "store");
let filters = defaultFilters();

function renderBoard() {
  const shown = applySort(applyFilters(deals, filters), filters.sort);
  app.innerHTML = board(shown, deals.length, { ...filters, categories, stores });
  const form = app.querySelector("#filters");
  const list = app.querySelector(".deals");
  const count = app.querySelector(".count");
  const refresh = () => {
    filters = readFilters(form);
    const next = applySort(applyFilters(deals, filters), filters.sort);
    list.innerHTML = rows(next);
    count.innerHTML = `<strong>${next.length}</strong> of ${deals.length} deals shown`;
  };
  form.addEventListener("input", refresh);
  form.addEventListener("change", refresh);
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Deal not found"} | Deal Beacon`;
    app.innerHTML = found ? detail(found) : missing();
  } else {
    document.title = "Deal Beacon — Black Friday 2026";
    renderBoard();
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

window.addEventListener("hashchange", render);
render();
