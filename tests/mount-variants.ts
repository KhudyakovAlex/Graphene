import { mount, type VueWrapper } from "@vue/test-utils";
import { it } from "vitest";
import type { Component, ComponentPublicInstance } from "vue";

export type VariantMount<Props extends object = Record<string, unknown>> = {
  name: string;
  props?: Props;
  attrs?: Record<string, unknown>;
  slots?: Record<string, string>;
  attachTo?: Element | string;
};

/**
 * Матрица одного компонента: каждый вариант — отдельный тест.
 * Вызывать синхронно внутри `describe`.
 */
export function mountVariants<Props extends object>(
  component: Component,
  matrix: readonly VariantMount<Props>[],
  assert: (
    wrapper: VueWrapper<ComponentPublicInstance>,
    variant: VariantMount<Props>,
  ) => void | Promise<void>,
): void {
  for (const variant of matrix) {
    it(variant.name, async () => {
      const wrapper = mount(component, {
        props: variant.props,
        attrs: variant.attrs,
        slots: variant.slots,
        attachTo: variant.attachTo,
      });
      try {
        await assert(wrapper, variant);
      } finally {
        wrapper.unmount();
      }
    });
  }
}
