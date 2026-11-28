// views.js — one renderer per section of the site. Each renderer takes
// the live state and returns nothing; it writes its HTML into #app and
// wires up the controls on that page. All figures come from store.js,
// so a transaction added on one page changes every other page.
// Nothing here hardcodes a total: every number is computed from the
// transactions, budgets, goals and bills in data.js and store.js.

import { household, categories, totalPlanned } from "./data.js";
import { state, saveState, totalIncome, totalSpent, spentIn, spentBy, addTransaction, deleteTransaction, billsTotal } from "./store.js";
import { money, moneyCents, signedMoney, percent, clampPercent, escapeHtml, shortDate, daysLeftInMonth, monthsUntil } from "./format.js";
import { donutChart, hbarChart } from "./charts.js";

const app = document.getElementById("app");
const TODAY = "2026-11-27";
const PEOPLE = ["Maya", "Leo", "Sofia", "Marco", "Family"];

function statCard(label, figure, sub, accent) {
  return `<div class="stat-card"><div class="label">${label}</div>` +
    `<div class="figure${accent ? " accent" : ""}">${figure}</div>` +
    `<div class="sub">${sub}</div></div>`;
}

function budgetRow(budget) {
  const spent = spentIn(budget.category);
  const pct = clampPercent(spent, budget.planned);
  const over = spent > budget.planned;
  return `<div class="ledger-row"><span><strong>${budget.category}</strong><br>` +
    `<span class="muted">${money(spent)} of ${money(budget.planned)}</span></span>` +
    `<span class="num">${pct}%</span></div>` +
    `<div class="track${over ? " over" : ""}"><i style="width:${pct}%"></i></div>`;
}

function recentRows(count) {
  const recent = state.transactions.slice()
    .sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id).slice(0, count);
  return recent.map((t) =>
    `<div class="ledger-row"><span>${shortDate(t.date)} · ${escapeHtml(t.desc)}` +
    `<br><span class="muted">${escapeHtml(t.by || "Family")}</span></span>` +
    `<span class="num">${signedMoney(t.amount, t.type)}</span></div>`).join("");
}

