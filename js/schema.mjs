import fs from "node:fs";
import path from "node:path";
import YAML from "yaml";

export const CORE_LAYOUTS = [
  "cover",
  "section",
  "statement",
  "bullets",
  "metric_row",
  "comparison",
  "chart",
  "table",
  "timeline",
  "image",
];

export const CORE_LAYOUT_RULES = {
  cover: { title: 80 },
  section: { title: 80, body: 180 },
  statement: { title: 110, body: 260 },
  bullets: { title: 90, bullets: 6 },
  metric_row: { title: 90, metricsMin: 2, metricsMax: 4 },
  comparison: { title: 90, bullets: 5 },
  chart: { title: 90 },
  table: { title: 90, rows: 8 },
  timeline: { title: 90, events: 5 },
  image: { title: 90 },
};

export const CORE_LAYOUT_PAGINATION = {
  bullets: [{ paths: [["bullets"]], max: 6 }],
  metric_row: [{ paths: [["metrics"]], max: 4, min: 2 }],
  comparison: [{ paths: [["left", "bullets"], ["right", "bullets"]], max: 5 }],
  table: [{ paths: [["rows"]], max: 8 }],
  timeline: [{ paths: [["events"]], max: 5 }],
};

export const CORE_LAYOUT_METADATA = {
  cover: {
    kind: "core",
    description: "Opening title slide with optional subtitle and small kicker.",
    required: ["layout", "title"],
    optional: ["subtitle", "kicker"],
    fields: {
      layout: "Must be 'cover'.",
      title: "Main deck title.",
      subtitle: "Optional one-sentence context line.",
      kicker: "Optional short label above the title.",
    },
  },
  section: {
    kind: "core",
    description: "Section divider or chapter break with a short body line.",
    required: ["layout", "title"],
    optional: ["body"],
    fields: {
      layout: "Must be 'section'.",
      title: "Section title.",
      body: "Optional short setup sentence.",
    },
  },
  statement: {
    kind: "core",
    description: "One large claim with optional supporting body and emphasis line.",
    required: ["layout", "title"],
    optional: ["body", "emphasis"],
    fields: {
      layout: "Must be 'statement'.",
      title: "Main claim.",
      body: "Optional supporting explanation.",
      emphasis: "Optional short takeaway or callout.",
    },
  },
  bullets: {
    kind: "core",
    description: "Short list slide for concise bullets; long lists auto-split across slides.",
    required: ["layout", "title", "bullets"],
    optional: [],
    fields: {
      layout: "Must be 'bullets'.",
      title: "Slide title.",
      bullets: "Array of short bullet strings. Renders 6 per slide, then auto-splits.",
    },
  },
  metric_row: {
    kind: "core",
    description: "KPI metric row; large metric sets auto-split across slides.",
    required: ["layout", "title", "metrics"],
    optional: [],
    fields: {
      layout: "Must be 'metric_row'.",
      title: "Slide title.",
      metrics: "Array of objects: { label, value, note }. Renders 4 per slide, then auto-splits.",
      "metrics[].label": "Metric name.",
      "metrics[].value": "Large displayed value.",
      "metrics[].note": "Short context line.",
    },
  },
  comparison: {
    kind: "core",
    description: "Two-column comparison with titles and short bullet lists.",
    required: ["layout", "title", "left", "right"],
    optional: [],
    fields: {
      layout: "Must be 'comparison'.",
      title: "Slide title.",
      left: "Object: { title, bullets }.",
      right: "Object: { title, bullets }.",
      "left.title": "Left column heading.",
      "left.bullets": "Array of short bullet strings. Renders 5 per slide, then auto-splits.",
      "right.title": "Right column heading.",
      "right.bullets": "Array of short bullet strings. Renders 5 per slide, then auto-splits.",
    },
  },
  chart: {
    kind: "core",
    description: "Simple bar or line chart with one or more data series.",
    required: ["layout", "title", "chart"],
    optional: ["note"],
    fields: {
      layout: "Must be 'chart'.",
      title: "Slide title.",
      note: "Optional short annotation beside the chart.",
      chart: "Object with type, categories, and series. Flat aliases chart_type/categories/series are normalized too.",
      "chart.type": "'bar' or 'line'. Defaults to bar when omitted.",
      "chart.categories": "Array of category labels. Alias: x.",
      "chart.series": "Mapping from series name to numeric array, or array of { name, data } objects.",
    },
  },
  table: {
    kind: "core",
    description: "Small table for compact structured comparison or action lists.",
    required: ["layout", "title", "columns", "rows"],
    optional: [],
    fields: {
      layout: "Must be 'table'.",
      title: "Slide title.",
      columns: "Array of column headings.",
      rows: "Array of row arrays or objects keyed by column name. Renders about 8 rows per slide, then auto-splits.",
    },
  },
  timeline: {
    kind: "core",
    description: "Horizontal sequence of 3-5 dated milestones or steps.",
    required: ["layout", "title", "events"],
    optional: [],
    fields: {
      layout: "Must be 'timeline'.",
      title: "Slide title.",
      events: "Array of objects: { date, label }. Renders 5 per slide, then auto-splits.",
      "events[].date": "Short date or phase label.",
      "events[].label": "Milestone text.",
    },
  },
  image: {
    kind: "core",
    description: "Image-led slide that embeds an image resource into the PPTX.",
    required: ["layout", "title", "image"],
    optional: ["caption", "note"],
    fields: {
      layout: "Must be 'image'.",
      title: "Slide title.",
      image: "Resource key, @resource key, direct image path, data URI, or { path } object.",
      caption: "Optional short caption under or near the image.",
      note: "Optional short note beside the image.",
    },
  },
};

