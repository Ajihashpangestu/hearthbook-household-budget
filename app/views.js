// One render function per page. Each takes the household state and returns
// the page markup; main.js wires the buttons and forms after rendering.
import { household, categories, accounts, cashflow, lastMonthByCategory, balances, debt } from "./data.js";
import { money, donutChart, budgetBar, progressBar, cashflowChart, shareBar } from "./charts.js";

export function categoryOf(id) {
  return categories.find((c) => c.id === id) || { id, label: "Income", color: "#3e7d4e", budget: 0, kind: "need" };
}

export function spentByCategory(transactions) {
  const spent = {};
  for (const c of categories) spent[c.id] = 0;
  for (const t of transactions) {
    if (t.type === "expense" && spent[t.category] !== undefined) spent[t.category] += t.amount;
  }
  return spent;
}

export function monthTotals(transactions) {
  let income = 0;
  let spending = 0;
  for (const t of transactions) {
    if (t.type === "income") income += t.amount;
    else spending += t.amount;
  }
  const left = income - spending;
  return { income, spending, left, savingsRate: income > 0 ? (left / income) * 100 : 0 };
}

export function formatDate(iso) {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

function statusChip(spent, budget) {
  if (spent > budget) return `<span class="chip chip-over">${money(spent - budget)} over</span>`;
  const pct = budget > 0 ? (spent / budget) * 100 : 0;
  if (pct >= 90) return `<span class="chip chip-warn">${money(budget - spent)} left</span>`;
  return `<span class="chip chip-ok">${money(budget - spent)} left</span>`;
}

function buildInsights(state) {
  const spent = spentByCategory(state.transactions);
  const totals = monthTotals(state.transactions);
  const insights = [];
  for (const c of categories) {
    const budget = state.budgets[c.id];
    if (spent[c.id] > budget) {
      insights.push({
        tone: "warn",
        title: `${c.label} is ${money(spent[c.id] - budget)} over budget`,
        body: `${money(spent[c.id])} spent against a ${money(budget)} budget (${Math.round((spent[c.id] / budget) * 100)}%). October came to ${money(lastMonthByCategory[c.id])}.`,
      });
    }
  }
  const soon = state.bills.filter((b) => !b.paid && b.due <= "2026-12-05");
  const soonTotal = soon.reduce((sum, b) => sum + b.amount, 0);
  insights.push({
    tone: totals.left >= soonTotal ? "ok" : "warn",
    title: `${money(soonTotal)} of bills due by 5 Dec`,
    body: totals.left >= soonTotal
      ? `Money left (${money(totals.left)}) covers them, rent included. ${money(totals.left - soonTotal)} stays free after they clear.`
      : `Money left (${money(totals.left)}) falls short by ${money(soonTotal - totals.left)}. Move savings or trim a category.`,
  });
  const groceryChange = ((spent.groceries - lastMonthByCategory.groceries) / lastMonthByCategory.groceries) * 100;
  insights.push({
    tone: groceryChange <= 0 ? "ok" : "note",
    title: `Groceries ${groceryChange <= 0 ? "down" : "up"} ${Math.abs(Math.round(groceryChange))}% on October`,
    body: `${money(spent.groceries)} so far against ${money(lastMonthByCategory.groceries)} last month, with two days of November left.`,
  });
  insights.push({
    tone: totals.savingsRate >= 20 ? "ok" : "note",
    title: `Saving ${Math.round(totals.savingsRate)}% of income this month`,
    body: totals.savingsRate >= 20
      ? "Ahead of the household 20% target. The coast trip goal can take an extra top-up."
      : "Below the household 20% target. The budget planner shows where to rebalance.",
  });
  return insights.slice(0, 4);
}

function decemberCalendar(state, full) {
  const dueByDay = {};
  for (const b of state.bills) {
    if (b.due.startsWith("2026-12-")) dueByDay[Number(b.due.slice(8))] = b;
  }
  const heads = ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"]
    .map((d) => `<span class="cal-head">${d}</span>`).join("");
  const blanks = `<span class="cal-day cal-blank"></span>`;
  const days = Array.from({ length: 31 }, (_, i) => i + 1).map((day) => {
    const bill = dueByDay[day];
    if (!bill) return `<span class="cal-day">${day}</span>`;
    const cls = bill.paid ? "cal-day cal-paid" : "cal-day cal-due";
    const detail = full
      ? `<span class="cal-amt">${bill.label.split(" — ")[0]} ${money(bill.amount)}</span>`
      : `<span class="cal-amt">${money(bill.amount)}</span>`;
    return `<span class="${cls}" title="${bill.label}: ${money(bill.amount)}${bill.paid ? " (paid)" : ""}">${day}${detail}</span>`;
  }).join("");
  return `<div class="cal-grid${full ? " cal-full" : " cal-compact"}">${heads}${blanks}${days}</div>`;
}

function whatIfResults(state) {
  const spent = spentByCategory(state.transactions);
  const { category, cut } = state.whatIf;
  const saving = (spent[category] * cut) / 100;
  const debtMonthsNow = debt.balance / debt.monthlyPayment;
  const debtMonthsNew = debt.balance / (debt.monthlyPayment + saving);
  const payoff = new Date(2026, 10, 28);
  payoff.setDate(payoff.getDate() + Math.round(debtMonthsNew * 30.44));
  const goal = [...state.goals].sort((a, b) => a.due.localeCompare(b.due))[0];
  const monthsToGoal = Math.max(Math.ceil((new Date(goal.due) - new Date(household.today)) / (30 * 86400000)), 1);
  const goalMonthsNew = (goal.target - goal.saved) / ((goal.target - goal.saved) / monthsToGoal + saving);
  return {
    saving,
    debtSooner: Math.max(debtMonthsNow - debtMonthsNew, 0),
    payoffLabel: payoff.toLocaleDateString("en-GB", { month: "short", year: "numeric" }),
    goal,
    goalSooner: Math.max(monthsToGoal - goalMonthsNew, 0),
  };
}

export function renderDashboard(state) {
  const spent = spentByCategory(state.transactions);
  const totals = monthTotals(state.transactions);
  const slices = categories
    .map((c) => ({ label: c.label, color: c.color, value: spent[c.id] }))
    .filter((s) => s.value > 0)
    .sort((a, b) => b.value - a.value);
  const topBars = categories
    .map((c) => ({ ...c, spent: spent[c.id], budget: state.budgets[c.id] }))
    .sort((a, b) => b.spent / b.budget - a.spent / a.budget)
    .slice(0, 5);
  const months = [...cashflow, { month: "Nov*", income: Math.round(totals.income), spending: Math.round(totals.spending) }];
  const upcoming = state.bills.filter((b) => !b.paid).slice(0, 1);
  const insights = buildInsights(state);
  const recent = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 4);

  return `
  <section class="kpi-row">
    <article class="kpi"><span class="kpi-label">Income</span><strong class="kpi-value">${money(totals.income)}</strong><span class="kpi-sub">Salary, invoices & interest</span></article>
    <article class="kpi"><span class="kpi-label">Spending</span><strong class="kpi-value">${money(totals.spending)}</strong><span class="kpi-sub">${state.transactions.filter((t) => t.type === "expense").length} expenses tracked</span></article>
    <article class="kpi kpi-accent"><span class="kpi-label">Money left</span><strong class="kpi-value">${money(totals.left)}</strong><span class="kpi-sub">After all November spending</span></article>
    <article class="kpi"><span class="kpi-label">Savings rate</span><strong class="kpi-value">${Math.round(totals.savingsRate)}%</strong><span class="kpi-sub">Household target: 20%</span></article>
  </section>
  <section class="grid-main">
    <article class="card">
      <h2>Where the money went</h2>
      <div class="donut-wrap">${donutChart(slices, totals.spending)}
        <ul class="legend">${slices.slice(0, 5).map((s) => `<li><span class="dot" style="background:${s.color}"></span>${s.label}<strong>${money(s.value)}</strong></li>`).join("")}</ul>
      </div>
    </article>
    <article class="card">
      <h2>Budget vs actual</h2>
      ${topBars.map((c) => `<div class="budget-row"><div class="budget-head"><span>${c.label}</span><span>${money(c.spent)} <em>/ ${money(c.budget)}</em></span></div>${budgetBar(c.spent, c.budget, c.color)}</div>`).join("")}
      <a class="card-link" href="#/planner">Open the budget planner</a>
    </article>
    <article class="card">
      <h2>Income vs spending</h2>
      ${cashflowChart(months)}
      <p class="legend-inline"><span class="dot" style="background:#3e7d4e"></span>Income <span class="dot" style="background:#d96f4e"></span>Spending <em>*November so far</em></p>
    </article>
  </section>
  <section class="grid-sub">
    <article class="card">
      <h2>Bills calendar — December</h2>
      ${decemberCalendar(state, false)}
      ${upcoming.map((b) => `<div class="bill-row"><div><strong>${b.label}</strong><span>Due ${formatDate(b.due)}${b.autopay ? " · autopay" : ""}</span></div><strong>${money(b.amount)}</strong></div>`).join("")}
      <a class="card-link" href="#/goals">All bills and goals</a>
    </article>
    <article class="card">
      <h2>Savings goals</h2>
      ${state.goals.map((g) => `<div class="goal-mini"><div class="budget-head"><span>${g.label}</span><span>${money(g.saved)} <em>/ ${money(g.target)}</em></span></div>${progressBar(g.saved, g.target, "#0f4c4c")}</div>`).join("")}
      <p class="networth-line">Net worth <strong>${money(balances.reduce((sum, b) => sum + b.amount, 0))}</strong> · card debt ${money(debt.balance)}, clear by ${formatDate(debt.payoffDate)}</p>
      <div class="goal-mini"><div class="budget-head"><span>Card payoff</span><span>${Math.round(((debt.startingBalance - debt.balance) / debt.startingBalance) * 100)}% paid</span></div>${progressBar(debt.startingBalance - debt.balance, debt.startingBalance, "#d96f4e")}</div>
      <a class="card-link" href="#/goals">Top up a goal</a>
    </article>
    <article class="card">
      <h2>Household insights</h2>
      ${insights.slice(0, 2).map((i) => `<div class="insight insight-${i.tone}"><strong>${i.title}</strong><p>${i.body}</p></div>`).join("")}
    </article>
    <article class="card">
      <h2>Latest activity</h2>
      ${recent.map((t) => `<div class="bill-row"><div><strong>${t.payee}</strong><span>${formatDate(t.date)} · ${categoryOf(t.category).label}</span></div><strong class="${t.type === "income" ? "amount-in" : ""}">${t.type === "income" ? "+" : "-"}${money(t.amount)}</strong></div>`).join("")}
      <a class="card-link" href="#/transactions">All transactions</a>
    </article>
  </section>`;
}