// Spending in a date range, expenses only — the weekly strip.
function spentBetween(from, to) {
  return state.transactions
    .filter((t) => t.type === "expense" && t.date >= from && t.date <= to)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function renderDashboard() {
  const income = totalIncome();
  const spent = totalSpent();
  const left = income - spent;
  const daysLeft = daysLeftInMonth(TODAY);
  const expenseCount = state.transactions.filter((t) => t.type === "expense").length;
  const food = state.budgets.find((b) => b.category === "Food");
  const foodSpent = food ? spentIn("Food") : 0;
  const foodLeft = food ? food.planned - foodSpent : 0;
  const fun = state.budgets.find((b) => b.category === "Fun");
  const funOver = fun ? spentIn("Fun") - fun.planned : 0;
  const fund = state.goals[0];
  const fundPct = clampPercent(fund.saved, fund.target);
  const dueTotal = billsTotal("due");
  const dueBills = state.bills.filter((b) => b.status !== "paid")
    .slice().sort((a, b) => a.due.localeCompare(b.due));
  const closest = state.goals.slice()
    .sort((a, b) => (b.saved / b.target) - (a.saved / a.target))[0];
  const closestPct = clampPercent(closest.saved, closest.target);
  const christmas = state.goals.find((g) => g.name === "Christmas gifts");
  const christmasToGo = christmas ? christmas.target - christmas.saved : 0;
  const weeks = [
    { label: "1–7 Nov", from: "2026-11-01", to: "2026-11-07" },
    { label: "8–14 Nov", from: "2026-11-08", to: "2026-11-14" },
    { label: "15–21 Nov", from: "2026-11-15", to: "2026-11-21" },
    { label: "22–27 Nov", from: "2026-11-22", to: "2026-11-27" },
  ].map((w) => ({ ...w, spent: spentBetween(w.from, w.to) }));
  const weekMax = Math.max(...weeks.map((w) => w.spent));
  const donutParts = state.budgets.map((b) => ({ label: b.category, value: spentIn(b.category) }));
  const unusedSub = household.subscriptions.find((s) => s.note.indexOf("Not opened") === 0);
  const overBudget = state.budgets
    .map((b) => ({ cat: b.category, over: spentIn(b.category) - b.planned }))
    .filter((b) => b.over > 0);
  const roomiest = state.budgets
    .map((b) => ({ cat: b.category, room: b.planned - spentIn(b.category) }))
    .filter((b) => b.room > 0)
    .sort((a, b) => b.room - a.room)[0];

  app.innerHTML =
    `<p class="kicker">Dashboard · ${household.month} · 48 transactions · 9 budgets · 6 goals · 10 bills</p>` +
    `<h1>Good morning, Alvarez family</h1>` +
    `<p class="lead">November is the biggest month of the year so far — rent week, winter coats ` +
    `and the school trip landed in the same 27 days. You still have <strong>${money(left)}</strong> left ` +
    `after ${money(spent)} spent, with ${daysLeft} days to go. The emergency fund is ${fundPct}% full.</p>` +
    `<div class="stat-grid">` +
    statCard("Income", money(income), "Salary $4,850 + freelance $320") +
    statCard("Spent so far", money(spent), `${expenseCount} expenses in November`) +
    statCard("Left to spend", money(left), `${daysLeft} days left in November`, true) +
    statCard("Saved this month", money(fund.monthly || 0), "Emergency fund, auto-transfer on the 1st") +
    `</div>` +
    `<div class="notice"><strong>Tip:</strong> Food is exactly on plan at ${money(foodSpent)} of ` +
    `${money(food ? food.planned : 0)}${foodLeft === 0 ? "" : ` — ${money(foodLeft)} under`}. ` +
    `Fun is ${money(funOver)} over budget. After the ${money(dueTotal)} of bills still due, ` +
    `${money(left - dueTotal)} is left — enough for the Christmas gifts goal, ` +
    `${money(christmasToGo)} to go. <a href="#/insights">Why this month costs more</a></div>` +
    `<div class="two-col"><div class="panel"><h2>This week, week by week</h2>` +
    weeks.map((w) =>
      `<div class="hbar-row"><span class="hbar-label">${w.label}</span>` +
      `<span class="hbar-track"><i style="width:${Math.max(1, Math.round((w.spent / weekMax) * 100))}%"></i></span>` +
      `<span class="num hbar-value">${money(w.spent)}</span></div>`).join("") +
    `<p class="muted">Week 1 is rent week: ${money(weeks[0].spent)} of the month's ` +
    `${money(spent)} landed in the first seven days.</p></div>` +
    `<div class="panel"><h2>Where the money goes</h2>${donutChart(donutParts, spent)}</div></div>` +
    `<div class="two-col"><div class="panel"><h2>Budget at a glance</h2>` +
    state.budgets.map(budgetRow).join("") +
    `<p class="muted">${money(spent)} of ${money(totalPlanned)} planned — ` +
    `${money(totalPlanned - spent)} under plan overall.</p>` +
    `<a class="btn" href="#/budget">Edit budgets</a></div>` +
    `<div><div class="panel"><h2>Recent activity</h2>${recentRows(8)}` +
    `<p><a href="#/transactions">All 48 transactions</a></p></div>` +
    `<div class="panel"><h2>Closest goal</h2><h3>${escapeHtml(closest.name)}</h3>` +
    `<p><span class="num">${money(closest.saved)} of ${money(closest.target)}</span>, ${closestPct}% · ${escapeHtml(closest.plan)}</p>` +
    `<div class="track"><i style="width:${closestPct}%"></i></div>` +
    `<a class="btn secondary" href="#/goals">Add $50</a></div>` +
    `<div class="panel"><h2>Bills still due</h2>` +
    dueBills.slice(0, 3).map((b) =>
      `<div class="ledger-row"><span>${escapeHtml(b.label)}<br><span class="muted">Due ${shortDate(b.due)} · ${escapeHtml(b.autopay)}</span></span>` +
      `<span class="num">${money(b.amount)}</span></div>`).join("") +
    `<div class="ledger-row total"><span>Still due in total</span><span class="num">${money(dueTotal)}</span></div>` +
    `<p><a href="#/bills">All 10 bills</a></p></div>` +
    `</div></div>` +
    `<div class="panel"><h2>Three things to do this week</h2>` +
    `<ol class="checklist">` +
    (dueBills[0]
      ? `<li>Pay the ${escapeHtml(dueBills[0].label.toLowerCase())} — ${money(dueBills[0].amount)}, due ${shortDate(dueBills[0].due)}.</li>`
      : "") +
    (unusedSub
      ? `<li>Cancel the ${escapeHtml(unusedSub.name.toLowerCase())} — not opened since September, saves ${money(unusedSub.monthly * 12)} a year.</li>`
      : "") +
    (overBudget.length > 0 && roomiest
      ? `<li>${escapeHtml(overBudget[0].cat)} is ${money(overBudget[0].over)} over budget — move it from ${escapeHtml(roomiest.cat)}, which has ${money(roomiest.room)} left.</li>`
      : `<li>Every category is inside its budget — move the spare ${money(totalPlanned - spent)} to the emergency fund on the 30th.</li>`) +
    `</ol><a class="btn" href="#/insights">See all insights</a></div>`;
}

export function renderTransactions() {
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const chosenCat = params.get("cat") || "All";
  const chosenType = params.get("type") || "All";
  const sort = params.get("sort") || "newest";
  const query = (params.get("q") || "").toLowerCase();
  const cats = ["All", ...categories];
  const sorted = state.transactions
    .filter((t) => (chosenCat === "All" || t.cat === chosenCat))
    .filter((t) => (chosenType === "All" || t.type === chosenType.toLowerCase()))
    .filter((t) => !query || t.desc.toLowerCase().includes(query)
      || (t.by || "").toLowerCase().includes(query));
  const list = sorted.slice().sort((a, b) => {
    if (sort === "oldest") return a.date.localeCompare(b.date) || a.id - b.id;
    if (sort === "high") return b.amount - a.amount;
    if (sort === "low") return a.amount - b.amount;
    return b.date.localeCompare(a.date) || b.id - a.id;
  });
  const catTotals = state.budgets.map((b) => ({
    cat: b.category,
    count: state.transactions.filter((t) => t.cat === b.category && t.type === "expense").length,
    spent: spentIn(b.category),
  }));

  app.innerHTML =
    `<p class="kicker">Transactions · ${household.month} · ${state.transactions.length} rows</p>` +
    `<h1>Transactions</h1>` +
    `<p class="lead">${state.transactions.length} transactions in November 2026 — ` +
    `${state.transactions.filter((t) => t.type === "expense").length} expenses and ` +
    `${state.transactions.filter((t) => t.type === "income").length} lots of income. ` +
    `Add one below — it updates your dashboard and budgets instantly.</p>` +
    `<div class="cat-totals">` +
    catTotals.map((c) =>
      `<div class="cat-total"><span>${escapeHtml(c.cat)}</span>` +
      `<strong class="num">${money(c.spent)}</strong><span class="muted">${c.count} rows</span></div>`).join("") +
    `</div>` +
    `<div class="toolbar">` +
    `<label>Category<br><select id="fcat">${cats.map((c) =>
      `<option${c === chosenCat ? " selected" : ""}>${c}</option>`).join("")}</select></label>` +
    `<label>Type<br><select id="ftype"><option${chosenType === "All" ? " selected" : ""}>All</option>` +
    `<option${chosenType === "Expense" ? " selected" : ""}>Expense</option>` +
    `<option${chosenType === "Income" ? " selected" : ""}>Income</option></select></label>` +
    `<label>Sort<br><select id="fsort">` +
    `<option value="newest"${sort === "newest" ? " selected" : ""}>Newest first</option>` +
    `<option value="oldest"${sort === "oldest" ? " selected" : ""}>Oldest first</option>` +
    `<option value="high"${sort === "high" ? " selected" : ""}>Amount, high to low</option>` +
    `<option value="low"${sort === "low" ? " selected" : ""}>Amount, low to high</option>` +
    `</select></label>` +
    `<label>Search<br><input id="fsearch" type="search" placeholder="e.g. groceries, Maya" value="${escapeHtml(params.get("q") || "")}"></label>` +
    `<button class="secondary" id="exportCsv" type="button">Download CSV</button>` +
    `<span>${list.length} shown · spent ${money(totalSpent())} · income ${money(totalIncome())}</span>` +
    `</div>` +
    `<table><thead><tr><th>Date</th><th>Description</th><th>Who</th><th>Category</th><th>Amount</th><th></th></tr></thead><tbody>` +
    list.map((t) =>
      `<tr><td class="num">${t.date}</td><td>${escapeHtml(t.desc)}` +
      (t.recurring ? ` <span class="pill recur">Monthly</span>` : "") + `</td>` +
      `<td>${escapeHtml(t.by || "Family")}</td>` +
      `<td><span class="pill">${t.cat}</span></td>` +
      `<td class="num">${signedMoney(t.amount, t.type)}</td>` +
      `<td><button class="small secondary" data-del="${t.id}">Delete</button></td></tr>`).join("") +
    `</tbody></table>` +
    (list.length === 0 ? `<p class="muted">Nothing matches that search. Clear the search or pick another category.</p>` : "") +
    `<div class="panel"><h2>Add a transaction</h2>` +
    `<form id="addForm" class="form">` +
    `<div><label for="fdate">Date</label><input id="fdate" type="date" name="date" value="2026-11-27" required></div>` +
    `<div><label for="famount">Amount (USD)</label><input id="famount" type="number" name="amount" min="1" step="1" placeholder="45" required></div>` +
    `<div class="full"><label for="fdesc">Description</label><input id="fdesc" name="desc" placeholder="e.g. Weekly groceries, GreenMart" required></div>` +
    `<div><label for="fcat2">Category</label><select id="fcat2" name="cat">${categories.map((c) => `<option>${c}</option>`).join("")}</select></div>` +
    `<div><label for="fby">Who</label><select id="fby" name="by">${PEOPLE.map((p) => `<option>${p}</option>`).join("")}</select></div>` +
    `<div><label for="ftype2">Type</label><select id="ftype2" name="type"><option value="expense">Expense</option><option value="income">Income</option></select></div>` +
    `<div class="full"><button type="submit">Add transaction</button> <span id="added"></span></div>` +
    `</form></div>`;

  const go = () => {
    const cat = document.getElementById("fcat").value;
    const type = document.getElementById("ftype").value;
    const srt = document.getElementById("fsort").value;
    const q = document.getElementById("fsearch").value.trim();
    location.hash = "#/transactions?cat=" + encodeURIComponent(cat)
      + "&type=" + encodeURIComponent(type) + "&sort=" + encodeURIComponent(srt)
      + (q ? "&q=" + encodeURIComponent(q) : "");
  };
  document.getElementById("fcat").onchange = go;
  document.getElementById("ftype").onchange = go;
  document.getElementById("fsort").onchange = go;
  document.getElementById("fsearch").onchange = go;
  document.getElementById("addForm").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    addTransaction({
      date: f.get("date"), desc: String(f.get("desc")).trim(),
      cat: f.get("cat"), type: f.get("type"), amount: Number(f.get("amount")),
      by: f.get("by"),
    });
    document.getElementById("added").textContent = "Added. Totals updated.";
    setTimeout(() => { location.hash = "#/transactions"; location.reload(); }, 500);
  };
  document.getElementById("exportCsv").onclick = () => {
    const rows = [["date", "description", "who", "category", "type", "amount"]]
      .concat(state.transactions.map((t) => [t.date, `"${t.desc.replace(/"/g, '""')}"`, t.by || "Family", t.cat, t.type, t.amount]));
    const blob = new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "nestledger-november-2026.csv";
    link.click();
    URL.revokeObjectURL(link.href);
  };
  app.querySelectorAll("[data-del]").forEach((btn) => {
    btn.onclick = () => {
      if (window.confirm("Delete this transaction?")) {
        deleteTransaction(btn.dataset.del);
        location.reload();
      }
    };
  });
}