export function readSpec(file) {
  let raw;
  try {
    raw = YAML.parse(fs.readFileSync(file, "utf8"));
  } catch (err) {
    const hint = "YAML parse failed. Quote text values that contain ': ' or start with special YAML characters like %, @, &, *, !, or #.";
    throw new Error(`${err.message}\n${hint}`);
  }
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    raw._baseDir = path.dirname(path.resolve(file));
  }
  return normalizeSpec(raw);
}

export function normalizeSpec(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    throw new Error("Spec must be a YAML mapping.");
  }
  return {
    title: stringOr(raw.title, "Untitled Deck"),
    author: stringOr(raw.author, "yamldeck"),
    theme: stringOr(raw.theme, "clean"),
    resources: raw.resources && typeof raw.resources === "object" && !Array.isArray(raw.resources) ? raw.resources : {},
    _baseDir: raw._baseDir,
    slides: Array.isArray(raw.slides) ? raw.slides.map(normalizeSlide) : [],
  };
}

export function validateSpec(spec, theme = null) {
  const errors = [];
  const warnings = [];
  if (!spec.title.trim()) errors.push("title is required");
  if (!spec.theme.trim()) errors.push("theme is required");
  if (!Array.isArray(spec.slides) || spec.slides.length === 0) {
    errors.push("slides must contain at least one slide");
  }

  if (theme) {
    const missingCore = missingCoreLayouts(theme);
    for (const layout of missingCore) {
      errors.push(`theme '${theme.name}' is missing required core layout '${layout}'`);
    }
  }

  const supportedLayouts = theme ? Object.keys(theme.layouts || {}) : CORE_LAYOUTS;

  spec.slides.forEach((slide, idx) => {
    const loc = `slide ${idx + 1}`;
    if (!slide || typeof slide !== "object") {
      errors.push(`${loc}: must be a mapping`);
      return;
    }
    if (!slide.layout) errors.push(`${loc}: layout is required`);
    if (slide.layout && !supportedLayouts.includes(slide.layout)) {
      errors.push(`${loc}: theme '${theme?.name || spec.theme}' does not implement layout '${slide.layout}'`);
    }
    const limits = CORE_LAYOUT_RULES[slide.layout] || {};
    if ((slide.title || "").length > (limits.title || 95)) {
      warnings.push(`${loc}: title is long (${slide.title.length} chars)`);
    }
    validateLayoutPayload(slide, loc, errors, warnings);
  });

  return { errors, warnings };
}