function transactionForm(state) {
  const editing = state.transactions.find((t) => t.id === state.editingId);
  const draft = editing || { date: household.today, payee: "", category: "groceries", account: "Checking", type: "expense", amount: "" };
  const catOptions = categories.map((c) => `<option value="${c.id}"${draft.category === c.id ? " selected" : ""}>${c.label}</option>`).join("");
  const accOptions = accounts.map((a) => `<option${draft.account === a ? " selected" : ""}>${a}</option>`).join("");
  return `
  <article class="card form-card">
    <h2>${editing ? "Edit transaction" : "Add a transaction"}</h2>
    <form id="tx-form">
      <label>Payee<input name="payee" required value="${draft.payee}" placeholder="e.g. FreshMart Market"></label>
      <div class="form-pair">
        <label>Amount<input name="amount" type="number" min="0.01" step="0.01" required value="${draft.amount}" placeholder="0.00"></label>
        <label>Date<input name="date" type="date" required value="${draft.date}"></label>
      </div>
      <div class="form-pair">
        <label>Type<select name="type"><option value="expense"${draft.type === "expense" ? " selected" : ""}>Expense</option><option value="income"${draft.type === "income" ? " selected" : ""}>Income</option></select></label>
        <label>Category<select name="category">${catOptions}</select></label>
      </div>
      <label>Account<select name="account">${accOptions}</select></label>
      <div class="form-actions">
        <button class="btn btn-primary" type="submit">${editing ? "Save changes" : "Add transaction"}</button>
        ${editing ? `<button class="btn" type="button" data-action="cancel-edit">Cancel</button>` : ""}
      </div>
      <p class="form-note">Totals, charts and insights update as soon as you save.</p>
    </form>
  </article>`;
}

