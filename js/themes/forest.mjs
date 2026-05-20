import { makeLayouts } from "./base.mjs";

const tokens = {
  bg: "F2F6EF",
  ink: "193327",
  muted: "5C6F63",
  faint: "E1EADD",
  line: "C4D2BE",
  accent: "1F7A5C",
  accent2: "B85C38",
  accent3: "4C6F91",
  font: "Aptos",
  titleFont: "Aptos Display",
};

export const forest = {
  name: "forest",
  description: "Soft green operations theme for sustainability, logistics, pilots, and field programs.",
  tokens,
  layouts: makeLayouts(tokens),
};
