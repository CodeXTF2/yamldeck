import { makeLayouts } from "./base.mjs";

const tokens = {
  bg: "FFF8EC",
  ink: "181320",
  muted: "6F6479",
  faint: "FFE7D6",
  line: "181320",
  accent: "FF5C5C",
  accent2: "33B3A6",
  accent3: "B59CFF",
  font: "Aptos",
  titleFont: "Aptos Display",
};

const layouts = makeLayouts(tokens);

layouts.cover = ({ slide, spec, SW, SH }) => {
  slide.background = { color: tokens.bg };
  slide.addShape("rect", { x: 0, y: 0, w: SW, h: 0.32, fill: { color: tokens.accent }, line: { transparency: 100 } });
  slide.addShape("rect", { x: 0, y: SH - 0.32, w: SW, h: 0.32, fill: { color: tokens.accent2 }, line: { transparency: 100 } });
  slide.addShape("roundRect", { x: 9.6, y: 0.92, w: 1.3, h: 1.3, fill: { color: tokens.accent3 }, line: { color: tokens.ink, width: 1 } });
  slide.addShape("roundRect", { x: 10.7, y: 4.95, w: 1.6, h: 1.0, fill: { color: tokens.accent }, line: { color: tokens.ink, width: 1 } });
  if (spec.kicker) {
    slide.addShape("roundRect", { x: 0.88, y: 1.05, w: 2.1, h: 0.4, fill: { color: tokens.accent2 }, line: { color: tokens.ink, width: 1 } });
    slide.addText(String(spec.kicker).toUpperCase(), { x: 1.06, y: 1.16, w: 1.72, h: 0.14, fontFace: tokens.font, fontSize: 8, bold: true, color: tokens.ink, align: "center", margin: 0, fit: "shrink" });
  }
  slide.addText(spec.title || "", { x: 0.82, y: 1.55, w: 8.2, h: 1.6, fontFace: tokens.titleFont, fontSize: 43, bold: true, color: tokens.ink, margin: 0, fit: "shrink" });
  slide.addText(spec.subtitle || "", { x: 0.9, y: 3.45, w: 7.25, h: 0.72, fontFace: tokens.font, fontSize: 18, color: tokens.muted, margin: 0, fit: "shrink" });
};

export const playful = {
  name: "playful",
  description: "Bright, energetic theme for events, informal plans, classroom activities, and social decks.",
  tokens,
  layouts,
};