export function renderTransactions(state) {
  const { q, cat, type } = state.filters;
  const rows = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date))
    .filter((t) => (cat === "all" || t.category === cat || (cat === "income" && t.type === "income")))
    .filter((t) => type === "all" || t.type === type)
    .filter((t) => t.payee.toLowerCase().includes(q.toLowerCase()));
  const shownTotal = rows.reduce((sum, t) => sum + (t.type === "income" ? t.amount : -t.amount), 0);
  const catOptions = `<option value="all">All categories</option><option value="income"${cat === "income" ? " selected" : ""}>Income</option>` +
    categories.map((c) => `<option value="${c.id}"${cat === c.id ? " selected" : ""}>${c.label}</option>`).join("");

  return `
  <section class="tx-layout">
    <article class="card tx-card">
      <div class="filter-bar">
        <input id="tx-search" type="search" placeholder="Search payees…" value="${q}" aria-label="Search payees">
        <select id="tx-cat" aria-label="Filter by category">${catOptions}</select>
        <select id="tx-type" aria-label="Filter by type">
          <option value="all"${type === "all" ? " selected" : ""}>Income & expenses</option>
          <option value="expense"${type === "expense" ? " selected" : ""}>Expenses only</option>
          <option value="income"${type === "income" ? " selected" : ""}>Income only</option>
        </select>
      </div>
      <p class="tx-summary">${rows.length} transactions shown · net <strong>${shownTotal >= 0 ? "+" : "-"}${money(Math.abs(shownTotal))}</strong></p>
      <table class="tx-table">
        <thead><tr><th>Date</th><th>Payee</th><th>Category</th><th>Account</th><th class="num">Amount</th><th></th></tr></thead>
        <tbody>
        ${rows.map((t) => `<tr>
          <td class="tx-date">${formatDate(t.date)}</td>
          <td>${t.payee}</td>
          <td><span class="dot" style="background:${categoryOf(t.category).color}"></span>${categoryOf(t.category).label}</td>
          <td>${t.account}</td>
          <td class="num ${t.type === "income" ? "amount-in" : ""}">${t.type === "income" ? "+" : "-"}${money(t.amount)}</td>
          <td class="tx-actions"><button class="btn btn-small" data-action="edit" data-id="${t.id}">Edit</button><button class="btn btn-small btn-danger" data-action="delete" data-id="${t.id}">Delete</button></td>
        </tr>`).join("")}
        </tbody>
      </table>
    </article>
    ${transactionForm(state)}
  </section>`;
}

