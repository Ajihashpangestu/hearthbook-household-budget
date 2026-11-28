// Small SVG chart builders. Each returns markup for one chart, drawn from
// the numbers it is given, so a chart can never disagree with the tables.

export function money(value) {
  const sign = value < 0 ? "-" : "";
  const abs = Math.abs(value);
  const text = abs.toLocaleString("en-US", {
    minimumFractionDigits: abs % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
  return `${sign}$${text}`;
}

export function donutChart(slices, total) {
  const radius = 62;
  const circumference = 2 * Math.PI * radius;
  let offset = 0;
  const arcs = slices.map((slice) => {
    const share = total > 0 ? slice.value / total : 0;
    const dash = Math.max(share * circumference - 2, 0);
    const arc = `<circle cx="80" cy="80" r="${radius}" fill="none" stroke="${slice.color}" stroke-width="26" stroke-dasharray="${dash} ${circumference - dash}" stroke-dashoffset="${-offset}" transform="rotate(-90 80 80)"/>`;
    offset += share * circumference;
    return arc;
  }).join("");
  return `<svg viewBox="0 0 160 160" class="donut" role="img" aria-label="Spending by category">${arcs}<text x="80" y="76" text-anchor="middle" class="donut-total">${money(total)}</text><text x="80" y="96" text-anchor="middle" class="donut-label">spent</text></svg>`;
}

export function budgetBar(spent, budget, color) {
  const pct = budget > 0 ? Math.min((spent / budget) * 100, 100) : 0;
  const over = spent > budget;
  return `<div class="bar" role="img" aria-label="${money(spent)} of ${money(budget)}"><div class="bar-fill${over ? " bar-over" : ""}" style="width:${pct.toFixed(1)}%;background:${over ? "#c0392b" : color}"></div></div>`;
}

export function progressBar(saved, target, color) {
  const pct = target > 0 ? Math.min((saved / target) * 100, 100) : 0;
  return `<div class="bar bar-tall" role="img" aria-label="${money(saved)} of ${money(target)}"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${color}"></div></div>`;
}

export function cashflowChart(months) {
  const width = 520;
  const height = 190;
  const base = 158;
  const max = Math.max(...months.map((m) => Math.max(m.income, m.spending))) * 1.12;
  const group = width / months.length;
  const bars = months.map((m, i) => {
    const x = i * group + 14;
    const incomeH = (m.income / max) * 128;
    const spendH = (m.spending / max) * 128;
    return `<rect x="${x}" y="${base - incomeH}" width="22" height="${incomeH}" rx="3" class="cf-income"/><rect x="${x + 26}" y="${base - spendH}" width="22" height="${spendH}" rx="3" class="cf-spend"/><text x="${x + 24}" y="${base + 18}" text-anchor="middle" class="cf-month">${m.month}</text>`;
  }).join("");
  return `<svg viewBox="0 0 ${width} ${height}" class="cashflow" role="img" aria-label="Income and spending by month"><line x1="8" y1="${base}" x2="${width - 8}" y2="${base}" class="cf-axis"/>${bars}</svg>`;
}

export function shareBar(parts) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  const segments = parts.map((p) => {
    const pct = total > 0 ? (p.value / total) * 100 : 0;
    return `<div class="share-seg" style="width:${pct.toFixed(1)}%;background:${p.color}" title="${p.label}: ${money(p.value)}"></div>`;
  }).join("");
  return `<div class="share-bar">${segments}</div>`;
}
