import { makeLayouts } from "./base.mjs";

const tokens = {
  bg: "FFF7ED",
  ink: "1F1A17",
  muted: "75665E",
  faint: "F4E6D6",
  line: "D8C3AE",
  accent: "C2410C",
  accent2: "1D4ED8",
  accent3: "9333EA",
  font: "Georgia",
  titleFont: "Georgia",
};

const layouts = makeLayouts(tokens);

layouts.quote = ({ slide, spec }) => {
  slide.background = { color: tokens.bg };
  slide.addShape("rect", {
    x: 0.82,
    y: 0.72,
    w: 0.12,
    h: 6.05,
    fill: { color: tokens.accent },
    line: { transparency: 100 },
  });
  slide.addText(String(spec.quote || spec.title || ""), {
    x: 1.2,
    y: 1.35,
    w: 9.6,
    h: 2.5,
    fontFace: tokens.titleFont,
    fontSize: 31,
    bold: true,
    color: tokens.ink,
    margin: 0,
    fit: "shrink",
    breakLine: false,
  });
  slide.addText(String(spec.attribution || ""), {
    x: 1.25,
    y: 4.3,
    w: 5.8,
    h: 0.35,
    fontFace: tokens.font,
    fontSize: 13,
    bold: true,
    color: tokens.accent,
    margin: 0,
    fit: "shrink",
  });
  slide.addText(String(spec.note || ""), {
    x: 1.25,
    y: 4.88,
    w: 7.0,
    h: 0.7,
    fontFace: tokens.font,
    fontSize: 13,
    color: tokens.muted,
    margin: 0,
    fit: "shrink",
  });
};

export const editorial = {
  name: "editorial",
  description: "Warm editorial theme for narrative reports, guides, opinionated explainers, and magazine-style decks.",
  tokens,
  layoutMeta: {
    quote: {
      description: "Large editorial quotation slide with attribution and optional note.",
      required: ["layout", "quote"],
      optional: ["attribution", "note", "title"],
      fields: {
        layout: "Must be 'quote'.",
        quote: "Large quotation or pull-quote text.",
        attribution: "Optional source or speaker line.",
        note: "Optional short context note below the attribution.",
        title: "Fallback quote text if quote is omitted.",
      },
    },
  },
  layouts,
};
