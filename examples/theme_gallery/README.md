# Theme Gallery

Run these from the repository root:

```powershell
cd C:\Users\Admin\Desktop\AI\AI_workspace\yamldeck
```

## Midnight

```powershell
node js/cli.mjs validate examples/theme_gallery/midnight_demo.yaml
node js/cli.mjs build examples/theme_gallery/midnight_demo.yaml -o examples/theme_gallery/outputs/midnight_demo.pptx
```

Output: [outputs/midnight_demo.pptx](outputs/midnight_demo.pptx)

## Minimal

```powershell
node js/cli.mjs validate examples/theme_gallery/minimal_demo.yaml
node js/cli.mjs build examples/theme_gallery/minimal_demo.yaml -o examples/theme_gallery/outputs/minimal_demo.pptx
```

Output: [outputs/minimal_demo.pptx](outputs/minimal_demo.pptx)

## Forest

```powershell
node js/cli.mjs validate examples/theme_gallery/forest_demo.yaml
node js/cli.mjs build examples/theme_gallery/forest_demo.yaml -o examples/theme_gallery/outputs/forest_demo.pptx
```

Output: [outputs/forest_demo.pptx](outputs/forest_demo.pptx)

## Editorial

```powershell
node js/cli.mjs validate examples/theme_gallery/editorial_demo.yaml
node js/cli.mjs build examples/theme_gallery/editorial_demo.yaml -o examples/theme_gallery/outputs/editorial_demo.pptx
```

Output: [outputs/editorial_demo.pptx](outputs/editorial_demo.pptx)

## Editorial Custom Layout

This uses the `editorial` theme's custom `quote` layout.

```powershell
node js/cli.mjs validate examples/theme_gallery/editorial_custom_layout.yaml
node js/cli.mjs build examples/theme_gallery/editorial_custom_layout.yaml -o examples/theme_gallery/outputs/editorial_custom_layout.pptx
```

Output: [outputs/editorial_custom_layout.pptx](outputs/editorial_custom_layout.pptx)

## Mono External Theme

This uses `installed_js_themes/mono.mjs` via `--theme-dir`.

```powershell
node js/cli.mjs validate examples/theme_gallery/mono_demo.yaml --theme-dir installed_js_themes
node js/cli.mjs build examples/theme_gallery/mono_demo.yaml -o examples/theme_gallery/outputs/mono_demo.pptx --theme-dir installed_js_themes
```

Output: [outputs/mono_demo.pptx](outputs/mono_demo.pptx)
