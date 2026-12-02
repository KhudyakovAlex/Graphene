import { readFileSync } from "node:fs";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { mount, type VueWrapper } from "@vue/test-utils";
import Marker from "../src/components/Marker.vue";

const types = ["warning", "danger", "info"] as const;
const positions = ["top-left", "top-right", "bottom-left", "bottom-right"] as const;

type MarkerType = (typeof types)[number];
type MarkerPosition = (typeof positions)[number];

/** info рисуется color/marker/sunrise, отдельного токена info нет. */
const accentVar: Record<MarkerType, "--color-marker-warning" | "--color-marker-danger" | "--color-marker-sunrise"> = {
  warning: "--color-marker-warning",
  danger: "--color-marker-danger",
  info: "--color-marker-sunrise",
};

const masterEvents = ["Нет связи с ДКУ", "Открыта дверь шкафа"];

const opened: VueWrapper[] = [];

afterEach(() => {
  while (opened.length) opened.pop()?.unmount();
});

function track<T extends VueWrapper>(wrapper: T): T {
  opened.push(wrapper);
  return wrapper;
}

function readProjectCss(relative: string): string {
  const testsDir = (import.meta as unknown as { dirname: string }).dirname;
  return readFileSync(`${testsDir}/../${relative}`, "utf8").replace(/^\uFEFF/, "");
}

beforeAll(() => {
  const style = document.createElement("style");
  style.setAttribute("data-marker-spec", "");
  style.textContent = [
    readProjectCss("src/tokens/scale.css"),
    readProjectCss("src/tokens/theme.css"),
    readProjectCss("src/styles/components/marker.css"),
  ].join("\n");
  document.head.appendChild(style);
});

afterAll(() => {
  document.querySelector("[data-marker-spec]")?.remove();
});

function px(value: string): number {
  const n = Number.parseFloat(value);
  if (!Number.isFinite(n)) throw new Error(`не число: ${value}`);
  return n;
}

function cssVar(name: string): string {
  const value = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!value) throw new Error(`нет ${name}`);
  return value;
}

function paints(actual: string, expected: string) {
  expect(actual.replace(/,/g, "")).toBe(expected.replace(/,/g, ""));
}

function at(label: string, run: () => void) {
  try {
    run();
  } catch (error) {
    if (error instanceof Error && !error.message.startsWith(label)) {
      error.message = `${label}: ${error.message}`;
    }
    throw error;
  }
}

function must(root: ParentNode, selector: string): Element {
  const node = root.querySelector(selector);
  if (!node) throw new Error(`нет ${selector}`);
  return node;
}

function markerOf(wrapper: VueWrapper): HTMLElement {
  const root = wrapper.element;
  if (!(root instanceof HTMLElement) || !root.classList.contains("g-marker")) {
    throw new Error("нет маркера");
  }
  return root;
}

type CardBox = {
  cardStart: number;
  cardEnd: number;
  strokeStart: number;
  strokeEnd: number;
  visualStart: number;
  visualEnd: number;
  marginTop: number;
  marginBottom: number;
  strokeTop: number;
  strokeBottom: number;
};

function cardBox(card: Element): CardBox {
  const style = getComputedStyle(card);
  const stroke = getComputedStyle(card, "::before");
  const width = px(style.width);
  const cardStart = px(style.marginLeft);
  const strokeWidth = px(stroke.width);
  let strokeStart: number;
  let strokeEnd: number;
  if (stroke.left !== "auto") {
    strokeStart = cardStart + px(stroke.left);
    strokeEnd = strokeStart + strokeWidth;
  } else {
    // right: -2px — правый край обводки на 2 px снаружи карточки, в сторону пина.
    strokeEnd = cardStart + width - px(stroke.right);
    strokeStart = strokeEnd - strokeWidth;
  }
  return {
    cardStart,
    cardEnd: cardStart + width,
    strokeStart,
    strokeEnd,
    visualStart: Math.min(cardStart, strokeStart),
    visualEnd: Math.max(cardStart + width, strokeEnd),
    marginTop: px(style.marginTop),
    marginBottom: px(style.marginBottom),
    strokeTop: px(stroke.top),
    strokeBottom: px(stroke.bottom),
  };
}

function mountMarker(props: {
  type: MarkerType;
  position?: MarkerPosition;
  title?: string;
  events?: string[];
}) {
  return track(mount(Marker, { props, attachTo: document.body }));
}

