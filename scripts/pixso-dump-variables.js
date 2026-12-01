// Выгрузка переменных DS_Graphene для scripts/check-tokens.mjs.
//
// Запускается внутри Pixso через MCP `eval_script` (только когда владелец
// просит синхронизацию). Результат сохранить как .pixso-temp/variables.json —
// папка в .gitignore, в изменения не входит.
//
// Формат строки результата:
// { collection, name, type, scopes, code: { WEB: "--color-bg-brand" } | null,
//   modes: { Light: { color: "rgb(255 128 0)" } | { literal: 12 } | { alias, resolved } } }
//
// Цвет сразу в CSS-виде rgb(r g b) или rgb(r g b / a). Число — px по
// соглашению core.scale. Алиас на core.color разворачивается в `resolved`.

function color(v) {
  if (!v || typeof v !== "object" || !("r" in v)) return null;
  const r = Math.round(v.r * 255);
  const g = Math.round(v.g * 255);
  const b = Math.round(v.b * 255);
  const a = v.a == null ? 1 : Math.round(v.a * 1000) / 1000;
  return a < 1 ? "rgb(" + r + " " + g + " " + b + " / " + a + ")" : "rgb(" + r + " " + g + " " + b + ")";
}

const cols = await pixso.variables.getLocalVariableCollectionsAsync();
const vars = await pixso.variables.getLocalVariablesAsync();

const byId = {};
vars.forEach((v) => { byId[v.id] = v; });
const colById = {};
cols.forEach((c) => { colById[c.id] = c; });

function describe(value, depth) {
  if (depth > 8) return { raw: value };
  if (value && value.type === "VARIABLE_ALIAS") {
    const target = byId[value.id];
    return {
      alias: target ? target.name : value.id,
      resolved: target
        ? describe(target.valuesByMode[Object.keys(target.valuesByMode)[0]], depth + 1)
        : null,
    };
  }
  const c = color(value);
  if (c) return { color: c };
  if (typeof value === "number" || typeof value === "string" || typeof value === "boolean") {
    return { literal: value };
  }
  return { raw: value };
}

return vars.map((v) => {
  const col = colById[v.variableCollectionId];
  const modes = {};
  (col.modes || []).forEach((m) => { modes[m.name] = describe(v.valuesByMode[m.modeId], 0); });
  return {
    collection: col.name,
    name: v.name,
    type: v.resolvedType,
    scopes: v.scopes,
    code: v.codeSyntax || null,
    modes,
  };
});
