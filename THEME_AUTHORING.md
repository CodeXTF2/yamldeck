# Theme Authoring Guide

This guide is for a large-context model or developer creating a new
`pptxgenjs` theme for `yamldeck`.

Small agents write YAML. Themes write the actual `pptxgenjs` rendering code.

## Goal

Create a theme module that turns compact semantic YAML into neat, editable
PowerPoint slides.

Theme files live in:

```text
js/themes/<theme-name>.mjs
```

External themes can also live in any folder and be loaded with:

```powershell
node js/cli.mjs build spec.yaml -o deck.pptx --theme-dir path/to/themes
```

## Required Export

Export a theme object:

```js
import { makeLayouts } from "./base.mjs";

const tokens = {
  bg: "FFFFFF",
  ink: "111827",
  muted: "6B7280",
  faint: "F3F4F6",
  line: "D1D5DB",
  accent: "2563EB",
  accent2: "0F766E",
  accent3: "EA580C",
  font: "Aptos",
  titleFont: "Aptos Display",
};

const layouts = makeLayouts(tokens);

export const myTheme = {
  name: "my_theme",
  description: "Short description of when to use this theme.",
  tokens,
  layouts,
};
```

For an external theme, prefer:

```js
export default {
  name: "my_theme",
  description: "Short description.",
  tokens,
  layouts,
};
```

## Core Layout Contract

Every theme must implement these core layouts:

```text
cover
section
statement
bullets
metric_row
comparison
chart
table
timeline
image
```

The easiest way to satisfy the contract is:

```js
const layouts = makeLayouts(tokens);
```

Then override only the layouts that need a distinctive look:

```js
layouts.cover = (ctx) => {
  const { slide, spec, SW, SH } = ctx;
  slide.background = { color: tokens.bg };
  slide.addText(spec.title || "", {
    x: 0.8,
    y: 1.4,
    w: 9.5,
    h: 1.2,
    fontFace: tokens.titleFont,
    fontSize: 42,
    bold: true,
    color: tokens.ink,
    margin: 0,
    fit: "shrink",
  });
};
```

Run:

```powershell
node js/cli.mjs check-theme my_theme
```

For external themes:

```powershell
node js/cli.mjs check-theme my_theme --theme-dir path/to/themes
```

## Renderer Context

Each layout receives:

```js
{
  pptx,   // pptxgenjs presentation instance
  slide,  // current pptxgenjs slide
  spec,   // current slide YAML object
  deck,   // normalized deck spec
  theme,  // selected theme object
  resources, // resolver for deck and theme resources
  index,  // 1-based rendered slide index
  count,  // total rendered slide count after pagination
  SW,     // slide width, 13.333
  SH      // slide height, 7.5
}
```

Use inches for coordinates. The deck is widescreen `13.333 x 7.5`.

## Metadata

Add descriptions so small agents can discover the theme and layouts.

Theme description:

```js
description: "Dark operations theme for security, technical monitoring, and status briefs."
```

For custom layouts, add `layoutMeta`:

```js
layoutMeta: {
  quote: {
    description: "Large quote slide with attribution and optional note.",
    required: ["layout", "quote"],
    optional: ["attribution", "note"],
    fields: {
      layout: "Must be 'quote'.",
      quote: "Large pull-quote text.",
      attribution: "Optional speaker or source line.",
      note: "Optional short context note.",
    },
  },
}
```

Core layout metadata already exists in `js/schema.mjs`; only override it if the
theme changes semantics.

## Theme Resources

Themes can ship images or other assets:

```text
js/themes/assets/my-theme-texture.png
```

Declare them on the theme object:

```js
export const myTheme = {
  name: "my_theme",
  description: "Short description.",
  resources: {
    texture: "assets/my-theme-texture.png",
    logo: "assets/logo.png",
  },
  tokens,
  layouts,
};
```

Resource paths are resolved relative to the theme file. In a layout, embed the
resource through `ctx.resources`:

```js
layouts.cover = ({ slide, spec, resources }) => {
  slide.background = { color: tokens.bg };
  resources.addImage(slide, "texture", { x: 0, y: 0, w: 13.333, h: 7.5 });
  slide.addText(spec.title || "", { x: 0.8, y: 1.2, w: 8, h: 1, fontSize: 40 });
};
```

