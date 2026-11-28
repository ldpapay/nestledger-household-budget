// data.js — the Alvarez family's November 2026 figures, kept apart from
// the code that shows them, so a figure can be checked in one place.
//
// Income: Maya's salary lands on the 1st, Leo's freelance on the 7th.
// Budgets: what the family agreed to spend per category this month.
// Each budget also carries October's actual spend, so every page can
// compare this month with last month. Goals: six things they are saving
// for, each with a target date. Monthly: what the family actually spent
// in each month of 2026 — November equals the transactions below.
// Bills: the ten fixed payments of the month, paid, due or scheduled.
// Subscriptions: the seven recurring charges, one of them unused since
// September. Every transaction carries who it was for, in `by`.

export const household = {
  name: "Alvarez family",
  month: "November 2026",
  members: 4,
  income: [
    { label: "Salary — Maya Alvarez", amount: 4850, day: "1 Nov" },
    { label: "Freelance design — Leo Alvarez", amount: 320, day: "7 Nov" },
  ],
  budgets: [
    { category: "Housing", planned: 1450, octSpent: 1450, note: "Rent, Maple Street apartment" },
    { category: "Food", planned: 820, octSpent: 764, note: "Groceries, market and takeaway" },
    { category: "Transport", planned: 340, octSpent: 298, note: "Bus passes, fuel and train" },
    { category: "Utilities", planned: 310, octSpent: 287, note: "Electricity, water, internet, phone" },
    { category: "Health", planned: 220, octSpent: 196, note: "Pharmacy, dentist and gym" },
    { category: "Fun", planned: 260, octSpent: 312, note: "Cinema, gifts and books" },
    { category: "Kids & School", planned: 280, octSpent: 246, note: "Piano, swimming, trips and coats" },
    { category: "Subscriptions", planned: 64, octSpent: 61, note: "Streaming, music, apps and paper" },
    { category: "Giving", planned: 100, octSpent: 80, note: "Church, food bank and fundraisers" },
  ],
  goals: [
    { name: "Emergency fund", target: 6000, saved: 4350, due: "2027-03-31", monthly: 650, plan: "$650 a month until March 2027" },
    { name: "Summer trip to Lisbon", target: 2400, saved: 980, due: "2027-06-30", plan: "$210 a month, flights in June" },
    { name: "New washing machine", target: 750, saved: 620, due: "2026-12-31", plan: "Almost there — $130 to go" },
    { name: "New bikes for the kids", target: 900, saved: 210, due: "2027-04-30", plan: "$60 a month, Sofia's birthday ride" },
    { name: "Christmas gifts", target: 600, saved: 145, due: "2026-12-24", plan: "$115 a month, 24 days to go" },
    { name: "Roof repair fund", target: 1500, saved: 0, due: "2027-09-30", plan: "Starts in January, $150 a month" },
  ],
  monthly: [
    { month: "Jan", spent: 3120 }, { month: "Feb", spent: 2980 },
    { month: "Mar", spent: 3410 }, { month: "Apr", spent: 3050 },
    { month: "May", spent: 3280 }, { month: "Jun", spent: 3560 },
    { month: "Jul", spent: 3390 }, { month: "Aug", spent: 3210 },
    { month: "Sep", spent: 3080 }, { month: "Oct", spent: 3240 },
    { month: "Nov", spent: 3831 },
  ],
  bills: [
    { id: 1, label: "Rent, Maple Street apartment", amount: 1450, due: "2026-11-01", status: "paid", autopay: "Autopay on the 1st" },
    { id: 2, label: "Piano lessons, Sofia", amount: 120, due: "2026-11-02", status: "paid", autopay: "Manual, paid 2 Nov" },
    { id: 3, label: "Gym membership, Leo", amount: 45, due: "2026-11-03", status: "paid", autopay: "Autopay" },
    { id: 4, label: "Electricity bill", amount: 128, due: "2026-11-04", status: "paid", autopay: "Autopay" },
    { id: 5, label: "Swimming club, Marco", amount: 60, due: "2026-11-05", status: "paid", autopay: "Autopay" },
    { id: 6, label: "Internet + phone", amount: 89, due: "2026-11-10", status: "paid", autopay: "Autopay" },
    { id: 7, label: "Water bill — second half", amount: 51, due: "2026-11-17", status: "paid", autopay: "Manual, paid 17 Nov" },
    { id: 8, label: "Car insurance", amount: 118, due: "2026-11-28", status: "due", autopay: "Autopay on the 28th" },
    { id: 9, label: "Bus passes — December", amount: 96, due: "2026-11-30", status: "due", autopay: "Manual" },
    { id: 10, label: "Piano lessons, Sofia — December", amount: 120, due: "2026-12-02", status: "scheduled", autopay: "Manual" },
  ],
  subscriptions: [
    { name: "Netflix", monthly: 15.49, next: "2026-12-10", note: "Family plan, 4 screens" },
    { name: "Spotify Family", monthly: 16.99, next: "2026-12-12", note: "Maya, Leo and the kids" },
    { name: "Gym membership, Leo", monthly: 45, next: "2026-12-03", note: "3 visits a week in November" },
    { name: "Piano lessons, Sofia", monthly: 120, next: "2026-12-02", note: "Every Monday, Mrs. Hart" },
    { name: "Swimming club, Marco", monthly: 60, next: "2026-12-05", note: "Saturdays, Riverside pool" },
    { name: "Cloud storage", monthly: 2.99, next: "2026-12-15", note: "Family photos, 200 GB" },
    { name: "Kids' learning app", monthly: 9, next: "2026-12-21", note: "Not opened since September — cancel to save $108 a year" },
  ],
};

