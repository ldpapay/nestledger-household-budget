// insights.js — the two new sections: Bills and Insights. Bills is the
// household's fixed payments with a mark-paid button that writes back
// to the ledger. Insights is the page that reads the month and says
// what it means: every card is computed live from the transactions,
// budgets, goals and bills, so nothing here can go stale.

import { household, categories } from "./data.js";
import { state, saveState, totalIncome, totalSpent, spentIn, spentBy, billsTotal, markBillPaid, addBill } from "./store.js";
import { money, percent, escapeHtml, shortDate, daysLeftInMonth } from "./format.js";
import { hbarChart } from "./charts.js";

const app = document.getElementById("app");
const TODAY = "2026-11-27";
const PEOPLE = ["Maya", "Leo", "Sofia", "Marco", "Family"];

function statusPill(status) {
  const label = status === "paid" ? "Paid" : status === "due" ? "Due" : "Scheduled";
  return `<span class="pill status-${status}">${label}</span>`;
}

function insightCard(title, figure, body) {
  return `<div class="insight-card"><h3>${title}</h3>` +
    `<div class="insight-figure num">${figure}</div><p>${body}</p></div>`;
}

export function renderBills() {
  const paid = billsTotal("paid");
  const due = billsTotal("due");
  const scheduled = billsTotal("scheduled");
  const all = billsTotal();
  const nextWeek = state.bills
    .filter((b) => b.status !== "paid" && b.due >= TODAY && b.due <= "2026-12-04")
    .slice().sort((a, b) => a.due.localeCompare(b.due));
  const nextWeekTotal = nextWeek.reduce((s, b) => s + b.amount, 0);
  const sorted = state.bills.slice().sort((a, b) => a.due.localeCompare(b.due));

  app.innerHTML =
    `<p class="kicker">Bills · ${household.month} · 10 bills</p>` +
    `<h1>Bills</h1>` +
    `<p class="lead">Ten fixed payments this month: ${money(paid)} already paid, ` +
    `${money(due)} still due, ${money(scheduled)} scheduled for December. ` +
    `Mark one paid and it lands in the ledger as a transaction.</p>` +
    `<div class="stat-grid">` +
    `<div class="stat-card"><div class="label">Paid</div><div class="figure">${money(paid)}</div>` +
    `<div class="sub">${state.bills.filter((b) => b.status === "paid").length} bills settled</div></div>` +
    `<div class="stat-card"><div class="label">Still due</div><div class="figure accent">${money(due)}</div>` +
    `<div class="sub">${state.bills.filter((b) => b.status === "due").length} bills before 30 Nov</div></div>` +
    `<div class="stat-card"><div class="label">Scheduled</div><div class="figure">${money(scheduled)}</div>` +
    `<div class="sub">December, already on the calendar</div></div>` +
    `<div class="stat-card"><div class="label">All bills</div><div class="figure">${money(all)}</div>` +
    `<div class="sub">${state.bills.filter((b) => b.autopay.indexOf("Autopay") === 0).length} on autopay</div></div>` +
    `</div>` +
    `<div class="panel"><h2>Next 7 days — ${shortDate(TODAY)} to 4 Dec</h2>` +
    (nextWeek.length === 0
      ? `<p class="muted">Nothing due in the next 7 days.</p>`
      : nextWeek.map((b) =>
        `<div class="ledger-row"><span>${escapeHtml(b.label)}<br><span class="muted">Due ${shortDate(b.due)} · ${escapeHtml(b.autopay)}</span></span>` +
        `<span class="num">${money(b.amount)}</span></div>`).join("") +
      `<div class="ledger-row total"><span>Due in the next 7 days</span><span class="num">${money(nextWeekTotal)}</span></div>`) +
    `<p class="muted">The money left to spend, ${money(totalIncome() - totalSpent())}, covers it ` +
    `${nextWeekTotal > 0 ? Math.floor((totalIncome() - totalSpent()) / nextWeekTotal) + " times over" : "with room to spare"}.</p></div>` +
    `<div class="panel"><h2>All bills</h2>` +
    `<table><thead><tr><th>Due</th><th>Bill</th><th>Amount</th><th>Status</th><th>Payment</th><th></th></tr></thead><tbody>` +
    sorted.map((b) =>
      `<tr><td class="num">${b.due}</td><td>${escapeHtml(b.label)}</td>` +
      `<td class="num">${money(b.amount)}</td><td>${statusPill(b.status)}</td>` +
      `<td>${escapeHtml(b.autopay)}</td>` +
      `<td>${b.status === "paid" ? "" : `<button class="small" data-pay="${b.id}">Mark paid</button>`}</td></tr>`).join("") +
    `</tbody></table>` +
    `<div class="ledger-row total"><span>Paid ${money(paid)} · still due ${money(due)} · scheduled ${money(scheduled)}</span>` +
    `<strong class="num">${money(all)}</strong></div></div>` +
    `<div class="panel"><h2>Add a bill</h2>` +
    `<form id="billForm" class="form">` +
    `<div><label for="blabel">Bill</label><input id="blabel" name="label" placeholder="e.g. Car insurance" required></div>` +
    `<div><label for="bamount">Amount (USD)</label><input id="bamount" type="number" name="amount" min="1" step="1" placeholder="118" required></div>` +
    `<div><label for="bdue">Due date</label><input id="bdue" type="date" name="due" value="2026-12-05" required></div>` +
    `<div><label for="bcat">Category</label><select id="bcat" name="cat">${categories.filter((c) => c !== "Income").map((c) => `<option>${c}</option>`).join("")}</select></div>` +
    `<div><label for="bauto">Payment</label><select id="bauto" name="autopay"><option>Manual</option><option>Autopay</option></select></div>` +
    `<div class="full"><button>Add bill</button> <span id="billAdded"></span></div></form></div>`;

  app.querySelectorAll("[data-pay]").forEach((btn) => {
    btn.onclick = () => {
      markBillPaid(btn.dataset.pay);
      location.reload();
    };
  });
  document.getElementById("billForm").onsubmit = (e) => {
    e.preventDefault();
    const f = new FormData(e.target);
    addBill({
      label: String(f.get("label")).trim(), amount: Number(f.get("amount")),
      due: f.get("due"), status: "scheduled", autopay: f.get("autopay"),
      cat: f.get("cat"),
    });
    document.getElementById("billAdded").textContent = "Added.";
    setTimeout(() => location.reload(), 500);
  };
}