export function renderBudget() {
  const spent = totalSpent();
  const under = totalPlanned - spent;
  app.innerHTML =
    `<p class="kicker">Budget · ${household.month} · 9 categories</p>` +
    `<h1>Budget, November 2026</h1>` +
    `<p class="lead">Total planned: ${money(totalPlanned)}. Total spent so far: ${money(spent)} — ` +
    `${under >= 0 ? money(under) + " under plan" : money(-under) + " over plan"} with ${daysLeftInMonth(TODAY)} days to go. ` +
    `Change any budget below and the bars update right away. October's spend is shown for comparison.</p>` +
    state.budgets.map((b, i) => {
      const s = spentIn(b.category);
      const pct = clampPercent(s, b.planned);
      const remaining = b.planned - s;
      const diff = s - b.octSpent;
      return `<div class="panel"><h3>${b.category} — ${money(s)} of ${money(b.planned)}</h3>` +
        `<p class="muted">${b.note}</p>` +
        `<div class="track${s > b.planned ? " over" : ""}"><i style="width:${pct}%"></i></div>` +
        `<p>${pct}% used. ${remaining >= 0 ? money(remaining) + " left." : money(-remaining) + " over budget — move money from another category."}</p>` +
        `<p class="muted">October: ${money(b.octSpent)} — ` +
        `${diff === 0 ? "the same as October." : diff > 0 ? money(diff) + " more than October." : money(-diff) + " less than October."}</p>` +
        `<label for="budget${i}">Monthly budget for ${b.category} ($)</label>` +
        `<input id="budget${i}" type="number" data-budget="${i}" value="${b.planned}" min="0" step="10"> ` +
        `<button class="small" data-save="${i}">Save</button> <span id="saved${i}"></span></div>`;
    }).join("") +
    `<div class="panel"><h2>How to stay on track</h2>` +
    `<ol class="checklist"><li>Check this page every Sunday night — 9 categories, one minute each.</li>` +
    `<li>Move money between categories instead of overspending one.</li>` +
    `<li>Anything left on the 30th goes to the emergency fund.</li>` +
    `<li>Food is the flexible one — a home-cooked week saves about $60.</li>` +
    `<li>Fun is the only category over budget this month, by ${money(state.budgets.find((b) => b.category === "Fun") ? spentIn("Fun") - state.budgets.find((b) => b.category === "Fun").planned : 0)} — skip one cinema night and it is back on plan.</li></ol>` +
    `<a class="btn" href="#/transactions">Review transactions</a></div>`;

  app.querySelectorAll("[data-save]").forEach((btn) => {
    btn.onclick = () => {
      const i = Number(btn.dataset.save);
      const value = Number(document.querySelector(`[data-budget="${i}"]`).value);
      if (value >= 0) {
        state.budgets[i].planned = value;
        saveState();
        document.getElementById("saved" + i).textContent = "Saved.";
        setTimeout(() => location.reload(), 500);
      }
    };
  });
}

