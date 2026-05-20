import { makeLayouts } from "../js/themes/base.mjs";

const tokens = {
  bg: "FAFAFA",
  ink: "111111",
  muted: "606060",
  faint: "EEEEEE",
  line: "CFCFCF",
  accent: "111111",
  accent2: "666666",
  accent3: "AAAAAA",
  font: "Aptos",
  titleFont: "Aptos Display",
};

export default {
  name: "mono",
  description: "External monochrome demo theme loaded from an installed theme directory.",
  tokens,
  layouts: makeLayouts(tokens),
};
