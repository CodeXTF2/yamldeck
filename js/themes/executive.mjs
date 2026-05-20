import { makeLayouts } from "./base.mjs";

const tokens = {
  bg: "F7F4EE",
  ink: "101820",
  muted: "5F6B74",
  faint: "ECE7DD",
  line: "D8D0C2",
  accent: "8A5A2B",
  accent2: "315C57",
  accent3: "B65C38",
  font: "Georgia",
  titleFont: "Georgia",
};

export const executive = {
  name: "executive",
  description: "Warm, restrained executive theme for pitches, operating reviews, and market updates.",
  tokens,
  layouts: makeLayouts(tokens),
};
