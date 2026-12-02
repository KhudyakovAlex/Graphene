import { inflateSync } from "node:zlib";

export type Raster = { width: number; height: number; data: Uint8Array };

function concat(parts: Uint8Array[]): Uint8Array {
  const size = parts.reduce((sum, part) => sum + part.length, 0);
  const out = new Uint8Array(size);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

function paeth(left: number, up: number, upLeft: number): number {
  const estimate = left + up - upLeft;
  const leftDistance = Math.abs(estimate - left);
  const upDistance = Math.abs(estimate - up);
  const upLeftDistance = Math.abs(estimate - upLeft);
  if (leftDistance <= upDistance && leftDistance <= upLeftDistance) return left;
  if (upDistance <= upLeftDistance) return up;
  return upLeft;
}

// Скриншот Playwright — PNG. Свой разбор, чтобы снять пиксели кольца без новой зависимости.
export function decodePng(png: Uint8Array): Raster {
  if (png.length < 8 || png[0] !== 0x89 || png[1] !== 0x50 || png[2] !== 0x4e || png[3] !== 0x47) {
    throw new Error("Скриншот не PNG");
  }
  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat: Uint8Array[] = [];
  while (offset + 8 <= png.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(png[offset + 4], png[offset + 5], png[offset + 6], png[offset + 7]);
    const data = png.subarray(offset + 8, offset + 8 + length);
    if (type === "IHDR") {
      width = view.getUint32(offset + 8);
      height = view.getUint32(offset + 12);
      bitDepth = png[offset + 16];
      colorType = png[offset + 17];
      if (png[offset + 20] !== 0) throw new Error("PNG со чересстрочной развёрткой");
    } else if (type === "IDAT") {
      idat.push(data);
    } else if (type === "IEND") {
      break;
    }
    offset += 12 + length;
  }
  if (bitDepth !== 8 || (colorType !== 6 && colorType !== 2)) {
    throw new Error(`PNG ${bitDepth}/${colorType} не разобран`);
  }
  const channels = colorType === 6 ? 4 : 3;
  const raw = inflateSync(concat(idat));
  const stride = width * channels;
  const out = new Uint8Array(width * height * 4);
  let src = 0;
  let previous = new Uint8Array(stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[src];
    src += 1;
    const current = new Uint8Array(stride);
    for (let index = 0; index < stride; index += 1) {
      const left = index >= channels ? current[index - channels] : 0;
      const up = previous[index];
      const upLeft = index >= channels ? previous[index - channels] : 0;
      const value = raw[src + index];
      if (filter === 0) current[index] = value;
      else if (filter === 1) current[index] = (value + left) & 255;
      else if (filter === 2) current[index] = (value + up) & 255;
      else if (filter === 3) current[index] = (value + Math.floor((left + up) / 2)) & 255;
      else if (filter === 4) current[index] = (value + paeth(left, up, upLeft)) & 255;
      else throw new Error(`Фильтр PNG ${filter}`);
    }
    src += stride;
    for (let x = 0; x < width; x += 1) {
      const index = x * channels;
      const target = (y * width + x) * 4;
      out[target] = current[index];
      out[target + 1] = current[index + 1];
      out[target + 2] = current[index + 2];
      out[target + 3] = channels === 4 ? current[index + 3] : 255;
    }
    previous = current;
  }
  return { width, height, data: out };
}