export function starterSpec(theme = "clean") {
  return YAML.stringify({
    title: "Short Deck Title",
    theme,
    slides: [
      {
        layout: "cover",
        title: "Short Deck Title",
        subtitle: "One sentence describing the point of the deck.",
      },
      {
        layout: "statement",
        title: "One clear claim goes here.",
        body: "Use this slide to make the audience understand the main idea before showing details.",
        emphasis: "Optional short takeaway.",
      },
      {
        layout: "metric_row",
        title: "Snapshot metrics",
        metrics: [
          { label: "Metric A", value: "42", note: "Short note" },
          { label: "Metric B", value: "18%", note: "Short note" },
          { label: "Metric C", value: "High", note: "Short note" },
        ],
      },
    ],
  });
}

export function missingCoreLayouts(theme) {
  const layouts = theme?.layouts || {};
  return CORE_LAYOUTS.filter((layout) => typeof layouts[layout] !== "function");
}

export function getLayoutMetadata(theme, layoutName) {
  const core = CORE_LAYOUT_METADATA[layoutName];
  const themeMeta = theme?.layoutMeta?.[layoutName] || {};
  const kind = CORE_LAYOUTS.includes(layoutName) ? "core" : "custom";
  return {
    name: layoutName,
    kind,
    description: themeMeta.description || core?.description || "Theme-specific custom layout.",
    required: themeMeta.required || core?.required || ["layout"],
    optional: themeMeta.optional || core?.optional || [],
    fields: themeMeta.fields || core?.fields || { layout: `Must be '${layoutName}'.` },
    theme: theme?.name,
  };
}

function normalizeSlide(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) return item;
  const slide = {
    ...item,
    layout: stringOr(item.layout, ""),
    title: stringOr(item.title, ""),
  };
  if (slide.layout === "chart") slide.chart = normalizeChartSpec(slide);
  return slide;
}

function normalizeChartSpec(slide) {
  const existing = slide.chart && typeof slide.chart === "object" && !Array.isArray(slide.chart) ? slide.chart : {};
  const chart = {
    ...existing,
    type: existing.type || slide.chart_type || slide.chartType || slide.chartKind || slide.kind || "bar",
    categories: existing.categories || existing.x || slide.categories || slide.x || slide.labels,
    series: existing.series || slide.series,
  };
  chart.series = normalizeChartSeries(chart.series, slide);
  return chart;
}

function normalizeChartSeries(series, slide) {
  if (Array.isArray(series)) {
    return Object.fromEntries(
      series.map((item, index) => {
        if (item && typeof item === "object" && !Array.isArray(item)) {
          return [String(item.name || item.label || `Series ${index + 1}`), item.data || item.values || []];
        }
        return [`Series ${index + 1}`, Array.isArray(item) ? item : [item]];
      }),
    );
  }
  if (series && typeof series === "object") return series;
  if (Array.isArray(slide.values) || Array.isArray(slide.data)) {
    return { [String(slide.label || "Value")]: slide.values || slide.data };
  }
  return {};
}

