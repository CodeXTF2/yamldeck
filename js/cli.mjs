#!/usr/bin/env node
import fs from "node:fs";
import { buildDeck } from "./engine.mjs";
import {
  CORE_LAYOUTS,
  CORE_LAYOUT_METADATA,
  getLayoutMetadata,
  missingCoreLayouts,
  readSpec,
  starterSpec,
  validateSpec,
} from "./schema.mjs";
import { getTheme, getThemes, listThemes } from "./themes/registry.mjs";

function usage() {
  console.log(`yamldeck

Commands:
  yamldeck build <spec.yaml> -o <deck.pptx> [--theme-dir <dir>] [--resource-dir <dir>]
  yamldeck validate <spec.yaml> [--theme-dir <dir>]
  yamldeck list-themes [--layout <name>] [--theme-dir <dir>] [--verbose] [--json|--minimal]
  yamldeck themes-for-layout <layout> [--theme-dir <dir>] [--json|--minimal]
  yamldeck list-layouts <theme> [--theme-dir <dir>] [--json|--minimal]
  yamldeck search-layouts <query> [--theme <name>] [--theme-dir <dir>] [--json|--minimal]
  yamldeck describe-theme <theme> [--theme-dir <dir>] [--json|--minimal]
  yamldeck describe-layout <layout> [--theme <name>] [--theme-dir <dir>] [--json|--minimal]
  yamldeck check-theme <theme> [--theme-dir <dir>]
  yamldeck new [-o <spec.yaml>] [--theme <name>]

Direct Node usage:
  node js/cli.mjs build examples/showcase/startup_pitch.yaml -o examples/showcase/outputs/startup_pitch.pptx
`);
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const opts = parseOptions(rest);
  return { command: command || "help", rest: opts.positionals, opts };
}

function parseOptions(args) {
  const positionals = [];
  const opts = { themeDir: null, resourceDirs: [], output: null, theme: null, layout: null, json: false, minimal: false, verbose: false };
  for (let i = 0; i < args.length; i += 1) {
    const arg = args[i];
    if (arg === "-o" || arg === "--output") opts.output = args[++i];
    else if (arg === "--theme-dir") opts.themeDir = args[++i];
    else if (arg === "--resource-dir") opts.resourceDirs.push(args[++i]);
    else if (arg === "--theme") opts.theme = args[++i];
    else if (arg === "--layout") opts.layout = args[++i];
    else if (arg === "--json") opts.json = true;
    else if (arg === "--minimal" || arg === "--min") opts.minimal = true;
    else if (arg === "--verbose" || arg === "-v") opts.verbose = true;
    else positionals.push(arg);
  }
  return { ...opts, positionals };
}

async function loadSpecAndTheme(specFile, themeDir) {
  const spec = readSpec(specFile);
  const theme = await getTheme(spec.theme, themeDir);
  return { spec, theme };
}

function reportValidation(result) {
  for (const warning of result.warnings) console.warn(`warning: ${warning}`);
  for (const error of result.errors) console.error(`error: ${error}`);
}

function emit(value, opts, formatter = null, minimalFormatter = null) {
  if (opts.json) {
    console.log(JSON.stringify(value, null, 2));
    return;
  }
  if (opts.minimal && minimalFormatter) {
    console.log(minimalFormatter(value));
    return;
  }
  if (formatter) {
    console.log(formatter(value));
    return;
  }
  console.log(value);
}

function themeSummary(theme) {
  return {
    name: theme.name,
    description: theme.description || "",
    resources: Object.keys(theme.resources || {}).sort(),
    layouts: Object.keys(theme.layouts || {}).sort(),
  };
}

function layoutSummaries(theme) {
  return Object.keys(theme.layouts || {})
    .sort()
    .map((layout) => getLayoutMetadata(theme, layout));
}

function formatThemes(themes, verbose = false) {
  return themes
    .map((theme) => (verbose ? `${theme.name}\t${theme.description || ""}` : theme.name))
    .join("\n");
}

function formatThemesMinimal(themes, verbose = false) {
  return themes
    .map((theme) => `- name:${theme.name}${verbose && theme.description ? ` desc:${theme.description}` : ""}`)
    .join("\n");
}

function formatLayouts(layouts) {
  return layouts
    .map((layout) => `${layout.name}\t${layout.kind}\t${layout.description}`)
    .join("\n");
}

function formatLayoutsMinimal(layouts) {
  return layouts
    .map((layout) => `- layout:${layout.name} kind:${layout.kind} desc:${layout.description}`)
    .join("\n");
}

function formatThemeDetail(theme) {
  const layouts = layoutSummaries(theme);
  const resources = Object.keys(theme.resources || {}).sort();
  return [
    `${theme.name}: ${theme.description || ""}`,
    resources.length ? `Resources: ${resources.join(", ")}` : "Resources: none",
    "",
    "Layouts:",
    formatLayouts(layouts),
  ].join("\n");
}

function formatThemeDetailMinimal(theme) {
  const layouts = layoutSummaries(theme)
    .map((layout) => `${layout.name}(${layout.kind})`)
    .join(",");
  const resources = Object.keys(theme.resources || {}).sort().join(",");
  return [
    `theme:${theme.name}`,
    `desc:${theme.description || ""}`,
    `resources:${resources || "none"}`,
    `layouts:${layouts}`,
  ].join("\n");
}

function formatLayoutDetail(info) {
  const lines = [
    `${info.name}\t${info.kind}${info.theme ? `\t${info.theme}` : ""}`,
    info.description,
    "",
    `required: ${info.required.join(", ") || "none"}`,
    `optional: ${info.optional.join(", ") || "none"}`,
    "",
    "fields:",
  ];
  for (const [name, desc] of Object.entries(info.fields || {})) {
    lines.push(`  ${name}: ${desc}`);
  }
  return lines.join("\n");
}