export function renderPlanner(state) {
  const spent = spentByCategory(state.transactions);
  const totals = monthTotals(state.transactions);
  const allocated = categories.reduce((sum, c) => sum + state.budgets[c.id], 0);
  const needs = categories.filter((c) => c.kind === "need").reduce((sum, c) => sum + spent[c.id], 0);
  const wants = categories.filter((c) => c.kind === "want").reduce((sum, c) => sum + spent[c.id], 0);
  const saved = Math.max(totals.left, 0);
  const daysLeft = 2;
  const safePerDay = Math.max((allocated - totals.spending) / daysLeft, 0);
  const whatIf = whatIfResults(state);
  const whatIfCat = categoryOf(state.whatIf.category);

  return `
  <section class="planner-top">
    <article class="card">
      <h2>50 / 30 / 20 check</h2>
      ${shareBar([
        { label: "Needs", value: needs, color: "#0f4c4c" },
        { label: "Wants", value: wants, color: "#d96f4e" },
        { label: "Saved", value: saved, color: "#3e7d4e" },
      ])}
      <ul class="split-legend">
        <li><span class="dot" style="background:#0f4c4c"></span>Needs <strong>${money(needs)}</strong> <em>${Math.round((needs / totals.income) * 100)}% of income</em></li>
        <li><span class="dot" style="background:#d96f4e"></span>Wants <strong>${money(wants)}</strong> <em>${Math.round((wants / totals.income) * 100)}%</em></li>
        <li><span class="dot" style="background:#3e7d4e"></span>Saved <strong>${money(saved)}</strong> <em>${Math.round((saved / totals.income) * 100)}%</em></li>
      </ul>
      <p class="form-note">Aim: 50% needs, 30% wants, 20% saved. This household is ahead on saving.</p>
    </article>
    <article class="card planner-summary">
      <h2>November plan</h2>
      <div class="summary-row"><span>Income</span><strong>${money(totals.income)}</strong></div>
      <div class="summary-row"><span>Budget allocated</span><strong>${money(allocated)}</strong></div>
      <div class="summary-row"><span>Not yet allocated</span><strong>${money(totals.income - allocated)}</strong></div>
      <div class="summary-row"><span>Spent so far</span><strong>${money(totals.spending)}</strong></div>
      <div class="summary-row"><span>Safe to spend per day</span><strong>${money(safePerDay)}</strong></div>
      <p class="form-note">For the last ${daysLeft} days of November, after every category budget.</p>
    </article>
    <article class="card whatif-card">
      <h2>What-if planner</h2>
      <div class="whatif-selects">
        <label>Cut category<select id="whatif-cat">${categories.map((c) => `<option value="${c.id}"${state.whatIf.category === c.id ? " selected" : ""}>${c.label}</option>`).join("")}</select></label>
        <label>Cut by<select id="whatif-cut">${[10, 25, 50].map((p) => `<option value="${p}"${state.whatIf.cut === p ? " selected" : ""}>${p}%</option>`).join("")}</select></label>
      </div>
      <div class="summary-row"><span>Saves each month</span><strong>${money(whatIf.saving)}</strong></div>
      <div class="summary-row"><span>Card payoff</span><strong>${whatIf.payoffLabel}</strong></div>
      <div class="summary-row"><span>${whatIf.goal.label}</span><strong>${whatIf.goalSooner.toFixed(1)} mo sooner</strong></div>
      <p class="form-note">Cutting ${whatIfCat.label} by ${state.whatIf.cut}% clears the card about ${whatIf.debtSooner.toFixed(1)} months sooner.</p>
    </article>
  </section>
  <article class="card">
    <h2>Category budgets</h2>
    <form id="move-form" class="move-form">
      <span>Move money:</span>
      <input type="number" min="1" step="1" value="25" name="amount" aria-label="Amount to move">
      <span>from</span>
      <select name="from" aria-label="Move from category">${categories.map((c) => `<option value="${c.id}"${c.id === "shopping" ? " selected" : ""}>${c.label}</option>`).join("")}</select>
      <span>to</span>
      <select name="to" aria-label="Move to category">${categories.map((c) => `<option value="${c.id}"${c.id === "utilities" ? " selected" : ""}>${c.label}</option>`).join("")}</select>
      <button class="btn btn-small btn-primary" type="submit">Move</button>
      <span class="move-hint">Cover an over-budget category from one with room to spare.</span>
    </form>
    ${categories.map((c) => {
      const budget = state.budgets[c.id];
      const pct = Math.round((spent[c.id] / budget) * 100);
      return `<div class="planner-row">
        <div class="planner-name"><span class="dot" style="background:${c.color}"></span><strong>${c.label}</strong><span class="planner-kind">${c.kind === "need" ? "Need" : "Want"}</span></div>
        <div class="planner-bar">${budgetBar(spent[c.id], budget, c.color)}<span>${money(spent[c.id])} spent · ${pct}%</span></div>
        ${statusChip(spent[c.id], budget)}
        <label class="budget-input">Budget $<input type="number" min="0" step="10" value="${budget}" data-budget="${c.id}" aria-label="${c.label} budget"></label>
      </div>`;
    }).join("")}
  </article>`;
}

