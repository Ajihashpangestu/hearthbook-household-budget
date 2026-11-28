// Hearthbook sample household: the Hartleys, November 2026.
// Every figure on screen is computed from these records, so the totals,
// category bars and insights always agree with the transaction list.

export const household = {
  name: "The Hartley Household",
  monthLabel: "November 2026",
  today: "2026-11-28",
  members: [
    { name: "Maya", role: "Teacher", income: "Salary, paid on the 1st" },
    { name: "Daniel", role: "Freelance designer", income: "Client invoices, mid-month" },
    { name: "Leo & June", role: "Kids, 9 and 6", income: "School and activities" },
  ],
};

export const categories = [
  { id: "housing", label: "Housing", color: "#0f4c4c", budget: 1700, kind: "need" },
  { id: "groceries", label: "Groceries", color: "#3e7d4e", budget: 620, kind: "need" },
  { id: "dining", label: "Dining out", color: "#d96f4e", budget: 220, kind: "want" },
  { id: "transport", label: "Transport", color: "#4e7fa8", budget: 280, kind: "need" },
  { id: "utilities", label: "Utilities", color: "#8a6db8", budget: 260, kind: "need" },
  { id: "health", label: "Health", color: "#c2516b", budget: 180, kind: "need" },
  { id: "kids", label: "Kids & school", color: "#d9a441", budget: 220, kind: "need" },
  { id: "fun", label: "Entertainment", color: "#5b8c8a", budget: 150, kind: "want" },
  { id: "subs", label: "Subscriptions", color: "#7a7f52", budget: 90, kind: "want" },
  { id: "shopping", label: "Shopping", color: "#a85e7d", budget: 280, kind: "want" },
];

export const accounts = ["Checking", "Savings", "Credit card"];

// type: "income" adds money, "expense" spends it. Amounts are positive.
export const seedTransactions = [
  { id: "t01", date: "2026-11-01", payee: "Maya — school salary", category: "income", account: "Checking", type: "income", amount: 3420 },
  { id: "t02", date: "2026-11-01", payee: "Rent — Maple Street flat", category: "housing", account: "Checking", type: "expense", amount: 1550 },
  { id: "t03", date: "2026-11-02", payee: "FreshMart Market", category: "groceries", account: "Credit card", type: "expense", amount: 96.4 },
  { id: "t04", date: "2026-11-03", payee: "City Electric", category: "utilities", account: "Checking", type: "expense", amount: 118.6 },
  { id: "t05", date: "2026-11-04", payee: "Metro transit passes", category: "transport", account: "Checking", type: "expense", amount: 90 },
  { id: "t06", date: "2026-11-05", payee: "Noodle House", category: "dining", account: "Credit card", type: "expense", amount: 42.5 },
  { id: "t07", date: "2026-11-06", payee: "FreshMart Market", category: "groceries", account: "Credit card", type: "expense", amount: 112.2 },
  { id: "t08", date: "2026-11-07", payee: "Pharmacy — Leo inhaler refill", category: "health", account: "Checking", type: "expense", amount: 38.9 },
  { id: "t09", date: "2026-11-08", payee: "School lunch accounts", category: "kids", account: "Checking", type: "expense", amount: 84 },
  { id: "t10", date: "2026-11-09", payee: "Fuel — Route 9 station", category: "transport", account: "Credit card", type: "expense", amount: 52.3 },
  { id: "t11", date: "2026-11-10", payee: "Internet — home fibre", category: "utilities", account: "Checking", type: "expense", amount: 69 },
  { id: "t12", date: "2026-11-11", payee: "Streaming & music bundle", category: "subs", account: "Credit card", type: "expense", amount: 27.98 },
  { id: "t13", date: "2026-11-12", payee: "Daniel — client invoice #214", category: "income", account: "Checking", type: "income", amount: 1980 },
  { id: "t14", date: "2026-11-12", payee: "Green Grocer co-op", category: "groceries", account: "Checking", type: "expense", amount: 88.7 },
  { id: "t15", date: "2026-11-13", payee: "Pizza night with neighbours", category: "dining", account: "Credit card", type: "expense", amount: 64.2 },
  { id: "t16", date: "2026-11-14", payee: "Winter boots — June", category: "shopping", account: "Credit card", type: "expense", amount: 59.99 },
  { id: "t17", date: "2026-11-15", payee: "Water & sewer", category: "utilities", account: "Checking", type: "expense", amount: 44.1 },
  { id: "t18", date: "2026-11-16", payee: "FreshMart Market", category: "groceries", account: "Credit card", type: "expense", amount: 104.8 },
  { id: "t19", date: "2026-11-17", payee: "Dentist — Maya check-up", category: "health", account: "Checking", type: "expense", amount: 75 },
  { id: "t20", date: "2026-11-18", payee: "Bus & parking top-up", category: "transport", account: "Checking", type: "expense", amount: 36.5 },
  { id: "t21", date: "2026-11-19", payee: "Sushi lunch — Daniel", category: "dining", account: "Credit card", type: "expense", amount: 31.4 },
  { id: "t22", date: "2026-11-20", payee: "Swimming lessons — Leo", category: "kids", account: "Checking", type: "expense", amount: 65 },
  { id: "t23", date: "2026-11-21", payee: "Cinema — family matinee", category: "fun", account: "Credit card", type: "expense", amount: 48 },
  { id: "t24", date: "2026-11-22", payee: "FreshMart Market", category: "groceries", account: "Credit card", type: "expense", amount: 97.6 },
  { id: "t25", date: "2026-11-23", payee: "Phone plan — two lines", category: "utilities", account: "Checking", type: "expense", amount: 84 },
  { id: "t26", date: "2026-11-24", payee: "Bakery & coffee", category: "dining", account: "Credit card", type: "expense", amount: 28.7 },
  { id: "t27", date: "2026-11-24", payee: "Home storage boxes", category: "shopping", account: "Credit card", type: "expense", amount: 43.5 },
  { id: "t28", date: "2026-11-25", payee: "Savings interest", category: "income", account: "Savings", type: "income", amount: 18.4 },
  { id: "t29", date: "2026-11-26", payee: "Taco truck Friday", category: "dining", account: "Credit card", type: "expense", amount: 39.8 },
  { id: "t30", date: "2026-11-26", payee: "Board game — family night", category: "fun", account: "Checking", type: "expense", amount: 34.99 },
  { id: "t31", date: "2026-11-27", payee: "Green Grocer co-op", category: "groceries", account: "Checking", type: "expense", amount: 76.3 },
  { id: "t32", date: "2026-11-27", payee: "Cloud storage & news", category: "subs", account: "Credit card", type: "expense", amount: 19.98 },
  { id: "t33", date: "2026-11-27", payee: "Birthday gift — cousin Ana", category: "shopping", account: "Credit card", type: "expense", amount: 45 },
  { id: "t34", date: "2026-11-28", payee: "Farmers market", category: "groceries", account: "Checking", type: "expense", amount: 52.1 },
];

