// charts.js — the small charts the site draws itself, as inline SVG and
// plain divs. No library, no network: every chart is computed from the
// numbers it is given, so a transaction added on another page changes
// the charts too. The donut is a visual summary only; the horizontal
// bars beside it carry the exact figures, because angles are hard to
// compare and bar lengths are not.

import { money, percent, escapeHtml } from "./format.js";

// Nine ledger shades, dark ink first, then the blue accent, then muted
// tones — all from the Hallmark palette, no extra hues.
export const CHART_COLORS = [
  "var(--ink)", "var(--accent)", "var(--ink-2)",
  "oklch(55% 0.10 82)", "oklch(60% 0.12 200)", "oklch(50% 0.08 140)",
  "oklch(65% 0.14 30)", "oklch(45% 0.05 300)", "var(--muted)",
];

// donutChart(parts, total) — parts is [{label, value}], sorted biggest
// first. Returns an SVG ring with a legend that lists every slice with
// its money and its share. Slices under 1% are folded into "Other".
export function donutChart(parts, total) {
  const sorted = parts.filter((p) => p.value > 0)
    .slice().sort((a, b) => b.value - a.value);
  const shown = [];
  let other = 0;
  for (const p of sorted) {
    if (percent(p.value, total) < 1) other += p.value;
    else shown.push(p);
  }
  if (other > 0) shown.push({ label: "Other", value: other });
  const radius = 62;
  const circ = 2 * Math.PI * radius;
  let offset = 0;
  const rings = shown.map((p, i) => {
    const frac = p.value / total;
    const len = Math.max(frac * circ - 1.5, 0.5);
    const seg = `<circle cx="80" cy="80" r="${radius}" fill="none" ` +
      `stroke="${CHART_COLORS[i % CHART_COLORS.length]}" stroke-width="26" ` +
      `stroke-dasharray="${len.toFixed(1)} ${circ.toFixed(1)}" ` +
      `stroke-dashoffset="${(-offset).toFixed(1)}" />`;
    offset += frac * circ;
    return seg;
  }).join("");
  const legend = shown.map((p, i) =>
    `<div class="legend-row"><span class="swatch" style="background:${CHART_COLORS[i % CHART_COLORS.length]}"></span>` +
    `<span>${escapeHtml(p.label)}</span>` +
    `<span class="num">${money(p.value)} · ${percent(p.value, total)}%</span></div>`).join("");
  return `<div class="donut-wrap"><svg viewBox="0 0 160 160" role="img" ` +
    `aria-label="Spending by category, ${money(total)} in total">${rings}` +
    `<text x="80" y="74" text-anchor="middle" class="donut-total">${money(total)}</text>` +
    `<text x="80" y="94" text-anchor="middle" class="donut-caption">spent in November</text>` +
    `</svg><div class="legend">${legend}</div></div>`;
}

// hbarChart(rows, maxValue) — rows is [{label, value, note}]. Returns
// one horizontal bar per row, longest first, each labelled with its
// money figure. Bars start at zero and share one scale.
export function hbarChart(rows, maxValue) {
  const max = maxValue || Math.max(1, ...rows.map((r) => r.value));
  return rows.map((r, i) =>
    `<div class="hbar-row"><span class="hbar-label">${escapeHtml(r.label)}</span>` +
    `<span class="hbar-track"><i style="width:${Math.max(1, Math.round((r.value / max) * 100))}%;` +
    `background:${CHART_COLORS[i % CHART_COLORS.length]}"></i></span>` +
    `<span class="num hbar-value">${money(r.value)}</span>` +
    (r.note ? `<span class="muted hbar-note">${escapeHtml(r.note)}</span>` : "") +
    `</div>`).join("");
}
