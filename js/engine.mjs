import fs from "node:fs";
import path from "node:path";
import pptxgen from "pptxgenjs";
import { createResourceResolver } from "./resources.mjs";
import { CORE_LAYOUT_PAGINATION } from "./schema.mjs";

export const SLIDE_W = 13.333;
export const SLIDE_H = 7.5;

export async function buildDeck(spec, theme, outputFile, opts = {}) {
  const pptx = new pptxgen();
  configureDeck(pptx, spec);
  const slides = expandSlides(spec.slides, theme);
  const resources = createResourceResolver({ spec, theme, resourceDirs: opts.resourceDirs || [] });

  slides.forEach((slideSpec, i) => {
    const slide = pptx.addSlide();
    const renderer = theme.layouts[slideSpec.layout];
    if (!renderer) {
      throw new Error(`Theme '${theme.name}' does not implement layout '${slideSpec.layout}'.`);
    }
    renderer({
      pptx,
      slide,
      spec: slideSpec,
      deck: { ...spec, slides },
      theme,
      resources,
      index: i + 1,
      count: slides.length,
      SW: SLIDE_W,
      SH: SLIDE_H,
    });
  });

  fs.mkdirSync(path.dirname(outputFile), { recursive: true });
  await pptx.writeFile({ fileName: outputFile });
  return outputFile;
}

export function expandSlides(slides, theme) {
  const pagination = { ...CORE_LAYOUT_PAGINATION, ...(theme.layoutPagination || {}) };
  return slides.flatMap((slide) => paginateSlide(slide, pagination[slide.layout] || []));
}

function paginateSlide(slide, rules) {
  if (!rules.length) return [slide];

  const pageCount = Math.max(
    1,
    ...rules.map((rule) => {
      const longest = Math.max(0, ...rule.paths.map((pathParts) => getAtPath(slide, pathParts)?.length || 0));
      return Math.max(1, Math.ceil(longest / rule.max));
    }),
  );

  if (pageCount <= 1) return [slide];

  return Array.from({ length: pageCount }, (_, pageIndex) => {
    const page = structuredClone(slide);
    page.title = continuationTitle(slide.title, pageIndex + 1, pageCount);
    page._pagination = { page: pageIndex + 1, pages: pageCount, sourceTitle: slide.title };
    for (const rule of rules) {
      for (const pathParts of rule.paths) {
        const value = getAtPath(slide, pathParts);
        if (Array.isArray(value)) {
          const [start, end] = balancedRange(value.length, pageCount, pageIndex);
          setAtPath(page, pathParts, value.slice(start, end));
        }
      }
    }
    return page;
  });
}

function balancedRange(total, pages, pageIndex) {
  if (pages <= 1) return [0, total];
  const base = Math.floor(total / pages);
  const extra = total % pages;
  const start = pageIndex * base + Math.min(pageIndex, extra);
  const size = base + (pageIndex < extra ? 1 : 0);
  return [start, start + size];
}

function continuationTitle(title, page, pages) {
  const base = String(title || "").replace(/\s+\(\d+\/\d+\)$/, "");
  return `${base} (${page}/${pages})`;
}

function getAtPath(obj, pathParts) {
  return pathParts.reduce((current, key) => current?.[key], obj);
}

function setAtPath(obj, pathParts, value) {
  let current = obj;
  for (const key of pathParts.slice(0, -1)) {
    if (!current[key] || typeof current[key] !== "object") current[key] = {};
    current = current[key];
  }
  current[pathParts[pathParts.length - 1]] = value;
}

function configureDeck(pptx, spec) {
  pptx.defineLayout({ name: "LAYOUT_WIDE", width: SLIDE_W, height: SLIDE_H });
  pptx.layout = "LAYOUT_WIDE";
  pptx.author = spec.author;
  pptx.company = "yamldeck";
  pptx.subject = spec.title;
  pptx.title = spec.title;
  pptx.lang = "en-US";
}
