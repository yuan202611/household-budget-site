/* Hearthbook: hash navigation, ledger controls, budget planning and export. */
"use strict";
const L = window.Ledger;
const main = document.querySelector("main");
let activeMonth = L.currentMonth;
let filterCategory = "all";
let filterKeyword = "";
let filterType = "all";
const escapeHTML = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ],
  );
const money = L.money;
const arrow = '<span aria-hidden="true">↗</span>';
function monthOptions() {
  return [
    ...new Set([
      ...L.months,
      ...L.state.transactions.map((t) => t.date.slice(0, 7)),
      activeMonth,
    ]),
  ]
    .sort()
    .reverse()
    .map(
      (m) =>
        '<option value="' +
        m +
        '" ' +
        (m === activeMonth ? "selected" : "") +
        ">" +
        L.monthLabel(m) +
        "</option>",
    )
    .join("");
}
function toolbar() {
  return (
    '<div class="page-actions"><label class="month-picker"><span aria-hidden="true">▦</span><span class="sr-only">Select month</span><select id="month-select">' +
    monthOptions() +
    '</select></label><button class="button primary" data-action="add"><span>+</span> Add transaction</button></div>'
  );
}
function heading(kicker, title, description) {
  return (
    '<section class="page-heading"><div><p class="eyebrow">' +
    kicker +
    "</p><h1>" +
    title +
    '</h1><p class="subtitle">' +
    description +
    "</p></div>" +
    toolbar() +
    "</section>"
  );
}
function metric(label, value, detail, icon, featured = false) {
  return (
    '<article class="metric ' +
    (featured ? "featured" : "") +
    '"><div class="metric-label">' +
    label +
    '<span class="metric-icon">' +
    icon +
    '</span></div><div class="metric-number">' +
    value +
    '</div><div class="metric-detail">' +
    detail +
    "</div></article>"
  );
}
function metrics() {
  const t = L.totals(activeMonth);
  return (
    '<section class="metrics" aria-label="Monthly finances">' +
    metric(
      "Total income",
      money(t.income),
      '<span class="tiny-dot"></span> ' +
        L.rows(activeMonth).filter((t) => t.type === "income").length +
        " deposits this month",
      "↙",
    ) +
    metric(
      "Total spending",
      money(t.expense),
      "The little things & the everyday",
      "↗",
    ) +
    metric(
      "Left to save",
      money(t.balance),
      t.balance >= 0
        ? "A little more room to grow"
        : "Time to rebalance your plan",
      "✳",
      true,
    ) +
    metric(
      "Savings rate",
      t.rate.toFixed(1) + "%",
      '<span class="pill ' +
        (t.rate >= 20 ? "green" : "amber") +
        '">' +
        (t.rate >= 20 ? "On a good path" : "Room to improve") +
        "</span> " +
        (t.income ? "of your income" : "No income yet"),
      "◴",
    ) +
    "</section>"
  );
}
function cashFlow() {
  const months = L.months.slice().reverse();
  return (
    '<section class="panel cash-flow"><div class="panel-heading"><div><h2>The bigger picture</h2><p>Your money in, your money out.</p></div><div class="chart-legend"><span><i class="income-dot"></i>Income</span><span><i class="expense-dot"></i>Spending</span></div></div>' +
    Charts.bars(months) +
    "</section>"
  );
}
function spending() {
  return (
    '<section class="panel spending"><div class="panel-heading"><div><h2>Where it goes</h2><p>A closer look at this month.</p></div><span class="small-tag">SPENDING</span></div><div class="spending-content">' +
    Charts.donut(activeMonth) +
    "</div></section>"
  );
}
function transactionTable(rows, editable = false) {
  if (!rows.length)
    return '<div class="empty-state"><span>⌕</span><h3>No transactions here yet.</h3><p>Try another filter, or add your first entry.</p><button class="button secondary" data-action="add">Add a transaction</button></div>';
  return (
    '<div class="table-scroll"><table><thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th class="amount">AMOUNT</th>' +
    (editable ? '<th><span class="sr-only">Actions</span></th>' : "") +
    "</tr></thead><tbody>" +
    rows
      .map((t) => {
        const c = L.category(t.category);
        const date = new Date(t.date + "T12:00:00").toLocaleDateString(
          "en-US",
          { month: "short", day: "numeric" },
        );
        return (
          '<tr><td><div class="merchant"><span class="merchant-icon" style="color:' +
          c.color +
          ";background:" +
          c.color +
          '15">' +
          c.icon +
          '</span><span><button class="merchant-link" data-edit="' +
          t.id +
          '">' +
          escapeHTML(t.merchant) +
          "</button><small>" +
          escapeHTML(t.note || c.name) +
          '</small></span></div></td><td><span class="category-tag">' +
          c.name +
          '</span></td><td class="date-cell">' +
          date +
          '</td><td class="amount ' +
          (t.type === "income" ? "positive" : "") +
          '">' +
          (t.type === "income" ? "+" : "−") +
          money(t.amount, 2) +
          "</td>" +
          (editable
            ? '<td class="row-actions"><button class="icon-button" data-edit="' +
              t.id +
              '" aria-label="Edit ' +
              escapeHTML(t.merchant) +
              '">✎</button><button class="icon-button" data-delete="' +
              t.id +
              '" aria-label="Delete ' +
              escapeHTML(t.merchant) +
              '">×</button></td>'
            : "") +
          "</tr>"
        );
      })
      .join("") +
    "</tbody></table></div>"
  );
}
function budgetProgress(c, compact = false) {
  const spent = L.spent(activeMonth, c.id),
    limit = L.state.budgets[c.id] || 0;
  const pct = limit ? (spent / limit) * 100 : 0;
  const over = limit > 0 && spent > limit;
  return (
    '<article class="' +
    (compact ? "budget-mini" : "budget-card") +
    " " +
    (over ? "over-budget" : "") +
    '"><div class="budget-card-top"><span class="budget-name"><span class="category-symbol" style="background:' +
    c.color +
    "15;color:" +
    c.color +
    '">' +
    c.icon +
    "</span>" +
    c.name +
    '</span><span class="budget-percent">' +
    (limit ? Math.round(pct) + "%" : "No limit") +
    '</span></div><div class="budget-amount"><strong>' +
    money(spent) +
    "</strong><span> of " +
    money(limit) +
    '</span></div><div class="progress-track" role="progressbar" aria-label="' +
    c.name +
    ' budget used" aria-valuenow="' +
    Math.min(100, Math.round(pct)) +
    '" aria-valuemin="0" aria-valuemax="100" aria-valuetext="' +
    money(spent) +
    " spent of " +
    money(limit) +
    '"><span style="width:' +
    Math.min(100, pct) +
    "%;background:" +
    (over ? "#b7604c" : c.color) +
    '"></span></div>' +
    (!compact
      ? '<div class="budget-card-bottom"><span>' +
        (limit
          ? over
            ? money(spent - limit) + " over budget"
            : money(limit - spent) + " left to spend"
          : "Set a limit to start planning") +
        '</span><button data-action="budget" class="text-button">Edit limit ' +
        arrow +
        "</button></div>"
      : "") +
    "</article>"
  );
}
function dashboard() {
  return (
    heading(
      "A LITTLE CLARITY. A LOT MORE POSSIBILITY.",
      "Your household, in balance.",
      "The bills, the little joys, and everything you’re building toward.",
    ) +
    metrics() +
    '<div class="chart-grid">' +
    cashFlow() +
    spending() +
    '</div><div class="bottom-grid"><section class="panel recent"><div class="panel-heading"><div><h2>Life, lately</h2><p>The latest entries in your household story.</p></div><a class="text-link" href="#/transactions">All transactions ' +
    arrow +
    "</a></div>" +
    transactionTable(L.rows(activeMonth).slice(0, 3)) +
    '</section><section class="panel budget-glance"><div class="panel-heading"><div><h2>A plan to lean on</h2><p>Your monthly spending guardrails.</p></div><a class="text-link" href="#/budgets" aria-label="View all budgets">↗</a></div>' +
    [L.categories[1], L.categories[2], L.categories[3]]
      .map((c) => budgetProgress(c, true))
      .join("") +
    '<a class="budget-footer" href="#/budgets">See your whole budget <span>→</span></a></section></div>'
  );
}
function filteredRows() {
  return L.rows(activeMonth).filter(
    (t) =>
      (filterCategory === "all" || t.category === filterCategory) &&
      (filterType === "all" || t.type === filterType) &&
      (!filterKeyword ||
        (t.merchant + " " + t.note + " " + L.category(t.category).name)
          .toLowerCase()
          .includes(filterKeyword.toLowerCase())),
  );
}
function transactions() {
  const rows = filteredRows();
  return (
    heading(
      "EVERY LITTLE THING, ACCOUNTED FOR.",
      "Your everyday ledger.",
      "A clear view of what came in, what went out, and why.",
    ) +
    '<section class="ledger-summary"><div><span>INCOME THIS MONTH</span><strong class="positive">' +
    money(L.totals(activeMonth).income) +
    "</strong></div><div><span>SPENDING THIS MONTH</span><strong>" +
    money(L.totals(activeMonth).expense) +
    "</strong></div><div><span>TRANSACTIONS</span><strong>" +
    L.rows(activeMonth).length +
    '<small> little pieces of life</small></strong></div><div class="summary-note">A place for every dollar.<br><strong>A little peace of mind.</strong></div></section><section class="panel ledger-panel"><div class="filters"><label class="search"><span aria-hidden="true">⌕</span><span class="sr-only">Search transactions</span><input id="search" type="search" placeholder="Search merchant, note, category…" value="' +
    escapeHTML(filterKeyword) +
    '"></label><label><span class="sr-only">Filter category</span><select id="category-filter"><option value="all">All categories</option>' +
    [...L.categories, ...L.incomeCategories]
      .map(
        (c) =>
          '<option value="' +
          c.id +
          '" ' +
          (c.id === filterCategory ? "selected" : "") +
          ">" +
          c.name +
          "</option>",
      )
      .join("") +
    '</select></label><label><span class="sr-only">Filter transaction type</span><select id="type-filter"><option value="all">All types</option><option value="expense" ' +
    (filterType === "expense" ? "selected" : "") +
    '>Expenses</option><option value="income" ' +
    (filterType === "income" ? "selected" : "") +
    '>Income</option></select></label><button class="button secondary" data-action="export">↓ Export CSV</button></div><div id="filtered-table">' +
    transactionTable(rows, true) +
    '</div><div class="table-footer"><span id="result-count">' +
    rows.length +
    ' transactions</span><button class="text-button" data-action="clear">Clear filters</button><span>USD · Stored on your device</span></div></section>'
  );
}
function budgets() {
  const totalLimit = Object.values(L.state.budgets).reduce((s, v) => s + v, 0);
  const spent = L.totals(activeMonth).expense;
  const over = L.categories.filter(
    (c) =>
      L.state.budgets[c.id] > 0 &&
      L.spent(activeMonth, c.id) > L.state.budgets[c.id],
  );
  return (
    heading(
      "A PLAN THAT MAKES ROOM FOR LIFE.",
      "Spend with a little intention.",
      "Your essentials covered. Your little joys included. Your future in mind.",
    ) +
    '<section class="budget-banner"><div><span class="eyebrow">YOUR MONTHLY PLAN</span><h2>' +
    money(totalLimit - spent) +
    " <span>" +
    (totalLimit >= spent ? "of breathing room" : "over your plan") +
    "</span></h2><p>" +
    money(spent) +
    " spent of your " +
    money(totalLimit) +
    ' monthly budget</p></div><div class="budget-banner-right"><span>' +
    over.length +
    " " +
    (over.length === 1 ? "category needs" : "categories need") +
    ' a little attention</span><button class="button cream" data-action="budget">Adjust monthly budgets ' +
    arrow +
    '</button></div></section><div class="section-label"><h2>Room for what matters</h2><span>' +
    L.categories.length +
    " categories · " +
    L.monthLabel(activeMonth) +
    '</span></div><section class="budget-grid">' +
    L.categories.map((c) => budgetProgress(c)).join("") +
    '</section><section class="gentle-note"><span>✳</span><div><h3>A budget is a guide, not a guilt trip.</h3><p>Life changes. Move your limits to match it, and come back for a fresh start next month.</p></div></section>'
  );
}
function insights() {
  const t = L.totals(activeMonth);
  const biggest = L.categories
    .slice()
    .sort((a, b) => L.spent(activeMonth, b.id) - L.spent(activeMonth, a.id))[0];
  const six = L.months.reduce((s, m) => s + L.totals(m).balance, 0);
  return (
    heading(
      "STEP BACK. SEE WHAT’S GROWING.",
      "Little habits. Bigger possibilities.",
      "Understand your patterns and find a little more room for tomorrow.",
    ) +
    '<section class="insight-grid"><article class="insight-card"><span class="eyebrow">SIX-MONTH SURPLUS</span><h2>' +
    money(six) +
    '</h2><p>Income left after everyday spending.<br>Your next chapter starts here.</p><span class="insight-symbol">✳</span></article><article class="insight-card"><span class="eyebrow">BIGGEST SLICE</span><h2>' +
    biggest.name +
    "</h2><p>" +
    money(L.spent(activeMonth, biggest.id)) +
    " this month · " +
    Math.round(
      t.expense ? (L.spent(activeMonth, biggest.id) / t.expense) * 100 : 0,
    ) +
    '% of spending.<br>A useful place to begin your review.</p></article><article class="insight-card"><span class="eyebrow">YOUR SAVINGS PACE</span><h2>' +
    t.rate.toFixed(1) +
    "%</h2><p>" +
    (t.rate >= 20
      ? "You’re above a 20% planning benchmark."
      : "A 20% benchmark can be a starting point.") +
    '<br>Choose the pace that fits your household.</p></article></section><div class="chart-grid">' +
    cashFlow() +
    spending() +
    '</div><section class="panel monthly-review"><div class="panel-heading"><div><h2>Six chapters of your household</h2><p>Month by month, a clearer picture.</p></div><span class="small-tag">LAST 6 MONTHS</span></div><div class="table-scroll"><table><thead><tr><th>MONTH</th><th class="amount">INCOME</th><th class="amount">SPENDING</th><th class="amount">LEFT TO SAVE</th><th class="amount">SAVINGS RATE</th></tr></thead><tbody>' +
    L.months
      .map((m) => {
        const s = L.totals(m);
        return (
          '<tr><td><button class="merchant-link" data-month="' +
          m +
          '">' +
          L.monthLabel(m) +
          "</button>" +
          (m === L.currentMonth
            ? '<span class="current-tag">THIS MONTH</span>'
            : "") +
          '</td><td class="amount">' +
          money(s.income) +
          '</td><td class="amount">' +
          money(s.expense) +
          '</td><td class="amount positive">' +
          money(s.balance) +
          '</td><td class="amount">' +
          s.rate.toFixed(1) +
          "%</td></tr>"
        );
      })
      .join("") +
    "</tbody></table></div></section>"
  );
}
function currentRoute() {
  return location.hash.slice(2).split("/")[0] || "dashboard";
}
function render() {
  let route = currentRoute();
  const pages = { dashboard, transactions, budgets, insights };
  if (!pages[route]) {
    location.hash = "#/";
    return;
  }
  main.innerHTML = pages[route]();
  document.querySelector("#page-label").textContent =
    route[0].toUpperCase() + route.slice(1);
  document.title =
    "Hearthbook · " + document.querySelector("#page-label").textContent;
  document.querySelectorAll("[data-route]").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === route);
    if (a.dataset.route === route) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
  document.querySelector(".shell").classList.remove("menu-open");
  document.querySelector(".mobile-menu").setAttribute("aria-expanded", "false");
  if (!L.storageAvailable)
    notify(
      "Browser storage is unavailable. Changes will last only for this visit.",
    );
}
let toastTimer;
function notify(message) {
  const toast = document.querySelector("#toast");
  toast.textContent = message;
  toast.classList.add("visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("visible"), 4500);
}
function persist(message) {
  const saved = L.save();
  render();
  notify(
    saved
      ? message
      : "Changes are in memory only: browser storage is unavailable.",
  );
}
function populateCategories(type, selected) {
  const select = document.querySelector("#entry-form [name=category]");
  select.innerHTML = (type === "income" ? L.incomeCategories : L.categories)
    .map((c) => '<option value="' + c.id + '">' + c.name + "</option>")
    .join("");
  if (selected) select.value = selected;
}
function openEntry(id) {
  const form = document.querySelector("#entry-form");
  form.reset();
  const row = L.state.transactions.find((t) => t.id === id);
  document.querySelector("#entry-title").textContent = row
    ? "Edit transaction"
    : "Add a transaction";
  form.elements.id.value = row?.id || "";
  form.elements.type.value = row?.type || "expense";
  populateCategories(form.elements.type.value, row?.category);
  form.elements.amount.value = row ? (row.amount / 100).toFixed(2) : "";
  form.elements.date.value = row?.date || L.dateKey(new Date());
  form.elements.merchant.value = row?.merchant || "";
  form.elements.note.value = row?.note || "";
  document.querySelector("#entry-dialog").showModal();
}
function openBudgets() {
  document.querySelector("#budget-fields").innerHTML = L.categories
    .map(
      (c) =>
        "<label>" +
        c.name +
        ' ($)<input name="' +
        c.id +
        '" type="number" min="0" max="100000000" step="0.01" required value="' +
        ((L.state.budgets[c.id] || 0) / 100).toFixed(2) +
        '"></label>',
    )
    .join("");
  document.querySelector("#budget-dialog").showModal();
}
function exportCSV() {
  const quote = (value) =>
    '"' +
    String(value)
      .replace(/^[=+@-]/, "'")
      .replace(/"/g, '""') +
    '"';
  const rows = filteredRows();
  const text = [
    ["Date", "Type", "Category", "Merchant", "Amount USD", "Note"],
    ...rows.map((t) => [
      t.date,
      t.type,
      L.category(t.category).name,
      t.merchant,
      (t.amount / 100).toFixed(2),
      t.note,
    ]),
  ]
    .map((r) => r.map(quote).join(","))
    .join("\r\n");
  const url = URL.createObjectURL(
    new Blob(["﻿" + text], { type: "text/csv;charset=utf-8" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "hearthbook-" + activeMonth + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify("Exported " + rows.length + " transactions.");
}
document.addEventListener("click", (event) => {
  const button = event.target.closest("button,a");
  if (!button) return;
  if (button.dataset.edit) {
    openEntry(button.dataset.edit);
    return;
  }
  if (button.dataset.delete) {
    const row = L.state.transactions.find(
      (t) => t.id === button.dataset.delete,
    );
    document.querySelector("#delete-form [name=id]").value = row.id;
    document.querySelector("#delete-description").textContent =
      row.merchant +
      " · " +
      money(row.amount, 2) +
      ". This removes it from your local ledger.";
    document.querySelector("#delete-dialog").showModal();
    return;
  }
  if (button.dataset.month) {
    activeMonth = button.dataset.month;
    location.hash = "#/transactions";
    render();
    return;
  }
  if (button.classList.contains("close-dialog")) {
    button.closest("dialog").close();
    return;
  }
  const action = button.dataset.action;
  if (action === "add") openEntry();
  if (action === "budget") openBudgets();
  if (action === "export") exportCSV();
  if (action === "clear") {
    filterCategory = "all";
    filterKeyword = "";
    filterType = "all";
    render();
  }
});
document.addEventListener("change", (event) => {
  const el = event.target;
  if (el.id === "month-select") {
    activeMonth = el.value;
    render();
  }
  if (el.id === "category-filter") {
    filterCategory = el.value;
    render();
  }
  if (el.id === "type-filter") {
    filterType = el.value;
    render();
  }
  if (el.matches("#entry-form [name=type]")) populateCategories(el.value);
});
document.addEventListener("input", (event) => {
  if (event.target.id === "search") {
    filterKeyword = event.target.value;
    const rows = filteredRows();
    document.querySelector("#filtered-table").innerHTML = transactionTable(
      rows,
      true,
    );
    document.querySelector("#result-count").textContent =
      rows.length + " transactions";
  }
});
document.querySelector("#entry-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const f = event.target.elements;
  const amount = Math.round(Number(f.amount.value) * 100);
  if (!Number.isFinite(amount) || amount <= 0 || !f.merchant.value.trim()) {
    notify("Enter a positive amount and a merchant or source.");
    return;
  }
  const row = {
    id:
      f.id.value ||
      "entry-" + Date.now() + "-" + Math.random().toString(36).slice(2, 8),
    type: f.type.value,
    category: f.category.value,
    date: f.date.value,
    amount,
    merchant: f.merchant.value.trim(),
    note: f.note.value.trim(),
  };
  const index = L.state.transactions.findIndex((t) => t.id === row.id);
  if (index < 0) L.state.transactions.push(row);
  else L.state.transactions[index] = row;
  activeMonth = row.date.slice(0, 7);
  document.querySelector("#entry-dialog").close();
  persist(
    index < 0
      ? "Transaction added. A little more clarity."
      : "Transaction updated.",
  );
});
document.querySelector("#budget-form").addEventListener("submit", (event) => {
  event.preventDefault();
  L.categories.forEach(
    (c) =>
      (L.state.budgets[c.id] = Math.round(
        Number(event.target.elements[c.id].value) * 100,
      )),
  );
  document.querySelector("#budget-dialog").close();
  persist("Monthly budgets updated.");
});
document.querySelector("#delete-form").addEventListener("submit", (event) => {
  event.preventDefault();
  const id = event.target.elements.id.value;
  L.state.transactions = L.state.transactions.filter((t) => t.id !== id);
  document.querySelector("#delete-dialog").close();
  persist("Transaction removed.");
});
document.querySelector(".mobile-menu").addEventListener("click", (event) => {
  const open = document.querySelector(".shell").classList.toggle("menu-open");
  event.currentTarget.setAttribute("aria-expanded", String(open));
});
window.addEventListener("hashchange", () => {
  render();
  window.scrollTo(0, 0);
});
render();
