export const baseTokens = {
  bg: "FFFFFF",
  ink: "172033",
  muted: "62708A",
  faint: "F5F7FB",
  line: "D9E1EC",
  accent: "2563EB",
  accent2: "0F766E",
  accent3: "EA580C",
  font: "Aptos",
  titleFont: "Aptos Display",
};

export function makeLayouts(tokens) {
  const t = { ...baseTokens, ...tokens };
  return {
    cover: (ctx) => cover(ctx, t),
    section: (ctx) => section(ctx, t),
    statement: (ctx) => statement(ctx, t),
    bullets: (ctx) => bullets(ctx, t),
    metric_row: (ctx) => metricRow(ctx, t),
    comparison: (ctx) => comparison(ctx, t),
    chart: (ctx) => chart(ctx, t),
    table: (ctx) => table(ctx, t),
    timeline: (ctx) => timeline(ctx, t),
    image: (ctx) => image(ctx, t),
  };
}

function bg(slide, t) {
  slide.background = { color: t.bg };
}

function text(slide, value, x, y, w, h, opts = {}, t = baseTokens) {
  slide.addText(String(value || ""), {
    x, y, w, h,
    fontFace: opts.font || t.font,
    fontSize: opts.size || 14,
    color: opts.color || t.ink,
    bold: opts.bold || false,
    align: opts.align || "left",
    valign: opts.valign || "top",
    fit: "shrink",
    margin: 0,
    breakLine: false,
  });
}

function rect(slide, x, y, w, h, fill, line = null, radius = false) {
  slide.addShape(radius ? "roundRect" : "rect", {
    x, y, w, h,
    fill: { color: fill },
    line: line ? { color: line, width: 1 } : { color: fill, transparency: 100 },
    radius: radius ? 0.12 : undefined,
  });
}

function header(slide, title, index, t) {
  text(slide, title, 0.72, 0.44, 10.1, 0.58, { size: 23, font: t.titleFont, bold: true }, t);
  slide.addShape("line", { x: 0.72, y: 1.18, w: 11.9, h: 0, line: { color: t.line, width: 1 } });
  text(slide, String(index).padStart(2, "0"), 12.1, 0.47, 0.5, 0.3, { size: 8, color: t.muted, align: "right" }, t);
}

function cover({ slide, spec, SW, SH }, t) {
  bg(slide, t);
  rect(slide, 0, 0, 0.28, SH, t.accent);
  text(slide, spec.kicker ? String(spec.kicker).toUpperCase() : "", 0.88, 1.02, 5.4, 0.28, { size: 9, color: t.accent, bold: true }, t);
  text(slide, spec.title, 0.82, 1.45, 9.8, 1.55, { size: 42, font: t.titleFont, bold: true }, t);
  text(slide, spec.subtitle || "", 0.86, 3.15, 7.8, 0.85, { size: 18, color: t.muted }, t);
}

function section({ slide, spec, index }, t) {
  bg(slide, t);
  text(slide, String(index).padStart(2, "0"), 0.78, 1.25, 1.2, 0.55, { size: 16, color: t.accent, bold: true }, t);
  slide.addShape("line", { x: 0.8, y: 2.0, w: 2.3, h: 0, line: { color: t.accent, width: 2 } });
  text(slide, spec.title, 0.78, 2.35, 8.8, 1.05, { size: 36, font: t.titleFont, bold: true }, t);
  text(slide, spec.body || "", 0.83, 3.65, 8.5, 0.7, { size: 16, color: t.muted }, t);
}

function statement({ slide, spec }, t) {
  bg(slide, t);
  text(slide, spec.title, 0.86, 1.12, 10.6, 1.25, { size: 34, font: t.titleFont, bold: true }, t);
  text(slide, spec.body || "", 0.92, 2.75, 8.7, 1.1, { size: 17, color: t.muted }, t);
  if (spec.emphasis) {
    rect(slide, 0.9, 5.45, 2.1, 0.09, t.accent);
    text(slide, spec.emphasis, 0.92, 5.68, 8.5, 0.45, { size: 15, color: t.accent, bold: true }, t);
  }
}

function bullets({ slide, spec, index }, t) {
  bg(slide, t);
  header(slide, spec.title, index, t);
  (spec.bullets || []).slice(0, 6).forEach((item, i) => {
    const y = 1.55 + i * 0.76;
    const color = [t.accent, t.accent2, t.accent3][i % 3];
    rect(slide, 0.9, y + 0.08, 0.22, 0.22, color, null, true);
    text(slide, item, 1.28, y, 10.4, 0.55, { size: 17 }, t);
  });
}

