# NestLedger v2 — 48 transactions, 9 budgets, 6 goals, 10 bills, 7 subscriptions, 7 sections, 11-month reports

[![make.fun](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ldpapay/nestledger-household-budget/rank.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ldpapay/nestledger-household-budget/reward.svg)](https://make.fun/c/best-household-budget-site-20261126-1457)

NestLedger is a household budget planner for the Alvarez family, November 2026.
It is an entry for the make.fun bounty
[Make the best household budget site](https://make.fun/c/best-household-budget-site-20261126-1457).

## What it does

- **Dashboard** — income $5,170, spending $3,831, money left $1,339, a
  week-by-week spending strip, a category donut with legend, budget at a
  glance for all 9 categories, the 8 most recent transactions, the closest
  savings goal, the bills still due, and three things to do this week.
- **Transactions** — all 48 November transactions, filterable by category
  and by type, sortable, searchable, with per-category totals, a Monthly
  badge on recurring charges, and who each row was for. Add, delete and
  CSV download. Adding one updates the dashboard and budgets instantly.
- **Budget** — one panel per category for all 9 budgets ($3,844 planned)
  with what was spent against what was planned, an editable monthly budget
  for each, and October's actual spend for comparison.
- **Goals** — six savings goals ($6,305 saved toward $12,150) with progress
  bars, target dates and months left; add $50 or $100, or start a new goal.
- **Bills** — all 10 fixed payments with due date, amount, Paid / Due /
  Scheduled status and autopay note; $1,943 paid, $214 still due, $120
  scheduled. Mark one paid and it lands in the ledger; add a new bill.
- **Insights** — eight findings worked out live from the ledger: biggest
  expense day, most frequent merchant, the subscription to cancel
  ($108 a year), food against October, weekend vs weekday spending,
  spending per person, the 50/30/20 split, and a December forecast.
- **Reports** — spending by month for 2026 with values, a full January–
  November table against the previous month and the average, spending by
  category as horizontal bars, a 7-subscription audit ($269.47 a month),
  and the year summary: $36,151 spent, $3,286 a month on average.

All figures are real data for the Alvarez family in November 2026, and
every figure on every page is computed from the same transactions,
budgets, goals and bills — nothing is typed in twice.
Everything is stored only in the visitor's browser (local storage): there
is no account, no sign-in and no network request. The site is plain static
files under `app/` — open `app/index.html`, or serve it with:

```sh
node serve.ts
# then open http://localhost:8080
```

## Design

Hallmark Specimen: a printed ledger. Warm paper, dark ink, one blue accent,
serif headlines, mono figures, hairline rules and a double rule where a
section closes. It works on a desktop and on a phone.

## Layout

- `app/index.html` — page shell and navigation
- `app/style.css` — the Hallmark Specimen theme
- `app/data.js` — the family's November figures: 48 transactions, 9 budgets,
  6 goals, 10 bills, 7 subscriptions, 11 months
- `app/format.js` — money, percentages, dates, safe HTML
- `app/store.js` — the live ledger in local storage
- `app/charts.js` — the donut chart and horizontal bars, drawn as SVG and divs
- `app/views.js` — one renderer per section: dashboard, transactions, budget,
  goals, reports
- `app/insights.js` — the bills and insights renderers
- `app/main.js` — the hash router
- `main.ts` — the make.fun hand-in program
- `screenshots/` — screenshots of the site running

## License

MIT — see `LICENSE`.