function expectCardInside(root: HTMLElement) {
  const frame = getComputedStyle(root);
  const frameWidth = px(frame.width);
  const box = cardBox(must(root, ".g-marker__card"));
  const position = root.getAttribute("data-position") ?? "";
  const pin = getComputedStyle(must(root, ".g-marker__pin"));
  const pinWidth = px(pin.width);
  const pinHeight = px(pin.height);
  const pinStart = position.endsWith("right") ? px(pin.left) : frameWidth - pinWidth;
  const shoulder = position.startsWith("bottom") ? px(frame.paddingTop) : px(frame.paddingBottom);
  const opposite = position.startsWith("bottom") ? px(frame.paddingBottom) : px(frame.paddingTop);

  expect(frameWidth).toBe(355);
  expect(px(frame.getPropertyValue("--g-marker-reach"))).toBe(83);
  expect(px(frame.getPropertyValue("--g-marker-card"))).toBe(272);
  expect(frame.height).toBe("auto");
  expect(frame.maxHeight).toBe("none");
  expect(frame.overflowX).toBe("visible");
  expect(frame.overflowY).toBe("visible");
  expect(getComputedStyle(must(root, ".g-marker__card")).height).toBe("auto");
  expect(getComputedStyle(must(root, ".g-marker__stem")).position).toBe("absolute");
  expect(pin.position).toBe("absolute");

  expect(box.cardStart).toBeGreaterThanOrEqual(0);
  expect(box.cardEnd).toBeLessThanOrEqual(frameWidth);
  expect(box.visualStart).toBeGreaterThanOrEqual(0);
  expect(box.visualEnd).toBeLessThanOrEqual(frameWidth);
  expect(box.marginTop).toBe(0);
  expect(box.marginBottom).toBe(0);
  expect(box.strokeTop).toBe(0);
  expect(box.strokeBottom).toBe(0);
  expect(box.strokeEnd - box.strokeStart).toBe(2);

  expect(pinWidth).toBe(28);
  expect(pinHeight).toBe(28);
  expect(pinStart).toBeGreaterThanOrEqual(0);
  expect(pinStart + pinWidth).toBeLessThanOrEqual(frameWidth);
  expect(shoulder).toBe(32);
  expect(opposite).toBe(0);
  expect(shoulder - pinHeight).toBe(4);

  if (position.endsWith("right")) {
    expect(box.cardStart).toBe(83);
    expect(box.cardEnd).toBe(frameWidth);
    expect(box.visualStart).toBe(81);
    expect(box.visualEnd).toBe(frameWidth);
    expect(box.strokeEnd).toBe(box.cardStart);
    expect(box.visualStart).toBeGreaterThanOrEqual(pinStart + pinWidth);
    expect(box.cardStart - (pinStart + pinWidth)).toBe(55);
  } else {
    expect(box.cardStart).toBe(0);
    expect(box.cardEnd).toBe(272);
    expect(box.visualStart).toBe(0);
    expect(box.visualEnd).toBe(274);
    expect(box.strokeStart).toBe(box.cardEnd);
    expect(box.visualEnd).toBeLessThanOrEqual(pinStart);
    expect(pinStart - box.cardEnd).toBe(55);
  }
}

