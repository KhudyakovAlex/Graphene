// Сверка сгенерированных SVG с src/components/icons.ts.
//
//   node scripts/check-icons.mjs
//
// Источник имён — мастера 09 Icons. Каталог OLD_VERSION/others/ в пакет не входит.

import { readdirSync, readFileSync, existsSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const svgDir = join(root, "src", "assets", "icons");
const tsPath = join(root, "src", "components", "icons.ts");
const errors = [];

if (existsSync(join(svgDir, "others"))) {
  errors.push("src/assets/icons/others/ must not exist; 09 Icons is the only catalog");
}

const svgs = existsSync(svgDir)
  ? readdirSync(svgDir)
      .filter((f) => f.endsWith(".svg"))
      .map((f) => f.slice(0, -4))
      .sort()
  : [];

const ts = readFileSync(tsPath, "utf8");
const names = [...ts.matchAll(/^\s+"([a-z0-9-]+)": \{/gm)].map((m) => m[1]).sort();
const aliasBlock = ts.match(/export const iconAliases = \{([\s\S]*?)\n\} as const/);
if (!aliasBlock) errors.push("iconAliases block is missing from icons.ts");
const aliases = Object.fromEntries(
  [...(aliasBlock?.[1].matchAll(/"?([a-z0-9-]+)"?:\s*"([a-z0-9-]+)"/g) ?? [])].map((m) => [m[1], m[2]]),
);
const aliasNames = Object.keys(aliases).sort();
const publicNames = [...new Set([...names, ...aliasNames])].sort();

if (svgs.length === 0) errors.push("no SVG files in src/assets/icons");
if (names.length === 0) errors.push("no icon keys in src/components/icons.ts");

for (const [alias, target] of Object.entries(aliases)) {
  if (!names.includes(target)) errors.push(`alias ${alias} → missing ${target}`);
}

const onlySvg = svgs.filter((s) => !publicNames.includes(s));
const onlyTs = publicNames.filter((s) => !svgs.includes(s));
if (onlySvg.length) errors.push(`SVG without icons.ts key or alias: ${onlySvg.join(", ")}`);
if (onlyTs.length) errors.push(`icons.ts name without SVG: ${onlyTs.join(", ")}`);

const pkg = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
if (pkg.exports?.["./icons/*"] !== "./dist/assets/icons/*") {
  errors.push('package.json is missing export "./icons/*": "./dist/assets/icons/*"');
}

if (errors.length) {
  process.stderr.write(errors.map((e) => `error: ${e}`).join("\n") + "\n");
  process.exit(1);
}

process.stdout.write(
  `Verified ${names.length} masters and ${aliasNames.length} aliases; SVG names match; public ./icons/* export present.\n`,
);