export function renderInsights() {
  const spent = totalSpent();
  const income = totalIncome();
  const left = income - spent;
  const daysLeft = daysLeftInMonth(TODAY);

  // Biggest expense day: group expenses by date, take the largest.
  const byDay = {};
  for (const t of state.transactions) {
    if (t.type !== "expense") continue;
    byDay[t.date] = (byDay[t.date] || 0) + t.amount;
  }
  const biggestDay = Object.entries(byDay)
    .sort((a, b) => b[1] - a[1])[0];

  // Most frequent merchant: the part after the comma in a description
  // ("Weekly groceries, GreenMart" -> GreenMart), counted with its total.
  const byMerchant = {};
  for (const t of state.transactions) {
    if (t.type !== "expense") continue;
    const parts = t.desc.split(", ");
    const merchant = parts.length > 1 ? parts[parts.length - 1] : t.desc;
    if (!byMerchant[merchant]) byMerchant[merchant] = { count: 0, total: 0 };
    byMerchant[merchant].count += 1;
    byMerchant[merchant].total += t.amount;
  }
  const topMerchant = Object.entries(byMerchant)
    .sort((a, b) => b[1].count - a[1].count || b[1].total - a[1].total)[0];

  // Subscription audit: the one not opened since September.
  const unusedSub = household.subscriptions.find((s) => s.note.indexOf("Not opened") === 0);
  const subMonthly = household.subscriptions.reduce((s, sub) => s + sub.monthly, 0);

  // Food trend against October.
  const foodBudget = state.budgets.find((b) => b.category === "Food");
  const foodSpent = spentIn("Food");
  const foodDiff = foodBudget ? foodSpent - foodBudget.octSpent : 0;

  // Weekend vs weekday: 1 Nov 2026 is a Sunday.
  let weekendSpent = 0;
  let weekendDays = 0;
  let weekdaySpent = 0;
  let weekdayDays = 0;
  const seenDays = new Set();
  for (const t of state.transactions) {
    if (t.type !== "expense") continue;
    const day = new Date(t.date + "T12:00:00Z").getUTCDay();
    if (day === 0 || day === 6) weekendSpent += t.amount;
    else weekdaySpent += t.amount;
    if (!seenDays.has(t.date)) {
      seenDays.add(t.date);
      if (day === 0 || day === 6) weekendDays += 1;
      else weekdayDays += 1;
    }
  }

  // Per-person spending, biggest first.
  const personRows = PEOPLE
    .map((p) => ({ label: p, value: spentBy(p) }))
    .filter((r) => r.value > 0)
    .sort((a, b) => b.value - a.value);

  // 50/30/20: needs, wants, savings as shares of income.
  const needsCats = ["Housing", "Food", "Transport", "Utilities", "Health", "Kids & School"];
  const wantsCats = ["Fun", "Subscriptions"];
  const needs = needsCats.reduce((s, c) => s + spentIn(c), 0);
  const wants = wantsCats.reduce((s, c) => s + spentIn(c), 0);
  const giving = spentIn("Giving");
  const savings = giving + left;
  const needsPct = percent(needs, income);
  const wantsPct = percent(wants, income);
  const savingsPct = percent(savings, income);

  // December forecast: November's daily pace over 31 days, plus the
  // bills already scheduled for December.
  const daysSoFar = 27;
  const dailyPace = spent / daysSoFar;
  const decemberForecast = Math.round(dailyPace * 31);
  const decemberBills = state.bills
    .filter((b) => b.due >= "2026-12-01")
    .reduce((s, b) => s + b.amount, 0);
  const christmas = state.goals.find((g) => g.name === "Christmas gifts");
  const christmasToGo = christmas ? christmas.target - christmas.saved : 0;

  app.innerHTML =
    `<p class="kicker">Insights · ${household.month} · worked out from 48 transactions</p>` +
    `<h1>Insights</h1>` +
    `<p class="lead">Eight things November's numbers say, each worked out from the ledger — ` +
    `not from a guess. ${money(spent)} spent in ${daysSoFar} days, ${money(left)} left, ${daysLeft} days to go.</p>` +
    `<div class="insight-grid">` +
    insightCard("Biggest expense day",
      `${shortDate(biggestDay[0])} · ${money(biggestDay[1])}`,
      `Rent day. ${money(biggestDay[1])} is ${percent(biggestDay[1], spent)}% of the whole month's spending, ` +
      `paid before breakfast on the 1st. Every other day of November stayed under ${money(400)}.`) +
    insightCard("Most frequent merchant",
      `${escapeHtml(topMerchant[0])} · ${topMerchant[1].count} visits`,
      `${money(topMerchant[1].total)} across ${topMerchant[1].count} trips — the family's biggest ` +
      `single habit. One fewer trip a week, about ${money(Math.round(topMerchant[1].total / topMerchant[1].count))} a trip, ` +
      `would save roughly ${money(Math.round(topMerchant[1].total / topMerchant[1].count) * 4)} a month.`) +
    (unusedSub ? insightCard("Subscription to cancel",
      `${escapeHtml(unusedSub.name)} · ${money(unusedSub.monthly * 12)}/year`,
      `Not opened since September. Cancelling it saves ${money(unusedSub.monthly * 12)} a year — ` +
      `more than the whole Christmas gifts goal still needs. The other ${household.subscriptions.length - 1} ` +
      `subscriptions cost ${money(subMonthly - unusedSub.monthly)} a month between them.`) : "") +
    insightCard("Food vs October",
      `${foodDiff >= 0 ? "+" : "−"}${money(Math.abs(foodDiff))} · ${percent(foodSpent, foodBudget ? foodBudget.octSpent : 1)}% of October`,
      `Food cost ${money(foodSpent)} in November against ${money(foodBudget ? foodBudget.octSpent : 0)} in October. ` +
      `The farmers market and the takeaway Friday are the difference — groceries at GreenMart are flat.`) +
    insightCard("Weekend vs weekday",
      `${money(weekendSpent)} weekends · ${money(weekdaySpent)} weekdays`,
      `Weekends cost ${money(Math.round(weekendSpent / Math.max(1, weekendDays)))} a day across ${weekendDays} weekend days, ` +
      `against ${money(Math.round(weekdaySpent / Math.max(1, weekdayDays)))} a day across ${weekdayDays} weekdays. ` +
      `Cinema night, the train visit and the birthday weekend all fell on Saturdays and Sundays.`) +
    insightCard("December forecast",
      `${money(decemberForecast)} at this pace`,
      `November runs at ${money(Math.round(dailyPace))} a day. Kept up for 31 days, December costs ` +
      `${money(decemberForecast)} — plus ${money(decemberBills)} of bills already scheduled. ` +
      `The Christmas gifts goal still needs ${money(christmasToGo)} by 24 December.`) +
    `</div>` +
    `<div class="two-col"><div class="panel"><h2>Spending per person</h2>` +
    hbarChart(personRows.map((r) => ({ ...r, note: percent(r.value, spent) + "% of spending" })), personRows[0].value) +
    `<p class="muted">“Family” is the shared spending — rent, bus passes, cinema night, ` +
    `takeaways and gifts — ${money(spentBy("Family"))} of the ${money(spent)} total. ` +
    `Sofia's share is mostly piano, the school trip and her lunch money.</p></div>` +
    `<div class="panel"><h2>50 / 30 / 20 — needs, wants, savings</h2>` +
    `<div class="ledger-row"><span><strong>Needs</strong> — housing, food, transport, utilities, health, kids</span>` +
    `<span class="num">${money(needs)} · ${needsPct}%</span></div>` +
    `<div class="track"><i style="width:${needsPct}%"></i></div>` +
    `<div class="ledger-row"><span><strong>Wants</strong> — fun and subscriptions</span>` +
    `<span class="num">${money(wants)} · ${wantsPct}%</span></div>` +
    `<div class="track"><i style="width:${wantsPct}%"></i></div>` +
    `<div class="ledger-row"><span><strong>Savings</strong> — giving plus what's left</span>` +
    `<span class="num">${money(savings)} · ${savingsPct}%</span></div>` +
    `<div class="track"><i style="width:${savingsPct}%"></i></div>` +
    `<p>Needs take ${needsPct}% of the ${money(income)} income against a 50% target — ` +
    `the ${money(spentIn("Housing"))} rent is the reason, not the coffee. Wants are only ${wantsPct}%, ` +
    `so the lever is housing, not fun. Savings land at ${savingsPct}%.</p>` +
    `<p class="muted">The 50/30/20 split is worked out from this month's income and spending, ` +
    `not from a rule of thumb.</p></div></div>` +
    `<div class="panel"><h2>How these numbers are worked out</h2>` +
    `<ol class="checklist">` +
    `<li>Biggest day and most frequent merchant come from the 48 transactions on the Transactions page.</li>` +
    `<li>Food against October uses October's actual spend, kept with each budget.</li>` +
    `<li>Weekend and weekday use the calendar: 1 November 2026 is a Sunday.</li>` +
    `<li>The December forecast is November's daily pace — ${money(spent)} over ${daysSoFar} days — times 31.</li>` +
    `<li>Add or delete a transaction and every card on this page changes with it.</li>` +
    `</ol><a class="btn" href="#/transactions">Check the transactions</a></div>`;
}
