// Выгрузка мастеров DS_Graphene / 09 Icons для scripts/build-icons.mjs.
//
// Запускается внутри Pixso через MCP `eval_script` (только когда владелец
// просит синхронизацию). Результат сохранить как .pixso-temp/icons.json —
// папка в .gitignore, в изменения не входит.
//
// Источник: страница 09 Icons, кадр Masters · Icons → Icon (15:4115).
// Публичное имя: Icon/{name} → kebab-case. Заливку мастера не берём —
// в коде currentColor. У спиннера в файле stroke, не fill.
// Исключение — цветные Icon/status-*: слои с переменными, см. coloredLayers.
// Если контуры пересекаются частично, evenodd-склейка вырезает пересечение.
// Тогда d берётся из SVG-экспорта мастера (координаты кадра, ox/oy = 0).

function slug(name) {
  return name
    .replace(/^Icon\//, "")
    .replace(/--/g, "-")
    .replace(/_/g, "-")
    .replace(/\s+/g, "-")
    .replace(/([a-z])([A-Z])/g, "$1-$2")
    .replace(/([A-Z]+)([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

function collect(node, ox, oy, acc) {
  const x = ox + (node.x || 0);
  const y = oy + (node.y || 0);
  const fills = (node.fills || []).filter((p) => p.visible !== false);
  const strokes = (node.strokes || []).filter((p) => p.visible !== false);
  if ((node.type === "VECTOR" || node.type === "BOOLEAN_OPERATION") && node.vectorPaths) {
    node.vectorPaths.forEach((p) => {
      acc.push({
        x: Math.round(x * 1000) / 1000,
        y: Math.round(y * 1000) / 1000,
        wind: p.windingRule,
        d: p.data,
        fill: fills.length > 0,
        stroke: strokes.length > 0,
        strokeWidth: node.strokeWeight,
        strokeLinecap: node.strokeCap === "ROUND" ? "round" : undefined,
      });
    });
  }
  (node.children || []).forEach((c) =>
    collect(c, node.type === "COMPONENT" ? 0 : x, node.type === "COMPONENT" ? 0 : y, acc),
  );
  return acc;
}

// Цветные мастера: Icon/status-*. Слои: bg_status (rect) и цветной контур.
// Геометрию берём из SVG-экспорта мастера (у BOOLEAN_OPERATION нет vectorPaths),
// цвет — только как имя привязанной переменной (color/bg/status, color/icon/*).
// Если заливка слоя не привязана к переменной — это ошибка выгрузки.
const COLORED = /^Icon\/status-/;

async function variableName(node) {
  const paint = [...(node.fills || []), ...(node.strokes || [])].find(
    (p) => p.visible !== false && p.boundVariables && p.boundVariables.color,
  );
  const alias = paint && paint.boundVariables.color;
  if (!alias) throw new Error(`${node.name}: paint is not bound to a variable`);
  const v = await pixso.variables.getVariableByIdAsync(alias.id);
  return v.name;
}

async function coloredLayers(comp) {
  const svg = await comp.exportAsync({ format: "SVG" });
  const text = typeof svg === "string" ? svg : String.fromCharCode(...svg);
  const frame = comp.children[0];
  const bg = frame.children.find((n) => n.name === "bg_status");
  const outline = frame.children.find((n) => n.name === "outline");
  const glyph = frame.children.find((n) => n !== bg && n !== outline);
  const rect = text.match(/<rect id="bg_status" width="([\d.]+)" height="([\d.]+)" x="([\d.]+)" y="([\d.]+)"/);
  const path = text.match(/<path id="(?!outline)[^"]*" d="([^"]+)"/);
  if (!bg || !glyph || !rect || !path) throw new Error(`${comp.name}: unexpected structure`);
  const n = (s) => Math.round(parseFloat(s) * 1000) / 1000;
  const layers = [
    {
      role: "bg",
      x: n(rect[3]),
      y: n(rect[4]),
      w: n(rect[1]),
      h: n(rect[2]),
      variable: await variableName(bg),
    },
    { role: "glyph", d: path[1], variable: await variableName(glyph) },
  ];
  if (outline) {
    const ring = text.match(/<path id="outline" d="([^"]+)"/);
    if (!ring) throw new Error(`${comp.name}: outline path is missing`);
    layers.push({ role: "outline", d: ring[1], variable: await variableName(outline) });
  }
  return layers;
}

function tokensOf(d) {
  const out = [];
  let i = 0;
  while (i < d.length) {
    const ch = d[i];
    if (ch === " " || ch === "," || ch === "\n" || ch === "\t" || ch === "\r") {
      i++;
      continue;
    }
    if (((ch >= "A" && ch <= "Z") || (ch >= "a" && ch <= "z")) && ch !== "e" && ch !== "E") {
      out.push(ch);
      i++;
      continue;
    }
    let j = i;
    if (d[j] === "-" || d[j] === "+") j++;
    let dot = false;
    let saw = false;
    while (j < d.length) {
      const n = d[j];
      if (n >= "0" && n <= "9") {
        saw = true;
        j++;
        continue;
      }
      if (n === "." && !dot) {
        dot = true;
        j++;
        continue;
      }
      if ((n === "e" || n === "E") && saw) {
        let k = j + 1;
        if (d[k] === "+" || d[k] === "-") k++;
        let exp = false;
        while (k < d.length && d[k] >= "0" && d[k] <= "9") {
          exp = true;
          k++;
        }
        if (exp) {
          j = k;
          continue;
        }
      }
      break;
    }
    if (!saw) throw new Error(`bad path token in ${d.slice(i, i + 16)}`);
    out.push(d.slice(i, j));
    i = j;
  }
  return out;
}

function subpathsOf(d) {
  const tokens = tokensOf(d);
  const polys = [];
  let poly = [];
  let i = 0;
  let cx = 0;
  let cy = 0;
  let sx = 0;
  let sy = 0;
  let cmd = "";
  const num = () => parseFloat(tokens[i++]);
  const lineTo = (x, y) => {
    poly.push({ x, y });
    cx = x;
    cy = y;
  };
  const cubic = (x1, y1, x2, y2, x, y) => {
    for (let s = 1; s <= 6; s++) {
      const t = s / 6;
      const u = 1 - t;
      lineTo(
        u * u * u * cx + 3 * u * u * t * x1 + 3 * u * t * t * x2 + t * t * t * x,
        u * u * u * cy + 3 * u * u * t * y1 + 3 * u * t * t * y2 + t * t * t * y,
      );
    }
  };
  while (i < tokens.length) {
    const tok = tokens[i];
    if (tok.length === 1 && ((tok >= "A" && tok <= "Z") || (tok >= "a" && tok <= "z"))) cmd = tokens[i++];
    const rel = cmd === cmd.toLowerCase();
    const c = cmd.toUpperCase();
    if (c === "Z") {
      if (poly.length) polys.push(poly);
      poly = [];
      cx = sx;
      cy = sy;
      continue;
    }
    if (c === "M") {
      if (poly.length) polys.push(poly);
      poly = [];
      const x = num() + (rel ? cx : 0);
      const y = num() + (rel ? cy : 0);
      poly.push({ x, y });
      cx = sx = x;
      cy = sy = y;
      cmd = rel ? "l" : "L";
      continue;
    }
    if (c === "L") {
      lineTo(num() + (rel ? cx : 0), num() + (rel ? cy : 0));
      continue;
    }
    if (c === "H") {
      lineTo(num() + (rel ? cx : 0), cy);
      continue;
    }
    if (c === "V") {
      lineTo(cx, num() + (rel ? cy : 0));
      continue;
    }
    if (c === "C") {
      const x1 = num() + (rel ? cx : 0);
      const y1 = num() + (rel ? cy : 0);
      const x2 = num() + (rel ? cx : 0);
      const y2 = num() + (rel ? cy : 0);
      const x = num() + (rel ? cx : 0);
      const y = num() + (rel ? cy : 0);
      cubic(x1, y1, x2, y2, x, y);
      continue;
    }
    if (c === "Q") {
      const x1 = num() + (rel ? cx : 0);
      const y1 = num() + (rel ? cy : 0);
      const x = num() + (rel ? cx : 0);
      const y = num() + (rel ? cy : 0);
      for (let s = 1; s <= 6; s++) {
        const t = s / 6;
        const u = 1 - t;
        lineTo(u * u * cx + 2 * u * t * x1 + t * t * x, u * u * cy + 2 * u * t * y1 + t * t * y);
      }
      continue;
    }
    throw new Error(`unsupported path command ${cmd}`);
  }
  if (poly.length) polys.push(poly);
  return polys;
}

function insidePoly(poly, x, y) {
  let n = 0;
  for (let a = 0, b = poly.length - 1; a < poly.length; b = a++) {
    const yi = poly[a].y;
    const yj = poly[b].y;
    if ((yi > y) !== (yj > y)) {
      const xint = ((poly[b].x - poly[a].x) * (y - yi)) / (yj - yi) + poly[a].x;
      if (x < xint) n++;
    }
  }
  return n % 2 === 1;
}

// Дырка лежит внутри другого контура целиком. Частичное пересечение — это
// наложение заливок: evenodd вырежет его, и буква или плюс развалятся.
function partialOverlap(comp) {
  const parts = collect(comp, 0, 0, []);
  const polys = [];
  for (const part of parts) {
    for (const poly of subpathsOf(part.d)) {
      for (const p of poly) {
        p.x += part.x;
        p.y += part.y;
      }
      polys.push(poly);
    }
  }
  if (polys.length < 2) return false;
  const n = 36;
  const sets = polys.map(() => new Set());
  for (let iy = 0; iy < n; iy++) {
    for (let ix = 0; ix < n; ix++) {
      const x = ((ix + 0.5) / n) * comp.width;
      const y = ((iy + 0.5) / n) * comp.height;
      const id = iy * n + ix;
      polys.forEach((poly, k) => {
        if (insidePoly(poly, x, y)) sets[k].add(id);
      });
    }
  }
  for (let a = 0; a < sets.length; a++) {
    for (let b = a + 1; b < sets.length; b++) {
      const small = sets[a].size < sets[b].size ? sets[a] : sets[b];
      const big = small === sets[a] ? sets[b] : sets[a];
      let inter = 0;
      for (const id of small) if (big.has(id)) inter++;
      if (inter >= 2 && inter / Math.max(1, small.size) <= 0.85) return true;
    }
  }
  return false;
}

async function paintedD(comp) {
  const svg = await comp.exportAsync({ format: "SVG" });
  const text = typeof svg === "string" ? svg : String.fromCharCode(...svg);
  const ds = [];
  let from = 0;
  while (from < text.length) {
    const p = text.indexOf("<path", from);
    if (p < 0) break;
    const attr = text.indexOf(' d="', p);
    const q1 = attr + 4;
    const q2 = text.indexOf('"', q1);
    ds.push(text.slice(q1, q2));
    from = q2 + 1;
  }
  if (!ds.length) throw new Error(`${comp.name}: painted path is missing`);
  return ds.join(" ");
}

const iconFrame = await pixso.getNodeByIdAsync("15:4115");
const comps = (iconFrame.children || []).filter((c) => c.type === "COMPONENT");
const layersById = {};
for (const c of comps.filter((c) => COLORED.test(c.name))) {
  layersById[c.id] = await coloredLayers(c);
}

const icons = [];
for (const c of comps) {
  const paths = collect(c, 0, 0, []);
  const xs = [...new Set(paths.map((p) => p.x))];
  const ys = [...new Set(paths.map((p) => p.y))];
  const strokeOnly = paths.some((p) => p.stroke && !p.fill) && paths.every((p) => !p.fill);
  const painted = !layersById[c.id] && !strokeOnly && partialOverlap(c);
  const ox = painted ? 0 : xs.length === 1 ? xs[0] : 0;
  const oy = painted ? 0 : ys.length === 1 ? ys[0] : 0;
  icons.push({
    id: c.id,
    name: c.name,
    slug: slug(c.name),
    w: Math.round(c.width),
    h: Math.round(c.height),
    ox,
    oy,
    paint: strokeOnly ? "stroke" : "fill",
    strokeWidth: strokeOnly ? paths[0].strokeWidth : undefined,
    strokeLinecap: strokeOnly ? paths[0].strokeLinecap : undefined,
    layers: layersById[c.id],
    paths: painted
      ? [{ d: await paintedD(c) }]
      : paths.map((p) => ({
          d: p.d,
          wind: p.wind,
          x: xs.length === 1 ? undefined : p.x,
          y: ys.length === 1 ? undefined : p.y,
        })),
  });
}

return {
  source: "DS_Graphene / 09 Icons / Masters · Icons → Icon",
  frame: "15:4115",
  icons,
};