export function renderGoals(state) {
  const totals = monthTotals(state.transactions);
  const billsTotal = state.bills.filter((b) => !b.paid).reduce((sum, b) => sum + b.amount, 0);
  return `
  <section class="goals-grid">
    ${state.goals.map((g) => {
      const pct = Math.round((g.saved / g.target) * 100);
      const months = Math.max(Math.ceil((new Date(g.due) - new Date(household.today)) / (30 * 86400000)), 1);
      const monthly = Math.ceil((g.target - g.saved) / months);
      return `<article class="card goal-card">
        <h2>${g.label}</h2>
        <p class="goal-note">${g.note}</p>
        <strong class="goal-pct">${pct}%</strong>
        ${progressBar(g.saved, g.target, "#3e7d4e")}
        <div class="summary-row"><span>Saved</span><strong>${money(g.saved)}</strong></div>
        <div class="summary-row"><span>Target</span><strong>${money(g.target)}</strong></div>
        <div class="summary-row"><span>Still to go</span><strong>${money(g.target - g.saved)}</strong></div>
        <p class="form-note">About ${money(monthly)} a month reaches it by ${formatDate(g.due)}.</p>
        <form class="goal-form" data-goal="${g.id}">
          <input type="number" min="1" step="1" value="50" aria-label="Top-up amount">
          <button class="btn btn-primary" type="submit">Add top-up</button>
        </form>
      </article>`;
    }).join("")}
  </section>
  <article class="card calendar-card">
    <h2>December bills calendar</h2>
    ${decemberCalendar(state, true)}
    <p class="form-note">Highlighted days are due dates. Mark a bill paid below and its day turns green.</p>
  </article>
  <article class="card">
    <h2>Recurring bills</h2>
    <p class="form-note">${money(billsTotal)} still to pay · money left this month is ${money(totals.left)}.</p>
    <table class="tx-table">
      <thead><tr><th>Bill</th><th>Due</th><th>Autopay</th><th class="num">Amount</th><th>Status</th></tr></thead>
      <tbody>
      ${state.bills.map((b) => `<tr>
        <td>${b.label}</td><td class="tx-date">${formatDate(b.due)}</td><td>${b.autopay ? "Yes" : "Manual"}</td>
        <td class="num">${money(b.amount)}</td>
        <td>${b.paid ? `<span class="chip chip-ok">Paid</span>` : `<button class="btn btn-small" data-action="pay-bill" data-id="${b.id}">Mark paid</button>`}</td>
      </tr>`).join("")}
      </tbody>
    </table>
  </article>`;
}