Do not pass raw paths to `slide.addImage`. Use `resources.image(ref)` or
`resources.addImage(slide, ref, opts)` so the image is converted to embedded
data before the PPTX is written.

Discovery commands:

```powershell
node js/cli.mjs list-themes --verbose
node js/cli.mjs list-layouts my_theme
node js/cli.mjs describe-theme my_theme
node js/cli.mjs describe-layout quote --theme my_theme
```

Use `--minimal` to inspect the token-efficient form seen by small agents.

## Custom Layouts

Themes may implement extra layouts:

```js
layouts.quote = ({ slide, spec }) => {
  slide.background = { color: tokens.bg };
  slide.addText(spec.quote || spec.title || "", {
    x: 1.1,
    y: 1.4,
    w: 10,
    h: 2.4,
    fontFace: tokens.titleFont,
    fontSize: 32,
    bold: true,
    color: tokens.ink,
    margin: 0,
    fit: "shrink",
  });
};
```

Custom layouts are valid only when the selected theme implements them.

## Auto Pagination

The engine auto-splits oversized repeatable fields before rendering.

Built-in rules:

```text
bullets: 6 per slide
metric_row: 4 metrics per slide
comparison: 5 bullets per side per slide
table: 8 rows per slide
timeline: 5 events per slide
```

Add or override pagination rules with `layoutPagination`:

```js
export const myTheme = {
  name: "my_theme",
  description: "Short description.",
  tokens,
  layouts,
  layoutPagination: {
    quote_list: [{ paths: [["quotes"]], max: 3 }],
    table: [{ paths: [["rows"]], max: 6 }],
  },
};
```

Each rule has:

```js
{
  paths: [["rows"]], // object paths inside a slide spec
  max: 8             // items per rendered continuation slide
}
```

The engine appends `(1/2)`, `(2/2)`, etc. to continuation slide titles.

## Design Rules

Prioritize:

- Readability over novelty.
- Editable native PowerPoint shapes, text, charts, and tables.
- Consistent margins and type scale.
- Short text boxes with `fit: "shrink"` where appropriate.
- Clear hierarchy: one dominant read per slide.

Avoid:

- Tiny text.
- Overlapping readable text.
- Screenshot-only slides.
- Repeated generic card grids unless the layout truly needs them.
- Hardcoded assumptions that all arrays are short. The engine paginates, but
  each rendered page still needs to look good.

## Practical Helpers

`pptxgenjs` uses string shape names in this project:

```js
slide.addShape("rect", { x, y, w, h, fill: { color: "FFFFFF" } });
slide.addShape("roundRect", { x, y, w, h, fill: { color: "F3F4F6" } });
slide.addShape("line", { x, y, w, h: 0, line: { color: "D1D5DB", width: 1 } });
```

Common text pattern:

```js
slide.addText(text, {
  x,
  y,
  w,
  h,
  fontFace: tokens.font,
  fontSize: 14,
  color: tokens.ink,
  bold: false,
  margin: 0,
  fit: "shrink",
});
```

Charts:

```js
slide.addChart(pptx.ChartType.bar, series, {
  x: 1,
  y: 1.8,
  w: 8.5,
  h: 4.5,
  showLegend: true,
  chartColors: [tokens.accent, tokens.accent2, tokens.accent3],
});
```

## Verification Checklist

After creating or changing a theme, run:

```powershell
node js/cli.mjs check-theme my_theme
node js/cli.mjs list-layouts my_theme
node js/cli.mjs describe-theme my_theme --minimal
node js/cli.mjs build examples/showcase/overflow_pagination.yaml -o tmp_overflow.pptx
```

For external themes:

```powershell
node js/cli.mjs check-theme my_theme --theme-dir path/to/themes
node js/cli.mjs list-layouts my_theme --theme-dir path/to/themes
```

Then smoke-test the generated deck:

```powershell
python -c "from pptx import Presentation; print(len(Presentation('tmp_overflow.pptx').slides))"
```

If the theme adds a custom layout, create a small YAML example under
`examples/theme_gallery/` and add it to `npm run build:themes`.