export const seedTransactions = [
  { id: 1, date: "2026-11-01", desc: "Rent, Maple Street apartment", cat: "Housing", type: "expense", amount: 1450, by: "Family" },
  { id: 2, date: "2026-11-01", desc: "Salary, Maya Alvarez", cat: "Income", type: "income", amount: 4850, by: "Maya" },
  { id: 3, date: "2026-11-02", desc: "Piano lessons, Sofia", cat: "Kids & School", type: "expense", amount: 120, by: "Sofia" },
  { id: 4, date: "2026-11-03", desc: "Weekly groceries, GreenMart", cat: "Food", type: "expense", amount: 186, by: "Maya" },
  { id: 5, date: "2026-11-03", desc: "Gym membership, Leo", cat: "Health", type: "expense", amount: 45, by: "Leo" },
  { id: 6, date: "2026-11-03", desc: "Electricity bill", cat: "Utilities", type: "expense", amount: 128, by: "Family" },
  { id: 7, date: "2026-11-05", desc: "Swimming club, Marco", cat: "Kids & School", type: "expense", amount: 60, by: "Marco" },
  { id: 8, date: "2026-11-06", desc: "Bus passes, family", cat: "Transport", type: "expense", amount: 96, by: "Family" },
  { id: 9, date: "2026-11-07", desc: "Freelance design, Leo Alvarez", cat: "Income", type: "income", amount: 320, by: "Leo" },
  { id: 10, date: "2026-11-07", desc: "Bakery, Sunday", cat: "Food", type: "expense", amount: 18, by: "Maya" },
  { id: 11, date: "2026-11-08", desc: "Groceries, GreenMart", cat: "Food", type: "expense", amount: 142, by: "Maya" },
  { id: 12, date: "2026-11-08", desc: "Church collection", cat: "Giving", type: "expense", amount: 25, by: "Family" },
  { id: 13, date: "2026-11-09", desc: "School trip, Sofia", cat: "Kids & School", type: "expense", amount: 38, by: "Sofia" },
  { id: 14, date: "2026-11-10", desc: "Internet + phone", cat: "Utilities", type: "expense", amount: 89, by: "Family" },
  { id: 15, date: "2026-11-10", desc: "Netflix", cat: "Subscriptions", type: "expense", amount: 15, by: "Family", recurring: true },
  { id: 16, date: "2026-11-11", desc: "Pharmacy, Sofia", cat: "Health", type: "expense", amount: 64, by: "Sofia" },
  { id: 17, date: "2026-11-12", desc: "Fuel, family car", cat: "Transport", type: "expense", amount: 58, by: "Leo" },
  { id: 18, date: "2026-11-12", desc: "Spotify Family", cat: "Subscriptions", type: "expense", amount: 17, by: "Family", recurring: true },
  { id: 19, date: "2026-11-13", desc: "Donation, food bank", cat: "Giving", type: "expense", amount: 40, by: "Family" },
  { id: 20, date: "2026-11-14", desc: "Cinema night, family of 4", cat: "Fun", type: "expense", amount: 72, by: "Family" },
  { id: 21, date: "2026-11-14", desc: "Parking, city centre", cat: "Transport", type: "expense", amount: 8, by: "Leo" },
  { id: 22, date: "2026-11-15", desc: "Groceries, farmers market", cat: "Food", type: "expense", amount: 98, by: "Maya" },
  { id: 23, date: "2026-11-15", desc: "Cloud storage", cat: "Subscriptions", type: "expense", amount: 3, by: "Leo", recurring: true },
  { id: 24, date: "2026-11-16", desc: "Vitamins, pharmacy", cat: "Health", type: "expense", amount: 18, by: "Maya" },
  { id: 25, date: "2026-11-16", desc: "Winter coats, Sofia & Marco", cat: "Kids & School", type: "expense", amount: 34, by: "Family" },
  { id: 26, date: "2026-11-17", desc: "Water bill", cat: "Utilities", type: "expense", amount: 51, by: "Family" },
  { id: 27, date: "2026-11-18", desc: "Newspaper subscription", cat: "Subscriptions", type: "expense", amount: 12, by: "Maya", recurring: true },
  { id: 28, date: "2026-11-19", desc: "Dentist check, Leo", cat: "Health", type: "expense", amount: 81, by: "Leo" },
  { id: 29, date: "2026-11-20", desc: "Groceries, GreenMart", cat: "Food", type: "expense", amount: 164, by: "Maya" },
  { id: 30, date: "2026-11-20", desc: "First-aid kit, pharmacy", cat: "Health", type: "expense", amount: 9, by: "Maya" },
  { id: 31, date: "2026-11-21", desc: "Train tickets, weekend visit", cat: "Transport", type: "expense", amount: 133, by: "Family" },
  { id: 32, date: "2026-11-21", desc: "Board game night", cat: "Fun", type: "expense", amount: 26, by: "Family" },
  { id: 33, date: "2026-11-21", desc: "Kids' learning app", cat: "Subscriptions", type: "expense", amount: 9, by: "Sofia", recurring: true },
  { id: 34, date: "2026-11-22", desc: "Birthday gift, Grandma Rosa", cat: "Fun", type: "expense", amount: 48, by: "Family" },
  { id: 35, date: "2026-11-22", desc: "Birthday cake, Grandma Rosa", cat: "Fun", type: "expense", amount: 34, by: "Family" },
  { id: 36, date: "2026-11-23", desc: "Workbooks, Marco", cat: "Kids & School", type: "expense", amount: 12, by: "Marco" },
  { id: 37, date: "2026-11-24", desc: "Takeaway dinner, Friday", cat: "Food", type: "expense", amount: 94, by: "Family" },
  { id: 38, date: "2026-11-24", desc: "Neighbour's fundraiser", cat: "Giving", type: "expense", amount: 20, by: "Maya" },
  { id: 39, date: "2026-11-25", desc: "Books + school supplies", cat: "Fun", type: "expense", amount: 78, by: "Sofia" },
  { id: 40, date: "2026-11-25", desc: "Heating top-up", cat: "Utilities", type: "expense", amount: 16, by: "Family" },
  { id: 41, date: "2026-11-25", desc: "Mobile top-up, Leo", cat: "Utilities", type: "expense", amount: 24, by: "Leo" },
  { id: 42, date: "2026-11-26", desc: "Groceries, GreenMart", cat: "Food", type: "expense", amount: 87, by: "Maya" },
  { id: 43, date: "2026-11-26", desc: "Fuel, family car", cat: "Transport", type: "expense", amount: 41, by: "Leo" },
  { id: 44, date: "2026-11-26", desc: "School photos", cat: "Kids & School", type: "expense", amount: 16, by: "Family" },
  { id: 45, date: "2026-11-27", desc: "School lunch money, Sofia", cat: "Food", type: "expense", amount: 22, by: "Sofia" },
  { id: 46, date: "2026-11-27", desc: "Market vegetables", cat: "Food", type: "expense", amount: 9, by: "Maya" },
  { id: 47, date: "2026-11-27", desc: "Charity run sponsor", cat: "Giving", type: "expense", amount: 15, by: "Leo" },
  { id: 48, date: "2026-11-27", desc: "Movie rental, family night", cat: "Fun", type: "expense", amount: 6, by: "Family" },
];

export const categories = ["Housing", "Food", "Transport", "Utilities", "Health", "Fun", "Kids & School", "Subscriptions", "Giving", "Income"];

export const totalPlanned = household.budgets.reduce((sum, b) => sum + b.planned, 0);
