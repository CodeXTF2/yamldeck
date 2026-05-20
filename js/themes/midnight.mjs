import { makeLayouts } from "./base.mjs";

const tokens = {
  bg: "0B1020",
  ink: "F8FAFC",
  muted: "B8C2D6",
  faint: "172036",
  line: "334155",
  accent: "38BDF8",
  accent2: "FBBF24",
  accent3: "A78BFA",
  font: "Aptos",
  titleFont: "Aptos Display",
};

export const midnight = {
  name: "midnight",
  description: "Dark operations theme for security, technical monitoring, and high-contrast status briefs.",
  tokens,
  layouts: makeLayouts(tokens),
};
