# Agent Guide

Write YAML only.

```yaml
title: Deck Title
theme: clean
slides:
  - layout: cover
    title: Deck Title
    subtitle: One sentence.
  - layout: bullets
    title: Key points
    bullets:
      - Short point.
      - Short point.
```

Use these core layouts:

- `cover`: title slide.
- `section`: short divider.
- `statement`: one large claim plus optional body.
- `bullets`: short bullet list.
- `metric_row`: metrics with `label`, `value`, `note`.
- `comparison`: `left` and `right`, each with `title` and `bullets`.
- `chart`: bar or line chart with `categories` and `series`.
- `table`: table with `columns` and `rows`.
- `timeline`: events with `date` and `label`.
- `image`: image-led slide with `image`, optional `caption`, optional `note`.

Use resources for images:

```yaml
resources:
  product: ../assets/product.png
slides:
  - layout: image
    title: Product screenshot
    image: product
```

Images are embedded into the PPTX during build; the final deck does not depend
on the original path.

Themes can add custom layouts. Before using a custom layout, inspect the
selected theme:

```powershell
node js/cli.mjs list-layouts <theme>
node js/cli.mjs describe-layout <layout> --theme <theme>
```

Prefer core layouts unless the prompt clearly benefits from a custom layout.

Useful discovery commands:

```powershell
node js/cli.mjs list-themes --verbose
node js/cli.mjs list-themes --layout <layout>
node js/cli.mjs themes-for-layout <layout>
node js/cli.mjs search-layouts <query>
node js/cli.mjs describe-theme <theme>
node js/cli.mjs describe-layout <layout>
```

Use `--minimal` for lowest-token discovery output. Use `--json` only when a
caller needs structured parsing.

```powershell
node js/cli.mjs describe-layout chart --minimal
```

Keep titles under 90 characters. Keep bullets under 14 words. The engine
auto-splits long arrays into continuation slides:

- bullets: 6 per rendered slide
- metrics: 4 per rendered slide
- comparison bullets: 5 per side per rendered slide
- table rows: 8 per rendered slide
- timeline events: 5 per rendered slide

Still split crowded ideas into separate conceptual slides; pagination solves
overflow count, not verbose copy.

Build:

```powershell
node js/cli.mjs validate spec.yaml
node js/cli.mjs build spec.yaml -o deck.pptx
```
