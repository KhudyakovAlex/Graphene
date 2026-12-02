import pluginVue from "eslint-plugin-vue";
import vueA11y from "eslint-plugin-vuejs-accessibility";
import { defineConfigWithVueTs, vueTsConfigs } from "@vue/eslint-config-typescript";

// Flat-конфиг плагина подменяет parser и сбрасывает TypeScript в <script>.
// Берём тот же набор правил recommended, парсер остаётся от @vue/eslint-config-typescript.
const a11yRules = vueA11y.configs.recommended.rules;

export default defineConfigWithVueTs(
  {
    ignores: [
      "dist/**",
      "examples/dist/**",
      "OLD_VERSION/**",
      ".pixso-temp/**",
      "node_modules/**",
      "coverage/**",
      "test-results/**",
      "playwright-report/**",
      "blob-report/**",
    ],
  },
  pluginVue.configs["flat/recommended"],
  vueTsConfigs.recommended,
  {
    files: ["**/*.vue"],
    plugins: {
      "vuejs-accessibility": vueA11y,
    },
    rules: {
      ...a11yRules,
      // Связь label либо вложенным контролом, либо for. Чекбокс и поле — свои компоненты, не input.
      "vuejs-accessibility/label-has-for": [
        "error",
        {
          controlComponents: ["Checkbox", "Radio", "ToggleItem", "Field"],
          required: { some: ["nesting", "id"] },
        },
      ],
    },
  },
  {
    rules: {
      // Публичные имена кита — смысл семейства: Button, Field, Icon.
      "vue/multi-word-component-names": "off",
      // Вёрстка кита компактная. Эти правила только переломили бы шаблоны.
      "vue/html-indent": "off",
      "vue/max-attributes-per-line": "off",
      "vue/singleline-html-element-content-newline": "off",
      "vue/html-self-closing": "off",
      // Необязательный проп без default — часть контракта (state, label).
      "vue/require-default-prop": "off",
    },
  },
);
