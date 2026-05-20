import { makeLayouts } from "./base.mjs";

const tokens = {
  bg: "FFFFFF",
  ink: "111827",
  muted: "6B7280",
  faint: "F3F4F6",
  line: "D1D5DB",
  accent: "DC2626",
  accent2: "111827",
  accent3: "9CA3AF",
  font: "Aptos",
  titleFont: "Aptos Display",
};

export const minimal = {
  name: "minimal",
  description: "Sparse, high-discipline theme for design reviews, critique, and focused product narratives.",
  tokens,
  layouts: makeLayouts(tokens),
};