function validateLayoutPayload(slide, loc, errors, warnings) {
  switch (slide.layout) {
    case "cover":
      requireTitle(slide, loc, errors);
      break;
    case "section":
    case "statement":
      requireTitle(slide, loc, errors);
      warnLong(slide.body, 260, `${loc}: body`, warnings);
      break;
    case "bullets":
      requireTitle(slide, loc, errors);
      requireArray(slide.bullets, `${loc}: bullets`, errors);
      if (Array.isArray(slide.bullets) && slide.bullets.length > CORE_LAYOUT_RULES.bullets.bullets) {
        warnings.push(`${loc}: bullets has ${slide.bullets.length} items; build will auto-split into continuation slides`);
      }
      break;
    case "metric_row":
      requireTitle(slide, loc, errors);
      requireArray(slide.metrics, `${loc}: metrics`, errors);
      if (Array.isArray(slide.metrics) && slide.metrics.length > CORE_LAYOUT_RULES.metric_row.metricsMax) {
        warnings.push(`${loc}: metric_row has ${slide.metrics.length} metrics; build will auto-split into continuation slides`);
      }
      if (Array.isArray(slide.metrics) && slide.metrics.length === 1) {
        warnings.push(`${loc}: metric_row works best with 2+ metrics`);
      }
      break;
    case "comparison":
      requireTitle(slide, loc, errors);
      requireObject(slide.left, `${loc}: left`, errors);
      requireObject(slide.right, `${loc}: right`, errors);
      if (Array.isArray(slide.left?.bullets) && slide.left.bullets.length > CORE_LAYOUT_RULES.comparison.bullets) {
        warnings.push(`${loc}: left comparison has ${slide.left.bullets.length} bullets; build will auto-split into continuation slides`);
      }
      if (Array.isArray(slide.right?.bullets) && slide.right.bullets.length > CORE_LAYOUT_RULES.comparison.bullets) {
        warnings.push(`${loc}: right comparison has ${slide.right.bullets.length} bullets; build will auto-split into continuation slides`);
      }
      break;
    case "chart":
      requireTitle(slide, loc, errors);
      validateChart(slide.chart, loc, errors, warnings);
      break;
    case "table":
      requireTitle(slide, loc, errors);
      requireArray(slide.columns, `${loc}: columns`, errors);
      requireArray(slide.rows, `${loc}: rows`, errors);
      if (Array.isArray(slide.rows) && slide.rows.length > CORE_LAYOUT_RULES.table.rows) {
        warnings.push(`${loc}: table has ${slide.rows.length} rows; build will auto-split into continuation slides`);
      }
      break;
    case "timeline":
      requireTitle(slide, loc, errors);
      requireArray(slide.events, `${loc}: events`, errors);
      if (Array.isArray(slide.events) && slide.events.length > CORE_LAYOUT_RULES.timeline.events) {
        warnings.push(`${loc}: timeline has ${slide.events.length} events; build will auto-split into continuation slides`);
      }
      break;
    case "image":
      requireTitle(slide, loc, errors);
      if (!slide.image) errors.push(`${loc}: image is required`);
      break;
  }
}

function validateChart(chart, loc, errors, warnings) {
  requireObject(chart, `${loc}: chart`, errors);
  if (!chart || typeof chart !== "object") return;
  const type = chart.type || "bar";
  if (!["bar", "line"].includes(type)) errors.push(`${loc}: chart.type must be bar or line`);
  const labels = chart.categories || chart.x;
  requireArray(labels, `${loc}: chart.categories`, errors);
  requireObject(chart.series, `${loc}: chart.series`, errors);
  if (Array.isArray(labels) && chart.series && typeof chart.series === "object") {
    for (const [name, values] of Object.entries(chart.series)) {
      if (!Array.isArray(values)) {
        errors.push(`${loc}: chart.series.${name} must be an array`);
      } else if (values.length !== labels.length) {
        warnings.push(`${loc}: chart series '${name}' has ${values.length} values for ${labels.length} categories`);
      }
    }
  }
}

function requireTitle(slide, loc, errors) {
  if (!String(slide.title || "").trim()) errors.push(`${loc}: title is required`);
}

function requireArray(value, label, errors) {
  if (!Array.isArray(value)) errors.push(`${label} must be an array`);
}

function requireObject(value, label, errors) {
  if (!value || typeof value !== "object" || Array.isArray(value)) errors.push(`${label} must be a mapping`);
}

function warnLong(value, max, label, warnings) {
  if (typeof value === "string" && value.length > max) warnings.push(`${label} is long (${value.length} chars)`);
}

function stringOr(value, fallback) {
  return value === undefined || value === null ? fallback : String(value);
}