function formatLayoutDetailMinimal(info) {
  const fields = Object.entries(info.fields || {})
    .map(([name, desc]) => `${name}=${desc}`)
    .join("; ");
  return [
    `layout:${info.name}`,
    `kind:${info.kind}`,
    info.theme ? `theme:${info.theme}` : null,
    `desc:${info.description}`,
    `required:${info.required.join(",") || "none"}`,
    `optional:${info.optional.join(",") || "none"}`,
    `fields:${fields}`,
  ].filter(Boolean).join("\n");
}

async function themesSupporting(layoutName, themeDir) {
  const themes = await getThemes(themeDir);
  return themes.filter((theme) => typeof theme.layouts?.[layoutName] === "function");
}

async function main() {
  const { command, rest, opts } = parseArgs(process.argv.slice(2));

  if (command === "help" || command === "--help" || command === "-h") {
    usage();
    return;
  }

  if (command === "list-themes") {
    const themes = opts.layout
      ? await themesSupporting(opts.layout, opts.themeDir)
      : await getThemes(opts.themeDir);
    const summaries = themes.map(themeSummary);
    emit(opts.json ? summaries : themes, opts, (value) => formatThemes(value, opts.verbose), (value) => formatThemesMinimal(value, opts.verbose));
    return;
  }

  if (command === "themes-for-layout") {
    const layoutName = rest[0] || opts.layout;
    if (!layoutName) throw new Error("themes-for-layout requires <layout>");
    const themes = await themesSupporting(layoutName, opts.themeDir);
    const summaries = themes.map(themeSummary);
    emit(opts.json ? summaries : themes, opts, (value) => formatThemes(value, opts.verbose), (value) => formatThemesMinimal(value, opts.verbose));
    return;
  }

  if (command === "list-layouts") {
    const themeName = rest[0] || opts.theme || "clean";
    const theme = await getTheme(themeName, opts.themeDir);
    const layouts = layoutSummaries(theme);
    emit(layouts, opts, formatLayouts, formatLayoutsMinimal);
    return;
  }

  if (command === "search-layouts") {
    const query = (rest[0] || "").toLowerCase();
    if (!query) throw new Error("search-layouts requires <query>");
    const themes = opts.theme ? [await getTheme(opts.theme, opts.themeDir)] : await getThemes(opts.themeDir);
    const matches = [];
    for (const theme of themes) {
      for (const layout of layoutSummaries(theme)) {
        const haystack = `${theme.name} ${theme.description || ""} ${layout.name} ${layout.description}`.toLowerCase();
        if (haystack.includes(query)) matches.push(layout);
      }
    }
    emit(matches, opts, formatLayouts, formatLayoutsMinimal);
    return;
  }

  if (command === "describe-theme") {
    const themeName = rest[0] || opts.theme || "clean";
    const theme = await getTheme(themeName, opts.themeDir);
    const detail = { ...themeSummary(theme), layouts: layoutSummaries(theme) };
    emit(detail, opts, () => formatThemeDetail(theme), () => formatThemeDetailMinimal(theme));
    return;
  }

  if (command === "describe-layout") {
    const layoutName = rest[0] || opts.layout;
    if (!layoutName) throw new Error("describe-layout requires <layout>");
    let info;
    if (opts.theme) {
      const theme = await getTheme(opts.theme, opts.themeDir);
      if (typeof theme.layouts?.[layoutName] !== "function") {
        throw new Error(`theme '${theme.name}' does not implement layout '${layoutName}'`);
      }
      info = getLayoutMetadata(theme, layoutName);
    } else if (CORE_LAYOUT_METADATA[layoutName]) {
      info = getLayoutMetadata(null, layoutName);
    } else {
      throw new Error(`custom layout '${layoutName}' requires --theme <name>`);
    }
    emit(info, opts, formatLayoutDetail, formatLayoutDetailMinimal);
    return;
  }

  if (command === "check-theme") {
    const themeName = rest[0] || opts.theme || "clean";
    const theme = await getTheme(themeName, opts.themeDir);
    const missing = missingCoreLayouts(theme);
    if (missing.length) {
      for (const layout of missing) console.error(`missing core layout: ${layout}`);
      process.exitCode = 1;
    } else {
      console.log(`theme '${theme.name}' implements all core layouts`);
    }
    return;
  }

  if (command === "new") {
    const text = starterSpec(opts.theme || "clean");
    if (opts.output) {
      fs.writeFileSync(opts.output, text, "utf8");
      console.log(opts.output);
    } else {
      process.stdout.write(text);
    }
    return;
  }

  if (command === "validate") {
    const specFile = rest[0];
    if (!specFile) throw new Error("validate requires <spec.yaml>");
    const { spec, theme } = await loadSpecAndTheme(specFile, opts.themeDir);
    const result = validateSpec(spec, theme);
    reportValidation(result);
    if (result.errors.length) process.exitCode = 1;
    else console.log(`valid: ${specFile}`);
    return;
  }

  if (command === "build") {
    const specFile = rest[0];
    if (!specFile || !opts.output) throw new Error("build requires <spec.yaml> -o <deck.pptx>");
    const { spec, theme } = await loadSpecAndTheme(specFile, opts.themeDir);
    const result = validateSpec(spec, theme);
    reportValidation(result);
    if (result.errors.length) {
      process.exitCode = 1;
      return;
    }
    const output = await buildDeck(spec, theme, opts.output, { resourceDirs: opts.resourceDirs });
    console.log(output);
    return;
  }

  throw new Error(`Unknown command '${command}'. Run with --help.`);
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
