import { expect, test, type Locator, type Page } from "@playwright/test";
import { decodePng, type Raster } from "./png";

// Эталон снят с DS_Graphene: color/border/focus → blue/400, один и тот же в Dark и Light.
const FOCUS: RGB = [43, 136, 204];
const SURFACE: Record<Theme, RGB> = {
  dark: [21, 22, 25],
  light: [255, 255, 255],
};
const BOARDS = ["button", "field", "selection", "navigation", "feedback", "data", "overlay", "marker", "controls", "tree", "shell"] as const;
// Снимок ряда: колонки состояний. Data и шелл не входят — кадр шире матрицы и не стабилен для PNG.
const SHOT_BOARDS = ["button", "field", "selection", "navigation", "feedback"] as const;

type Theme = "dark" | "light";
type RGB = [number, number, number];
type Paint = {
  row: string;
  name: string;
  root: string;
  outline: { width: string; offset: string; expectedOffset: string; color: string } | null;
  shadow: { value: string; inset: boolean } | null;
  border: { width: string; color: string } | null;
};

function parseColor(value: string): RGB {
  const match = value.match(/rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (!match) throw new Error(`Не цвет: ${value}`);
  return [Number(match[1]), Number(match[2]), Number(match[3])];
}

function sameColor(value: string, expected: RGB): boolean {
  const [red, green, blue] = parseColor(value);
  return red === expected[0] && green === expected[1] && blue === expected[2];
}

function distance(left: RGB, right: RGB): number {
  return Math.hypot(left[0] - right[0], left[1] - right[1], left[2] - right[2]);
}

function slug(value: string): string {
  return value.replace(/[<>:"/\\|?*]/g, "").replace(/\s+/g, "-").slice(0, 80);
}

async function openBoard(page: Page, theme: Theme, board: string) {
  await page.goto(`/#${board}`);
  await page.locator(".board__head h1").waitFor();
  await page.evaluate((value) => {
    document.documentElement.dataset.theme = value;
  }, theme);
  await page.evaluate(() => document.fonts.ready);
}

async function paints(page: Page): Promise<Paint[]> {
  return page.evaluate((focus) => {
    const focusText = focus.join(", ");

    function expectedOffset(el: Element): string {
      if (el.classList.contains("g-field__box")) {
        const content = getComputedStyle(el, "::before").content;
        if (content !== "none" && content !== "normal") return "0px";
      }
      if (el.classList.contains("g-switcher")) return "0px";
      if (el.classList.contains("g-toggle") && el.getAttribute("data-on") !== "true") return "0px";
      return "1px";
    }

    function isFocus(value: string): boolean {
      return value.includes(focusText);
    }

    function hasTwoPixel(value: string): boolean {
      return /(?:^|[^\d.])2px/.test(value);
    }

    const found: Paint[] = [];
    const roots = document.querySelectorAll("[data-preview='focus'], [data-preview='focused']");
    for (const root of roots) {
      if (!(root instanceof HTMLElement) || !root.closest(".specimen[inert]")) continue;
      const specimen = root.closest(".specimen");
      const row = root.closest(".specimen-row");
      let outline: Paint["outline"] = null;
      let shadow: Paint["shadow"] = null;
      let border: Paint["border"] = null;
      const nodes = [root, ...root.querySelectorAll("*")];
      for (const node of nodes) {
        const styles = [getComputedStyle(node), getComputedStyle(node, "::before")];
        for (const style of styles) {
          if (!outline && style.outlineStyle === "solid" && style.outlineWidth === "2px") {
            outline = {
              width: style.outlineWidth,
              offset: style.outlineOffset,
              expectedOffset: expectedOffset(node),
              color: style.outlineColor,
            };
          }
          if (!shadow && style.boxShadow !== "none" && hasTwoPixel(style.boxShadow) && isFocus(style.boxShadow)) {
            shadow = { value: style.boxShadow, inset: style.boxShadow.includes("inset") };
          }
          const borderWidth = Number.parseFloat(style.borderTopWidth);
          if (!border && borderWidth === 2 && isFocus(style.borderTopColor)) {
            border = { width: style.borderTopWidth, color: style.borderTopColor };
          }
        }
      }
      found.push({
        row: row?.querySelector(".specimen-row__title")?.textContent?.trim() ?? "",
        name: specimen?.querySelector(".specimen__name")?.textContent?.trim() ?? "",
        root: root.className,
        outline,
        shadow,
        border,
      });
    }
    return found;
  }, FOCUS);
}

function columnAt(raster: Raster, x: number): RGB[] {
  const pixels: RGB[] = [];
  for (let y = 0; y < raster.height; y += 1) {
    const index = (y * raster.width + x) * 4;
    pixels.push([raster.data[index], raster.data[index + 1], raster.data[index + 2]]);
  }
  return pixels;
}

// Сверху вниз: полоса focus, затем пиксели фона ряда, затем заливка контрола.
function measureGap(column: RGB[], fill: RGB, surface: RGB) {
  let start = -1;
  let ring = 0;
  let index = 0;
  while (index < column.length) {
    if (distance(column[index], FOCUS) <= 36) {
      const from = index;
      while (index < column.length && distance(column[index], FOCUS) <= 36) index += 1;
      if (index - from > ring) {
        start = from;
        ring = index - from;
      }
    } else {
      index += 1;
    }
  }
  let gap = 0;
  if (start >= 0) {
    let cursor = start + ring;
    while (cursor < column.length && gap < 6) {
      const pixel = column[cursor];
      if (distance(pixel, fill) + 12 < distance(pixel, surface)) break;
      gap += 1;
      cursor += 1;
    }
  }
  return {
    ring,
    gap,
    debug: column.map((pixel) => pixel.join(",")).join(" | "),
  };
}

async function expectPaintedGap(page: Page, locator: Locator, fillFrom: "self" | "before") {
  await locator.evaluate((el) => el.scrollIntoView({ block: "center", inline: "center" }));
  const probe = await locator.evaluate((el, source) => {
    const box = el.getBoundingClientRect();
    const fillStyle = source === "before" ? getComputedStyle(el, "::before") : getComputedStyle(el);
    const row = el.closest(".specimen-row");
    return {
      x: box.x + box.width / 2,
      y: box.y,
      height: box.height,
      fill: fillStyle.backgroundColor,
      surface: row ? getComputedStyle(row).backgroundColor : "",
    };
  }, fillFrom);
  expect(probe.y).toBeGreaterThan(8);
  const top = Math.floor(probe.y);
  const clipY = top - 6;
  const png = await page.screenshot({
    clip: { x: Math.floor(probe.x), y: clipY, width: 1, height: Math.ceil(probe.height) + 10 },
  });
  const measured = measureGap(columnAt(decodePng(png), 0), parseColor(probe.fill), parseColor(probe.surface));
  expect(measured.ring, measured.debug).toBe(2);
  expect(measured.gap, measured.debug).toBe(1);
}

function specimen(page: Page, title: string, name: string): Locator {
  const row = page.locator(".specimen-row").filter({
    has: page.locator(".specimen-row__title", { hasText: new RegExp(`^${title}$`) }),
  });
  return row.locator(".specimen[inert]").filter({
    has: page.locator(".specimen__name", { hasText: new RegExp(`^${name}$`) }),
  });
}

for (const theme of ["dark", "light"] as const) {
  test(`кольцо 2px и замороженные колонки, ${theme}`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await openBoard(page, theme, "button");
    expect(await page.evaluate(() => window.devicePixelRatio)).toBe(1);
    const token = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--color-border-focus"));
    const surface = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue("--color-bg-surface"));
    expect(parseColor(token)).toEqual(FOCUS);
    expect(parseColor(surface)).toEqual(SURFACE[theme]);

    const row = page.locator(".specimen-row").filter({
      has: page.locator(".specimen-row__title", { hasText: /^Primary M$/ }),
    });
    await expect(row).toHaveCSS("background-color", `rgb(${SURFACE[theme].join(", ")})`);
    const frozen = specimen(page, "Primary M", "default");
    expect(await frozen.evaluate((el) => el.hasAttribute("inert"))).toBe(true);
    const resting = frozen.locator(".g-button");
    const hovered = specimen(page, "Primary M", "hover").locator(".g-button");
    const restingColor = await resting.evaluate((el) => getComputedStyle(el).backgroundColor);
    await resting.hover({ force: true });
    expect(await resting.evaluate((el) => getComputedStyle(el).backgroundColor)).toBe(restingColor);
    expect(await resting.getAttribute("data-preview")).toBe("default");
    expect(await hovered.evaluate((el) => getComputedStyle(el).backgroundColor)).not.toBe(restingColor);
    for (const name of ["disabled", "loading"]) {
      const button = specimen(page, "Primary M", name).locator(".g-button");
      expect(await button.evaluate((el) => getComputedStyle(el).outlineStyle)).toBe("none");
    }

    const demo = row.locator(".specimen").filter({
      has: page.locator(".specimen__name", { hasText: /^demo$/ }),
    }).locator(".g-button");
    await demo.evaluate((el) => {
      const target = el as HTMLElement & { focus(options?: { focusVisible?: boolean }): void };
      target.focus({ focusVisible: true });
    });
    const live = await demo.evaluate((el) => {
      const style = getComputedStyle(el);
      return { width: style.outlineWidth, offset: style.outlineOffset, color: style.outlineColor, style: style.outlineStyle };
    });
    expect(live.style).toBe("solid");
    expect(live.width).toBe("2px");
    expect(live.offset).toBe("1px");
    expect(sameColor(live.color, FOCUS)).toBe(true);

    let seen = 0;
    for (const board of BOARDS) {
      await openBoard(page, theme, board);
      const painted = await paints(page);
      seen += painted.length;
      for (const item of painted) {
        const where = `${board} / ${item.row} / ${item.name}`;
        expect(item.outline || item.shadow || item.border, where).toBeTruthy();
        if (item.outline) {
          expect(item.outline.width, where).toBe("2px");
          expect(item.outline.offset, where).toBe(item.outline.expectedOffset);
          expect(sameColor(item.outline.color, FOCUS), where).toBe(true);
        }
        if (item.shadow) expect(item.shadow.value, where).toContain("43, 136, 204");
        if (/\bg-check\b/.test(item.root) || /\bg-radio\b/.test(item.root)) {
          expect(item.shadow, where).toBeTruthy();
          expect(item.shadow?.inset, where).toBe(false);
          expect(item.shadow?.value, where).toMatch(/(?:^|[^\d.])2px/);
        }
      }
      if (board === "button") {
        await expectPaintedGap(page, specimen(page, "Primary M", "focus").locator(".g-button"), "self");
      }
      if (board === "field" && theme === "light") {
        await expectPaintedGap(page, specimen(page, "Input L", "Focus").locator(".g-field__box"), "before");
      }
    }
    expect(seen).toBeGreaterThan(20);
  });

  test(`скриншоты замороженных колонок, ${theme}`, async ({ page }) => {
    test.setTimeout(300_000);
    await page.emulateMedia({ reducedMotion: "reduce" });
    let shots = 0;
    for (const board of SHOT_BOARDS) {
      await openBoard(page, theme, board);
      const rows = page.locator(".specimen-row:has(.specimen[inert])");
      const count = await rows.count();
      for (let index = 0; index < count; index += 1) {
        const line = rows.nth(index);
        await line.scrollIntoViewIfNeeded();
        const box = await line.boundingBox();
        // Кадры шире колонок состояний (шелл, длинные таблицы) в снимок ряда не входят.
        if (!box || box.width > 1800 || box.height > 720) continue;
        const title = slug((await line.locator(".specimen-row__title").innerText()).trim() || "row");
        await expect(line).toHaveScreenshot(`${theme}-${board}-${index}-${title}.png`, { timeout: 8_000 });
        shots += 1;
      }
    }
    expect(shots).toBeGreaterThan(10);
  });
}
