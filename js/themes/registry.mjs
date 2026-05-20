import { clean } from "./clean.mjs";
import { editorial } from "./editorial.mjs";
import { executive } from "./executive.mjs";
import { forest } from "./forest.mjs";
import { midnight } from "./midnight.mjs";
import { minimal } from "./minimal.mjs";
import { playful } from "./playful.mjs";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const themes = {
  clean,
  editorial,
  executive,
  forest,
  midnight,
  minimal,
  playful,
};

export function listThemes(themeDir = null) {
  const names = Object.keys(themes);
  if (themeDir && fs.existsSync(themeDir)) {
    for (const file of fs.readdirSync(themeDir)) {
      if (file.endsWith(".mjs") && !file.startsWith("_")) {
        names.push(path.basename(file, ".mjs"));
      }
    }
  }
  return [...new Set(names)].sort();
}

export async function getThemes(themeDir = null) {
  const names = listThemes(themeDir);
  return Promise.all(names.map((name) => getTheme(name, themeDir)));
}

export async function getTheme(name, themeDir = null) {
  const theme = themes[name];
  if (theme) return withBaseDir(theme, path.dirname(fileURLToPath(import.meta.url)));
  if (!theme) {
    if (themeDir) {
      const candidate = path.resolve(themeDir, `${name}.mjs`);
      if (fs.existsSync(candidate)) {
        const module = await import(pathToFileURL(candidate).href);
        return withBaseDir(module.default || module.theme || module[name], path.dirname(candidate));
      }
    }
    throw new Error(`Unknown theme '${name}'. Available: ${listThemes(themeDir).join(", ")}`);
  }
}

function withBaseDir(theme, baseDir) {
  return { ...theme, _baseDir: baseDir };
}