describe("Marker", () => {
  it("положение карточки × тип", () => {
    expect(getComputedStyle(document.documentElement).getPropertyValue("--color-marker-info").trim()).toBe("");

    for (const type of types) {
      for (const position of positions) {
        at(`${type} × ${position}`, () => {
          const wrapper = mountMarker({
            type,
            position,
            title: "ШУНО-01",
            events: masterEvents,
          });
          const root = markerOf(wrapper);
          const accent = cssVar(accentVar[type]);
          const frame = getComputedStyle(root);
          const pin = getComputedStyle(must(root, ".g-marker__pin"));
          const stem = getComputedStyle(must(root, ".g-marker__stem"));
          const head = must(root, ".g-marker__head");
          const headStyle = getComputedStyle(head);
          const card = must(root, ".g-marker__card");

          expect(root.getAttribute("data-type")).toBe(type);
          expect(root.getAttribute("data-position")).toBe(position);
          expect(frame.getPropertyValue("--g-marker-accent").trim()).toBe(accent);
          paints(getComputedStyle(must(root, ".g-marker__dot")).backgroundColor, accent);
          paints(getComputedStyle(must(root, ".g-marker__ring")).borderTopColor, accent);
          paints(stem.color, accent);

          expect(head.classList.contains("g-text-display-s")).toBe(true);
          expect(head.textContent).toBe("ШУНО-01");
          paints(headStyle.backgroundColor, accent);
          paints(headStyle.color, cssVar("--color-marker-on"));
          expect(px(headStyle.height)).toBe(28);
          expect(px(headStyle.maxHeight)).toBe(28);

          const rows = [...root.querySelectorAll(".g-marker__row")];
          expect(rows).toHaveLength(2);
          rows.forEach((row, index) => {
            const style = getComputedStyle(row);
            const text = must(row, ".g-text-body-m");
            const close = must(row, ".g-marker__close");
            expect(text.textContent).toBe(masterEvents[index]);
            expect(text.classList.contains("g-text-body-m")).toBe(true);
            paints(style.color, accent);
            paints(style.backgroundColor, cssVar("--color-bg-surface"));
            expect(px(style.height)).toBe(36);
            expect(style.overflowX).toBe("visible");
            expect(style.overflowY).toBe("visible");
            expect(close.getAttribute("data-family")).toBe("windows");
            expect(close.getAttribute("data-size")).toBe("m");
            expect(getComputedStyle(close).right).toBe("0px");
          });

          const parts = [head, ...rows];
          const cardHeight = parts.reduce((sum, node) => sum + px(getComputedStyle(node).height), 0)
            + (parts.length - 1) * px(getComputedStyle(card).rowGap);
          const shoulder = position.startsWith("bottom") ? px(frame.paddingTop) : px(frame.paddingBottom);
          expect(cardHeight).toBe(104);
          expect(cardHeight + shoulder).toBe(136);

          if (position.endsWith("right")) {
            expect(pin.left).toBe("0px");
            expect(pin.right).toBe("auto");
            expect(stem.left).toBe("0px");
          } else {
            expect(pin.right).toBe("0px");
            expect(pin.left).toBe("auto");
            expect(stem.left).toBe("100%");
          }
          if (position.startsWith("bottom")) {
            expect(pin.top).toBe("0px");
            expect(pin.bottom).toBe("auto");
            expect(frame.paddingTop).toBe("32px");
            expect(frame.paddingBottom).toBe("0px");
            expect(stem.top).toBe("0px");
            expect(stem.bottom).toBe("auto");
          } else {
            expect(pin.bottom).toBe("0px");
            expect(pin.top).toBe("auto");
            expect(frame.paddingBottom).toBe("32px");
            expect(frame.paddingTop).toBe("0px");
            expect(stem.top).toBe("auto");
            expect(px(stem.bottom)).toBe(-px(stem.height));
          }

          const mirror: Record<MarkerPosition, string> = {
            "bottom-right": "none",
            "bottom-left": "scaleX(-1)",
            "top-right": "scaleY(-1)",
            "top-left": "scale(-1)",
          };
          expect(stem.transform).toBe(mirror[position]);
          expect(px(stem.width)).toBe(83);
          expect(px(stem.height)).toBe(34);

          expectCardInside(root);
        });
      }
    }

    at("position по умолчанию", () => {
      const wrapper = mountMarker({ type: "info", title: "ШУНО-01", events: masterEvents });
      expect(wrapper.props("position")).toBe("bottom-right");
      expect(wrapper.attributes("data-position")).toBe("bottom-right");
      expect(getComputedStyle(wrapper.element).getPropertyValue("--g-marker-accent").trim())
        .toBe(cssVar("--color-marker-sunrise"));
      expectCardInside(markerOf(wrapper));
    });
  });

  it("карточка не выходит за кадр", () => {
    for (const position of positions) {
      for (const type of types) {
        for (const count of [0, 5]) {
          at(`${type} × ${position}, строк ${count}`, () => {
            const events = Array.from({ length: count }, (_, index) => `Событие ${index + 1}`);
            const wrapper = mountMarker({
              type,
              position,
              title: count === 0 ? undefined : "ШУНО-01",
              events,
            });
            const root = markerOf(wrapper);
            const card = must(root, ".g-marker__card");
            const frame = getComputedStyle(root);
            const shoulder = position.startsWith("bottom") ? px(frame.paddingTop) : px(frame.paddingBottom);

            if (count === 0) expect(root.querySelector(".g-marker__head")).toBeNull();
            else expect(must(root, ".g-marker__head").textContent).toBe("ШУНО-01");
            expect(root.querySelectorAll(".g-marker__row")).toHaveLength(count);
            expect(getComputedStyle(card).flexDirection).toBe("column");
            expect(getComputedStyle(card).height).toBe("auto");
            expect(getComputedStyle(card).maxHeight).toBe("none");
            expect(shoulder).toBe(32);
            expect(px(frame.width)).toBe(355);

            for (const row of root.querySelectorAll(".g-marker__row")) {
              expect(px(getComputedStyle(row).height)).toBe(36);
              expect(getComputedStyle(must(row, ".g-marker__close")).right).toBe("0px");
            }

            expectCardInside(root);
          });
        }
      }
    }
  });
});
