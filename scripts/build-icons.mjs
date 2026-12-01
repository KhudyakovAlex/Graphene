// Собирает src/assets/icons/*.svg и src/components/icons.ts
// из выгрузки .pixso-temp/icons.json (scripts/pixso-dump-icons.js).
//
//   node scripts/build-icons.mjs [путь/к/icons.json]

import { copyFileSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const dumpPath = resolve(root, process.argv[2] ?? ".pixso-temp/icons.json");
const svgDir = join(root, "src", "assets", "icons");
const tsPath = join(root, "src", "components", "icons.ts");
const themePath = join(root, "src", "tokens", "theme.css");

const dump = JSON.parse(readFileSync(dumpPath, "utf8"));
const raw = dump.icons ?? dump;
if (!Array.isArray(raw) || raw.length === 0) {
  throw new Error(`No icons in ${dumpPath}`);
}

/** Светлая тема из src/tokens/theme.css: запасное значение для SVG-файлов вне темы. */
const lightTokens = (() => {
  const css = readFileSync(themePath, "utf8");
  const block = css.match(/\[data-theme="light"\]\s*\{([^}]*)\}/);
  if (!block) throw new Error("light theme block not found in theme.css");
  return new Map([...block[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)].map((m) => [m[1], m[2].trim()]));
})();

/** Переменная Pixso `color/icon/success` → `--color-icon-success`; она должна быть в theme.css. */
function tokenOf(variable, slug) {
  const name = `--${variable.replace(/\//g, "-")}`;
  if (!lightTokens.has(name)) throw new Error(`${slug}: ${name} (${variable}) is not in theme.css`);
  return name;
}

/** Цветные мастера (Icon/status-*): слой bg_status и цветной контур, заливки — токены. */
function layersOf(icon) {
  if (!icon.layers) return undefined;
  const layers = icon.layers.map((l) => {
    const fill = tokenOf(l.variable, icon.slug);
    if (l.role === "bg") return { kind: "rect", x: l.x, y: l.y, w: l.w, h: l.h, fill };
    if (l.role === "glyph" || l.role === "outline") return { kind: "path", d: l.d, fill };
    throw new Error(`${icon.slug}: unknown layer role ${l.role}`);
  });
  const outline = layers.length === 3 && layers[2].kind === "path";
  if (layers[0].kind !== "rect" || layers[1].kind !== "path" || (layers.length !== 2 && !outline)) {
    throw new Error(`${icon.slug}: expected [bg rect, glyph path] layers`);
  }
  return layers;
}

function paintOf(icon) {
  if (icon.paint === "stroke" || icon.slug === "spinner") {
    return {
      paint: "stroke",
      strokeWidth: icon.strokeWidth ?? 2,
      strokeLinecap: icon.strokeLinecap ?? "round",
    };
  }
  return { paint: "fill" };
}

const icons = raw
  .map((icon) => {
    const paint = paintOf(icon);
    if (!icon.slug || !icon.paths?.length) {
      throw new Error(`Bad icon record: ${icon.name ?? icon.slug}`);
    }
    const layers = layersOf(icon);
    if (layers) {
      // Слои лежат в координатах кадра мастера, без смещения.
      return { slug: icon.slug, name: icon.name, w: icon.w, h: icon.h, ox: 0, oy: 0, paint: "fill", layers, paths: [layers[1].d] };
    }
    return {
      slug: icon.slug,
      name: icon.name,
      w: icon.w,
      h: icon.h,
      ox: icon.ox ?? 0,
      oy: icon.oy ?? 0,
      ...paint,
      paths: (() => {
        const parts = icon.paths.map((p) => {
          if (!p.d) throw new Error(`Empty path in ${icon.slug}`);
          if (p.x != null || p.y != null) {
            throw new Error(`${icon.slug}: subpath offset must be applied before join`);
          }
          return p.d;
        });
        return [parts.join(" ")];
      })(),
    };
  })
  .sort((a, b) => a.slug.localeCompare(b.slug));

const slugs = icons.map((i) => i.slug);
const dup = slugs.filter((s, i) => slugs.indexOf(s) !== i);
if (dup.length) throw new Error(`Duplicate slugs: ${dup.join(", ")}`);

/** Публичные имена, которых нет у мастера. `roll-up` — подпись roll_up на 09 Icons и имя в 0.3.0. */
const iconAliases = {
  grid: "grid-icons",
  "roll-up": "minus",
};

mkdirSync(svgDir, { recursive: true });
for (const file of readdirSync(svgDir).filter((f) => f.endsWith(".svg"))) {
  rmSync(join(svgDir, file));
}