export const seedGoals = [
  { id: "g1", label: "Emergency fund", saved: 8400, target: 12000, due: "2027-06-30", note: "Six months of essentials" },
  { id: "g2", label: "Family trip to the coast", saved: 1150, target: 2400, due: "2027-03-15", note: "Four nights, train + cottage" },
  { id: "g3", label: "New laptop for Maya", saved: 620, target: 1100, due: "2027-01-31", note: "School work and photos" },
];

export const seedBills = [
  { id: "b1", label: "City Electric", amount: 128.4, due: "2026-11-30", autopay: true, paid: false },
  { id: "b2", label: "Rent — Maple Street flat", amount: 1550, due: "2026-12-01", autopay: false, paid: false },
  { id: "b3", label: "Internet — home fibre", amount: 69, due: "2026-12-03", autopay: true, paid: false },
  { id: "b4", label: "Phone plan — two lines", amount: 84, due: "2026-12-05", autopay: true, paid: false },
  { id: "b5", label: "Home insurance", amount: 142, due: "2026-12-08", autopay: true, paid: false },
  { id: "b6", label: "Water & sewer", amount: 46.2, due: "2026-12-10", autopay: false, paid: false },
];

// Six months of household cashflow, for the trend chart.
export const cashflow = [
  { month: "Jun", income: 5210, spending: 4480 },
  { month: "Jul", income: 5340, spending: 4615 },
  { month: "Aug", income: 5290, spending: 4390 },
  { month: "Sep", income: 5480, spending: 4525 },
  { month: "Oct", income: 5395, spending: 4440 },
];

// October spending per category, so insights can say what changed.
export const lastMonthByCategory = {
  housing: 1550, groceries: 612, dining: 186, transport: 248, utilities: 298,
  health: 96, kids: 172, fun: 121, subs: 52, shopping: 204,
};

// Account balances at 28 November, for the net-worth report.
export const balances = [
  { account: "Checking", amount: 4210.55 },
  { account: "Savings", amount: 9860.2 },
  { account: "Credit card", amount: -612.4 },
];

// The household's one debt: a credit-card balance being paid down monthly.
export const debt = {
  label: "Credit card payoff",
  balance: 612.4,
  startingBalance: 1840,
  apr: 19.9,
  monthlyPayment: 150,
  payoffDate: "2027-03-31",
};
