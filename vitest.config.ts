import vue from "@vitejs/plugin-vue";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: "jsdom",
    include: ["tests/**/*.spec.ts"],
    setupFiles: ["./tests/setup.ts"],
    passWithNoTests: true,
    coverage: {
      provider: "v8",
      // Логика: модули и <script> компонентов. Стили и токены — CSS, их здесь нет.
      include: ["src/**/*.ts", "src/**/*.vue"],
      exclude: ["src/**/*.d.ts"],
      reporter: [["text", { skipFull: true }], "text-summary"],
      thresholds: {
        lines: 70,
        functions: 70,
        branches: 70,
        statements: 70,
      },
    },
  },
});
