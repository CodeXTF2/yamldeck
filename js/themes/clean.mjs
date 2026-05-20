import { makeLayouts } from "./base.mjs";

const tokens = {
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

export const clean = {
  name: "clean",
  description: "Neutral, modern theme for product updates, lessons, and general business decks.",
  resources: {
    sample_image: "assets/clean-sample.png",
  },
  tokens,
  layouts: makeLayouts(tokens),
};