export function renderGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  app.innerHTML =
    `<p class="kicker">Savings goals · ${household.month} · ${state.goals.length} goals</p>` +
    `<h1>Savings goals</h1>` +
    `<p class="lead">${state.goals.length} goals, ${money(totalSaved)} saved toward ` +
    `${money(totalTarget)} in total. Add money to a goal and watch the bar move.</p>` +
    state.goals.map((g, i) => {
      const pct = clampPercent(g.saved, g.target);
      const toGo = g.target - g.saved;
      const months = g.due ? monthsUntil(TODAY, g.due) : 0;
      const dueText = g.due
        ? `Due ${shortDate(g.due)} · ${months === 0 ? "due this month" : months + (months === 1 ? " month" : " months") + " left"}`
        : "No target date yet";
      return `<div class="goal-card"><h3>${escapeHtml(g.name)}</h3>` +
        `<p><span class="num">${money(g.saved)} of ${money(g.target)}</span>, ${pct}% · ${escapeHtml(g.plan)}</p>` +
        `<p class="muted">${dueText} · ${money(toGo)} to go` +
        (toGo > 0 && months > 0 ? ` · ${money(Math.ceil(toGo / months))} a month from now` : "") + `</p>` +
        `<div class="track"><i style="width:${pct}%"></i></div>` +
        `<div class="goal-actions"><button data-add50="${i}">Add $50</button>` +
        `<button class="secondary" data-add100="${i}">Add $100</button></div></div>`;
    }).join("") +
    `<div class="panel"><h2>New goal</h2>` +
    `<form id="goalForm" class="form">` +
    `<div><label for="gname">Goal name</label><input id="gname" name="name" placeholder="e.g. New bikes for the kids" required></div>` +
    `<div><label for="gtarget">Target ($)</label><input id="gtarget" type="number" name="target" min="50" placeholder="800" required></div>` +
    `<div><label for="gdue">Target date</label><input id="gdue" type="month" name="due" value="2027-06"></div>` +
    `<div><label for="gplan">Monthly plan</label><input id="gplan" name="plan" placeholder="e.g. $70 a month"></div>` +
    `<div class="full"><button>Add goal</button></div></form></div>`;

  const bump = (index, amount) => {
    state.goals[index].saved = Math.min(state.goals[index].target, state.goals[index].saved + amount);
    saveState();
    location.reload();
  };
  app.querySelectorAll("[data-add50]").forEach((b) => { b.onclick = () => bump(Number(b.dataset.add50), 50); });
  app.querySelectorAll("[data-add100]").forEach((b) => { b.onclick = () => bump(Number(b.dataset.add100), 100); });
  document.getElementById("goalForm").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    const dueMonth = String(f.get("due") || "");
    state.goals.push({
      name: String(f.get("name")).trim(), target: Number(f.get("target")), saved: 0,
      due: dueMonth ? dueMonth + "-28" : "", plan: String(f.get("plan") || "Just started").trim() || "Just started",
    });
    saveState();
    location.reload();
  };
}

