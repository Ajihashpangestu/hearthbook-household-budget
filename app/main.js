// Hearthbook entry point: holds the household state, routes between the
// four pages, and wires every control the pages render.
import { categories, seedTransactions, seedGoals, seedBills } from "./data.js";
import { renderDashboard, renderTransactions, renderPlanner, renderGoals, renderReports } from "./views.js";

const routes = {
  dashboard: renderDashboard,
  transactions: renderTransactions,
  planner: renderPlanner,
  goals: renderGoals,
  reports: renderReports,
};

const shot = new URLSearchParams(location.search).get("shot");

function freshState() {
  return {
    transactions: structuredClone(seedTransactions),
    budgets: Object.fromEntries(categories.map((c) => [c.id, c.budget])),
    goals: structuredClone(seedGoals),
    bills: structuredClone(seedBills),
    filters: { q: "", cat: "all", type: "all" },
    editingId: null,
    whatIf: { category: "dining", cut: 25 },
  };
}

function loadState() {
  if (shot) return freshState();
  try {
    const saved = localStorage.getItem("hearthbook-state");
    if (saved) return { ...freshState(), ...JSON.parse(saved) };
  } catch {
    // Storage can be unavailable (private mode, file URLs); the site still works.
  }
  return freshState();
}

let state = loadState();

function saveState() {
  if (shot) return;
  try {
    localStorage.setItem("hearthbook-state", JSON.stringify({
      transactions: state.transactions,
      budgets: state.budgets,
      goals: state.goals,
      bills: state.bills,
      whatIf: state.whatIf,
    }));
  } catch {
    // See loadState: storage is a convenience, never a requirement.
  }
}

function currentRoute() {
  if (shot && routes[shot]) return shot;
  const name = location.hash.replace("#/", "");
  return routes[name] ? name : "dashboard";
}

function render() {
  const route = currentRoute();
  document.querySelectorAll(".nav-link").forEach((link) => {
    link.classList.toggle("nav-active", link.dataset.route === route);
  });
  document.getElementById("page").innerHTML = routes[route](state);
  wirePage(route);
}

function wirePage(route) {
  if (route === "transactions") wireTransactions();
  if (route === "planner") wirePlanner();
  if (route === "goals") wireGoals();
}

function wireTransactions() {
  const search = document.getElementById("tx-search");
  search.addEventListener("input", () => {
    state.filters.q = search.value;
    const pos = search.selectionStart;
    render();
    const again = document.getElementById("tx-search");
    again.focus();
    again.setSelectionRange(pos, pos);
  });
  document.getElementById("tx-cat").addEventListener("change", (e) => {
    state.filters.cat = e.target.value;
    render();
  });
  document.getElementById("tx-type").addEventListener("change", (e) => {
    state.filters.type = e.target.value;
    render();
  });
  document.getElementById("tx-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const record = {
      id: state.editingId || `t${Date.now()}`,
      date: form.get("date"),
      payee: String(form.get("payee")).trim(),
      category: form.get("type") === "income" ? "income" : form.get("category"),
      account: form.get("account"),
      type: form.get("type"),
      amount: Math.round(Number(form.get("amount")) * 100) / 100,
    };
    if (state.editingId) {
      state.transactions = state.transactions.map((t) => (t.id === record.id ? record : t));
    } else {
      state.transactions.push(record);
    }
    state.editingId = null;
    saveState();
    render();
  });
}

function wirePlanner() {
  document.querySelectorAll("[data-budget]").forEach((input) => {
    input.addEventListener("change", () => {
      const value = Math.max(Math.round(Number(input.value) || 0), 0);
      state.budgets[input.dataset.budget] = value;
      saveState();
      render();
    });
  });
  document.getElementById("move-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData(e.target);
    const amount = Math.max(Math.round(Number(form.get("amount")) || 0), 0);
    const from = form.get("from");
    const to = form.get("to");
    if (amount > 0 && from !== to) {
      const moved = Math.min(amount, state.budgets[from]);
      state.budgets[from] -= moved;
      state.budgets[to] += moved;
    }
    saveState();
    render();
  });
  document.getElementById("whatif-cat").addEventListener("change", (e) => {
    state.whatIf.category = e.target.value;
    saveState();
    render();
  });
  document.getElementById("whatif-cut").addEventListener("change", (e) => {
    state.whatIf.cut = Number(e.target.value);
    saveState();
    render();
  });
}

function wireGoals() {
  document.querySelectorAll(".goal-form").forEach((form) => {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const amount = Math.max(Number(form.querySelector("input").value) || 0, 0);
      const goal = state.goals.find((g) => g.id === form.dataset.goal);
      if (goal && amount > 0) goal.saved = Math.min(goal.saved + amount, goal.target);
      saveState();
      render();
    });
  });
}

document.addEventListener("click", (e) => {
  const button = e.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "edit") state.editingId = id;
  if (action === "cancel-edit") state.editingId = null;
  if (action === "delete") {
    state.transactions = state.transactions.filter((t) => t.id !== id);
    if (state.editingId === id) state.editingId = null;
  }
  if (action === "pay-bill") {
    const bill = state.bills.find((b) => b.id === id);
    if (bill) bill.paid = true;
  }
  saveState();
  render();
});

// Screenshot presets: ?shot=transactions opens the editor on a real row so
// the add/edit flow is visible; ?shot=planner and ?shot=goals pick pages.
if (shot === "transactions") state.editingId = "t24";

window.addEventListener("hashchange", render);
render();