function xmlEscape(s) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function pathAttrs(icon) {
  if (icon.paint === "stroke") {
    return `fill="none" stroke="currentColor" stroke-width="${icon.strokeWidth}" stroke-linecap="${icon.strokeLinecap}"`;
  }
  return `fill="currentColor" fill-rule="evenodd"`;
}

/** `fill` через токен; запасное значение — светлая тема, чтобы файл жил и вне темы (`<img>`). */
function tokenFill(name) {
  return `style="fill: var(${name}, ${lightTokens.get(name)})"`;
}

function layerMarkup(layer) {
  return layer.kind === "rect"
    ? `  <rect x="${layer.x}" y="${layer.y}" width="${layer.w}" height="${layer.h}" ${tokenFill(layer.fill)} />`
    : `  <path d="${xmlEscape(layer.d)}" fill-rule="evenodd" ${tokenFill(layer.fill)} />`;
}

for (const icon of icons) {
  const path = `<path d="${xmlEscape(icon.paths[0])}" ${pathAttrs(icon)} />`;
  const group = icon.layers
    ? icon.layers.map(layerMarkup).join("\n")
    : icon.ox || icon.oy
      ? `  <g transform="translate(${icon.ox} ${icon.oy})">\n    ${path}\n  </g>`
      : `  ${path}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${icon.w} ${icon.h}" fill="none">
${group}
</svg>
`;
  writeFileSync(join(svgDir, `${icon.slug}.svg`), svg);
}

for (const [alias, target] of Object.entries(iconAliases)) {
  if (!slugs.includes(target)) throw new Error(`Alias ${alias} → missing ${target}`);
  copyFileSync(join(svgDir, `${target}.svg`), join(svgDir, `${alias}.svg`));
}

function tsGlyph(icon) {
  const fields = [
    `w: ${icon.w}`,
    `h: ${icon.h}`,
    `ox: ${icon.ox}`,
    `oy: ${icon.oy}`,
    `paths: [${icon.paths.map((d) => JSON.stringify(d)).join(", ")}]`,
  ];
  if (icon.paint === "stroke") {
    fields.push(`paint: "stroke"`);
    fields.push(`strokeWidth: ${icon.strokeWidth}`);
    fields.push(`strokeLinecap: "${icon.strokeLinecap}"`);
  }
  if (icon.layers) {
    const layers = icon.layers.map((l) =>
      l.kind === "rect"
        ? `{ kind: "rect", x: ${l.x}, y: ${l.y}, w: ${l.w}, h: ${l.h}, fill: ${JSON.stringify(l.fill)} }`
        : `{ kind: "path", d: ${JSON.stringify(l.d)}, fill: ${JSON.stringify(l.fill)} }`,
    );
    fields.push(`layers: [${layers.join(", ")}]`);
  }
  return `  ${JSON.stringify(icon.slug)}: { ${fields.join(", ")} }`;
}

const ts = `/**
 * Generated from DS_Graphene page 09 Icons (Masters · Icons → Icon).
 * Do not edit by hand. Re-run: node scripts/build-icons.mjs
 */

export type IconPath = string | { d: string; x: number; y: number };

/** Слой цветной иконки (Icon/status-*). \`fill\` — имя CSS-переменной токена. */
export type IconLayer =
  | { kind: "rect"; x: number; y: number; w: number; h: number; fill: string }
  | { kind: "path"; d: string; fill: string };

export type IconGlyph = {
  w: number;
  h: number;
  ox: number;
  oy: number;
  paths: readonly IconPath[];
  /** Есть только у цветных мастеров: рисуются вместо \`paths\`, \`currentColor\` не используется. */
  layers?: readonly IconLayer[];
  paint?: "stroke";
  strokeWidth?: number;
  strokeLinecap?: "round";
};

export const icons = {
${icons.map(tsGlyph).join(",\n")},
} as const satisfies Record<string, IconGlyph>;

/** Подпись на 09 Icons или имя 0.3.0, если оно не совпало со слагом мастера. */
export const iconAliases = {
  grid: "grid-icons",
  "roll-up": "minus",
} as const;

export type IconId = keyof typeof icons;
export type IconName = IconId | keyof typeof iconAliases;

export const iconNames = Object.keys(icons) as IconId[];

export function resolveIcon(name: IconName): IconGlyph {
  const id = name in iconAliases ? iconAliases[name as keyof typeof iconAliases] : name;
  return icons[id as IconId];
}
`;

writeFileSync(tsPath, ts);
process.stdout.write(`Wrote ${icons.length} icons → src/assets/icons and src/components/icons.ts\n`);
