import fs from "node:fs";
import path from "node:path";

const IMAGE_MIME = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".gif": "image/gif",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

export function createResourceResolver({ spec, theme, resourceDirs = [] }) {
  const specBase = spec._baseDir || process.cwd();
  const themeBase = theme._baseDir || process.cwd();
  const dirs = resourceDirs.map((dir) => path.resolve(dir));

  function lookup(ref) {
    if (!ref) throw new Error("Resource reference is required.");
    if (typeof ref === "object" && ref.data) return ref;

    const value = typeof ref === "object" ? ref.path || ref.resource || ref.id : ref;
    if (!value) throw new Error(`Invalid resource reference: ${JSON.stringify(ref)}`);
    if (typeof value !== "string") throw new Error(`Resource reference must be a string: ${JSON.stringify(ref)}`);
    if (value.startsWith("data:")) return { data: value };

    const key = value.startsWith("@") ? value.slice(1) : value;
    const deckResource = spec.resources?.[key];
    if (deckResource) return lookupWithBase(deckResource, specBase);
    const themeResource = theme.resources?.[key];
    if (themeResource) return lookupWithBase(themeResource, themeBase);

    return lookupWithBase(value, specBase);
  }

  function lookupWithBase(value, baseDir) {
    if (typeof value === "object" && value.data) return value;
    const rawPath = typeof value === "object" ? value.path : value;
    if (!rawPath || typeof rawPath !== "string") {
      throw new Error(`Invalid resource path: ${JSON.stringify(value)}`);
    }
    if (rawPath.startsWith("data:")) return { data: rawPath };

    const candidates = [
      path.isAbsolute(rawPath) ? rawPath : null,
      path.resolve(baseDir, rawPath),
      path.resolve(themeBase, rawPath),
      path.resolve(process.cwd(), rawPath),
      ...dirs.map((dir) => path.resolve(dir, rawPath)),
    ].filter(Boolean);

    const found = candidates.find((candidate) => fs.existsSync(candidate));
    if (!found) throw new Error(`Resource not found: ${rawPath}`);
    return { path: found };
  }

  function image(ref) {
    const resource = lookup(ref);
    if (resource.data) return resource.data;
    const ext = path.extname(resource.path).toLowerCase();
    const mime = IMAGE_MIME[ext];
    if (!mime) throw new Error(`Unsupported image type '${ext}' for ${resource.path}`);
    const bytes = fs.readFileSync(resource.path);
    return `data:${mime};base64,${bytes.toString("base64")}`;
  }

  function addImage(slide, ref, opts) {
    slide.addImage({ data: image(ref), ...opts });
  }

  return {
    lookup,
    image,
    addImage,
  };
}