export function renderReports(state) {
  const spent = spentByCategory(state.transactions);
  const totals = monthTotals(state.transactions);
  const months = [...cashflow, { month: "Nov*", income: Math.round(totals.income), spending: Math.round(totals.spending) }];
  const netWorth = balances.reduce((sum, b) => sum + b.amount, 0);
  const debtPaid = debt.startingBalance - debt.balance;
  const debtPct = Math.round((debtPaid / debt.startingBalance) * 100);
  const changes = categories
    .map((c) => ({ ...c, now: spent[c.id], before: lastMonthByCategory[c.id], delta: spent[c.id] - lastMonthByCategory[c.id] }))
    .sort((a, b) => Math.abs(b.delta) - Math.abs(a.delta));

  return `
  <section class="reports-top">
    <article class="card">
      <h2>Accounts & net worth</h2>
      ${balances.map((b) => `<div class="summary-row"><span>${b.account}</span><strong class="${b.amount < 0 ? "amount-debt" : ""}">${money(b.amount)}</strong></div>`).join("")}
      <div class="summary-row summary-total"><span>Net worth</span><strong>${money(netWorth)}</strong></div>
      <p class="form-note">Balances at 28 November 2026. Savings goals are held inside the Savings balance.</p>
    </article>
    <article class="card">
      <h2>${debt.label}</h2>
      <strong class="goal-pct">${debtPct}% paid</strong>
      ${progressBar(debtPaid, debt.startingBalance, "#d96f4e")}
      <div class="summary-row"><span>Balance left</span><strong>${money(debt.balance)}</strong></div>
      <div class="summary-row"><span>Monthly payment</span><strong>${money(debt.monthlyPayment)}</strong></div>
      <div class="summary-row"><span>Card APR</span><strong>${debt.apr}%</strong></div>
      <p class="form-note">At ${money(debt.monthlyPayment)} a month the card clears by ${formatDate(debt.payoffDate)}, interest included.</p>
    </article>
    <article class="card">
      <h2>Six-month savings record</h2>
      ${months.map((m) => `<div class="summary-row"><span>${m.month}</span><strong>${money(m.income - m.spending)} saved · ${Math.round(((m.income - m.spending) / m.income) * 100)}%</strong></div>`).join("")}
      <p class="form-note">*November so far, computed from the transaction list.</p>
    </article>
  </section>
  <section class="reports-grid">
    <article class="card">
      <h2>Month by month</h2>
      <table class="tx-table">
        <thead><tr><th>Month</th><th class="num">Income</th><th class="num">Spending</th><th class="num">Saved</th></tr></thead>
        <tbody>
        ${months.map((m) => `<tr><td>${m.month}</td><td class="num">${money(m.income)}</td><td class="num">${money(m.spending)}</td><td class="num amount-in">${money(m.income - m.spending)}</td></tr>`).join("")}
        </tbody>
      </table>
    </article>
    <article class="card">
      <h2>November vs October, by category</h2>
      <table class="tx-table">
        <thead><tr><th>Category</th><th class="num">October</th><th class="num">November</th><th class="num">Change</th></tr></thead>
        <tbody>
        ${changes.map((c) => `<tr><td><span class="dot" style="background:${c.color}"></span>${c.label}</td><td class="num">${money(c.before)}</td><td class="num">${money(c.now)}</td><td class="num ${c.delta > 0 ? "amount-debt" : "amount-in"}">${c.delta >= 0 ? "+" : "-"}${money(Math.abs(c.delta))}</td></tr>`).join("")}
        </tbody>
      </table>
    </article>
  </section>`;
}