function metricRow({ slide, spec, index }, t) {
  bg(slide, t);
  header(slide, spec.title, index, t);
  const metrics = (spec.metrics || []).slice(0, 4);
  const gap = 0.22;
  const cardW = (11.8 - gap * (metrics.length - 1)) / Math.max(1, metrics.length);
  metrics.forEach((m, i) => {
    const x = 0.76 + i * (cardW + gap);
    rect(slide, x, 1.8, cardW, 3.45, t.faint, t.line, true);
    rect(slide, x, 1.8, cardW, 0.08, [t.accent, t.accent2, t.accent3, t.ink][i % 4]);
    text(slide, m.value, x + 0.28, 2.35, cardW - 0.55, 0.82, { size: 34, font: t.titleFont, bold: true }, t);
    text(slide, m.label, x + 0.3, 3.42, cardW - 0.6, 0.38, { size: 13, color: t.muted, bold: true }, t);
    text(slide, m.note || "", x + 0.3, 4.13, cardW - 0.6, 0.55, { size: 12, color: t.muted }, t);
  });
}

function comparison({ slide, spec, index }, t) {
  bg(slide, t);
  header(slide, spec.title, index, t);
  comparisonCol(slide, 0.82, 1.72, 5.55, spec.left || {}, t.accent, t);
  comparisonCol(slide, 6.95, 1.72, 5.55, spec.right || {}, t.accent2, t);
}

function comparisonCol(slide, x, y, w, item, color, t) {
  rect(slide, x, y, w, 0.08, color);
  text(slide, item.title || "", x, y + 0.28, w, 0.45, { size: 18, font: t.titleFont, bold: true }, t);
  (item.bullets || []).slice(0, 5).forEach((b, i) => {
    const yy = y + 1.05 + i * 0.56;
    rect(slide, x, yy + 0.11, 0.17, 0.17, color, null, true);
    text(slide, b, x + 0.32, yy, w - 0.35, 0.42, { size: 13 }, t);
  });
}

function chart({ pptx, slide, spec, index }, t) {
  bg(slide, t);
  header(slide, spec.title, index, t);
  const c = spec.chart || {};
  const labels = c.categories || c.x || [];
  const series = Object.entries(c.series || {}).map(([name, values]) => ({ name, labels, values }));
  const type = c.type === "line" ? pptx.ChartType.line : pptx.ChartType.bar;
  slide.addChart(type, series, {
    x: 1.0, y: 1.75, w: 8.5, h: 4.55,
    catAxisLabelFontFace: t.font,
    catAxisLabelFontSize: 9,
    valAxisLabelFontSize: 9,
    showLegend: true,
    showValue: false,
    valGridLine: { color: t.line, transparency: 40 },
    chartColors: [t.accent, t.accent2, t.accent3],
  });
  text(slide, spec.note || "", 10.0, 2.1, 2.25, 1.5, { size: 14, color: t.muted }, t);
}

function table({ slide, spec, index }, t) {
  bg(slide, t);
  header(slide, spec.title, index, t);
  const columns = spec.columns || [];
  const rows = (spec.rows || []).slice(0, 8);
  if (!columns.length) return;
  const normalizedRows = rows.map((row) => normalizeTableRow(row, columns));
  const tableRows = [
    columns.map((v) => ({ text: String(v), options: { bold: true, color: t.bg, fill: t.ink } })),
    ...normalizedRows.map((row, r) => row.map((v) => ({ text: String(v ?? ""), options: { fill: r % 2 ? t.faint : t.bg } }))),
  ];
  slide.addTable(tableRows, {
    x: 0.82, y: 1.58, w: 11.7, h: 0.48 * (rows.length + 1),
    fontFace: t.font,
    fontSize: 10,
    border: { color: t.line, pt: 0.5 },
    margin: 0.08,
  });
}

function normalizeTableRow(row, columns) {
  if (Array.isArray(row)) return padRow(row, columns.length);
  if (row && typeof row === "object") {
    return columns.map((column) => row[column] ?? row[String(column).toLowerCase()] ?? "");
  }
  return padRow([row], columns.length);
}

function padRow(row, length) {
  return Array.from({ length }, (_, i) => row[i] ?? "");
}

function timeline({ slide, spec, index }, t) {
  bg(slide, t);
  header(slide, spec.title, index, t);
  const events = (spec.events || []).slice(0, 5);
  const y = 3.05;
  slide.addShape("line", { x: 1.0, y, w: 11.0, h: 0, line: { color: t.line, width: 2 } });
  const step = 11.0 / Math.max(1, events.length - 1);
  events.forEach((ev, i) => {
    const x = 1.0 + step * i;
    rect(slide, x - 0.12, y - 0.12, 0.24, 0.24, t.accent, null, true);
    text(slide, ev.date || "", x - 0.52, y - 0.72, 1.05, 0.25, { size: 10, color: t.accent, bold: true, align: "center" }, t);
    text(slide, ev.label || "", x - 0.75, y + 0.35, 1.5, 0.7, { size: 11, align: "center" }, t);
  });
}

function image({ slide, spec, index, resources }, t) {
  bg(slide, t);
  header(slide, spec.title, index, t);
  const imageRef = spec.image || spec.path;
  if (imageRef) {
    resources.addImage(slide, imageRef, { x: 0.92, y: 1.55, w: 7.7, h: 4.95 });
  }
  text(slide, spec.caption || "", 0.95, 6.72, 7.6, 0.32, { size: 10, color: t.muted }, t);
  text(slide, spec.note || "", 9.0, 2.15, 2.75, 1.35, { size: 14, color: t.muted }, t);
}