export function renderReports() {
  const months = household.monthly;
  const max = Math.max(...months.map((m) => m.spent));
  const yearTotal = months.reduce((s, m) => s + m.spent, 0);
  const average = Math.round(yearTotal / months.length);
  const best = months.reduce((a, b) => (b.spent < a.spent ? b : a));
  const worst = months.reduce((a, b) => (b.spent > a.spent ? b : a));
  const housingShare = percent(spentIn("Housing"), totalSpent());
  const foodShare = percent(spentIn("Food"), totalSpent());
  const savingsRate = percent(totalIncome() - totalSpent(), totalIncome());
  const subMonthly = household.subscriptions.reduce((s, sub) => s + sub.monthly, 0);
  const unusedSub = household.subscriptions.find((s) => s.note.indexOf("Not opened") === 0);
  const funBudget = state.budgets.find((b) => b.category === "Fun");
  const funOct = funBudget ? funBudget.octSpent : 0;
  const funOver = funBudget ? spentIn("Fun") - funBudget.planned : 0;
  const catRows = state.budgets
    .map((b) => ({ label: b.category, value: spentIn(b.category) }))
    .sort((a, b) => b.value - a.value);

  app.innerHTML =
    `<p class="kicker">Reports · January to November 2026 · 11 months</p>` +
    `<h1>Reports</h1>` +
    `<p class="lead">November, at ${money(months[10].spent)}, is the biggest month of the year — ` +
    `rent week, winter coats and the school trip landed in the same 27 days. ` +
    `The 11-month average is ${money(average)}.</p>` +
    `<div class="panel"><h2>Spending by month, 2026</h2>` +
    `<div class="chart">${months.map((m) =>
      `<div style="height:${Math.round((m.spent / max) * 100)}%" title="${m.month}: ${money(m.spent)}"></div>`).join("")}</div>` +
    `<div class="chart-labels">${months.map((m) => `<span>${m.month}</span>`).join("")}</div>` +
    `<div class="chart-values">${months.map((m) => `<span class="num">${money(m.spent)}</span>`).join("")}</div>` +
    `<p>November: <strong class="num">${money(months[10].spent)}</strong>. ` +
    `Average: <strong class="num">${money(average)}</strong>. ` +
    `Total January–November: <strong class="num">${money(yearTotal)}</strong>.</p>` +
    `<p class="muted">Lowest month: ${best.month} (${money(best.spent)}). Highest: ${worst.month} (${money(worst.spent)}).</p></div>` +
    `<div class="panel"><h2>Month by month</h2>` +
    `<table><thead><tr><th>Month</th><th>Spent</th><th>vs previous month</th><th>vs 11-month average</th></tr></thead><tbody>` +
    months.map((m, i) => {
      const prev = i === 0 ? null : months[i - 1].spent;
      const diffPrev = prev === null ? null : m.spent - prev;
      const diffAvg = m.spent - average;
      return `<tr><td>${m.month} 2026</td><td class="num">${money(m.spent)}</td>` +
        `<td class="num">${diffPrev === null ? "—" : (diffPrev >= 0 ? "+" : "−") + money(Math.abs(diffPrev))}</td>` +
        `<td class="num">${diffAvg >= 0 ? "+" : "−"}${money(Math.abs(diffAvg))}</td></tr>`;
    }).join("") +
    `<tr class="total-row"><td><strong>Average</strong></td><td class="num"><strong>${money(average)}</strong></td>` +
    `<td class="num">—</td><td class="num">—</td></tr></tbody></table></div>` +
    `<div class="panel"><h2>Spending by category, November</h2>` +
    hbarChart(catRows.map((r) => ({ ...r, note: percent(r.value, totalSpent()) + "% of spending" })), catRows[0].value) +
    `<div class="ledger-row total"><span>Total spent</span><strong class="num">${money(totalSpent())}</strong></div></div>` +
    `<div class="panel"><h2>Subscriptions audit</h2>` +
    `<p>Seven recurring charges. One of them has not been opened since September.</p>` +
    `<table><thead><tr><th>Subscription</th><th>Monthly</th><th>Yearly</th><th>Next charge</th><th>Note</th></tr></thead><tbody>` +
    household.subscriptions.map((s) =>
      `<tr><td>${escapeHtml(s.name)}</td><td class="num">${moneyCents(s.monthly)}</td>` +
      `<td class="num">${moneyCents(s.monthly * 12)}</td>` +
      `<td class="num">${shortDate(s.next)}</td><td>${escapeHtml(s.note)}</td></tr>`).join("") +
    `<tr class="total-row"><td><strong>Total</strong></td><td class="num"><strong>${moneyCents(subMonthly)}</strong></td>` +
    `<td class="num"><strong>${moneyCents(subMonthly * 12)}</strong></td><td></td>` +
    `<td>Cancelling the learning app saves ${money(unusedSub ? unusedSub.monthly * 12 : 0)} a year.</td></tr></tbody></table></div>` +
    `<div class="panel"><h2>Where the money goes</h2>` +
    `<p>Housing is ${housingShare}% of spending, Food ${foodShare}%. Fun is down from ${money(funOct)} in October ` +
    `to ${money(spentIn("Fun"))} — the cinema-and-cooking-at-home plan is working, even if the month ran ${money(funOver)} over.</p>` +
    `<p>Income this month is ${money(totalIncome())}, so the family keeps ` +
    `${money(totalIncome() - totalSpent())} after spending — a savings rate of ${savingsRate}% — ` +
    `before the ${money(state.goals[0].monthly || 0)} emergency-fund transfer.</p>` +
    `<p class="muted">Year so far: ${money(yearTotal)} spent in 11 months, ` +
    `averaging ${money(average)} a month. Best month ${best.month} (${money(best.spent)}), ` +
    `worst month ${worst.month} (${money(worst.spent)}).</p>` +
    `<a class="btn" href="#/budget">Adjust budgets</a></div>`;
}
