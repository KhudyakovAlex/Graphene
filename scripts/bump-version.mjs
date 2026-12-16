// Следующий номер линии: VERSION, package.json и корень package-lock.
//
//   node scripts/bump-version.mjs
//
// Патч +1. 1.0.0 → 1.0.1. Вызывает workflow витрины на каждый push в main.

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const versionPath = join(root, "VERSION");
const current = readFileSync(versionPath, "utf8").trim();
const match = /^(\d+)\.(\d+)\.(\d+)$/.exec(current);

if (!match) {
  console.error(`VERSION must be major.minor.patch, got ${JSON.stringify(current)}`);
  process.exit(1);
}

const next = `${match[1]}.${match[2]}.${Number(match[3]) + 1}`;
const from = `"version": "${current}"`;
const to = `"version": "${next}"`;

writeFileSync(versionPath, `${next}\n`);

const pkgPath = join(root, "package.json");
const pkg = readFileSync(pkgPath, "utf8");
if (!pkg.includes(from)) {
  console.error("package.json has no root version matching VERSION");
  process.exit(1);
}
writeFileSync(pkgPath, pkg.replace(from, to));

const lockPath = join(root, "package-lock.json");
let seen = 0;
const lock = readFileSync(lockPath, "utf8").replaceAll(from, (found) => {
  seen += 1;
  return seen <= 2 ? to : found;
});
if (seen < 2) {
  console.error("package-lock.json is missing the root version");
  process.exit(1);
}
writeFileSync(lockPath, lock);

console.log(next);
