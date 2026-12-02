# Graphene 1.0 (`@graphene/core`)

Offline-first дизайн-система и библиотека компонентов Vue 3 + TypeScript, синхронизированная с файлом Pixso `DS_Graphene`.

- Источник визуальных решений, semantic tokens и иконок — файл Pixso `DS_Graphene`.
- Все шрифты (`IBM Plex Sans`, OFL) и SVG-иконки поставляются в пакете без внешних CDN/runtime-ресурсов.
- `vue` (`^3.5.0`) остаётся `peerDependency` и не попадает в бандл библиотеки.

## Установка

### Из GitHub

```bash
npm install github:KhudyakovAlex/Graphene
```

При установке из GitHub npm автоматически выполнит скрипт `prepare` (`npm run build`) и соберёт `dist/`.

### Локальный tarball (offline)

```bash
npm pack
# далее в целевом проекте:
npm install ./graphene-core-1.0.0.tgz
```

## Подключение в Vue 3 проекте

1. Импортируйте стили один раз на старте приложения и укажите тему на `<html>`:

```ts
// main.ts
import { createApp } from "vue";
import "@graphene/core/styles.css";
import App from "./App.vue";

document.documentElement.dataset.theme = "dark"; // "dark" | "light"
createApp(App).mount("#app");
```

2. Импортируйте компоненты и типы только из публичного barrel `@graphene/core`:

```vue
<script setup lang="ts">
import { Button, Field, DataTable, OverlayPanel, type TableColumn, type TableRow } from "@graphene/core";
</script>

<template>
  <Button family="primary" size="m">Сохранить</Button>
</template>
```

Отдельные SVG-иконки доступны по экспорту `@graphene/core/icons/<name>.svg`.

## Токены и текстовые стили

- Цвета темы: `var(--color-*)` (`:root[data-theme="dark"]` и `:root[data-theme="light"]`).
- Шкала отступов, размеров и радиусов: `var(--space-*)`, `var(--size-*)`, `var(--radius-*)`.
- Текстовые стили Pixso: классы `.g-text-display-{l,m,s}`, `.g-text-body-{l,m,s}`, `.g-text-button-{l,m,s}`, `.g-text-label-{l,m,s}`, `.g-text-time-{l,s}`.

## Скрипты репозитория

- `npm run build` — сборка библиотеки (`dist/index.js`, `dist/index.d.ts`, `dist/styles.css`, `dist/fonts/`, `dist/assets/icons/`).
- `npm run typecheck` — проверка типов Vue + TypeScript (`vue-tsc --noEmit`).
- `npm run lint` — ESLint (`vue`, TypeScript, `vuejs-accessibility`).
- `npm run test` — Vitest в watch. `npm run test:run` — один прогон (jsdom, `@vue/test-utils`, `vitest-axe`). `npm run test:coverage` — тот же прогон с порогом покрытия логики (`src/**/*.ts`, `<script>` в `src/**/*.vue`).
- `npm run check` — `typecheck`, `check:tokens`, `check:icons`, `lint`, `test:coverage`. Тот же набор запускает CI перед сборкой библиотеки и витрины.
- `npm run check:tokens` — сверка `src/tokens/` и `var(--*)` с выгрузкой `code.WEB` из Pixso (`.pixso-temp/variables.json`).
- `npm run check:icons` — сверка каталога `src/assets/icons/` с `src/components/icons.ts` и экспортом `./icons/*`.
- `npm run build:icons` — генерация SVG и `src/components/icons.ts` из `.pixso-temp/icons.json`.
- `npm run dev` — запуск локальной offline-витрины (`examples/`).
- `npm run examples:build` — сборка витрины в `examples/dist/` (независимо от `dist/` библиотеки).

## Документация и контракты

- Правила для агентов Cursor: `docs/ai/usage-guide.md`.
- Порядок стыковки с продуктом: `docs/stitch-prod.md`.
- Контракты семейств компонентов: `docs/*-code-contract.md` и `docs/*-code-contract.ts`.
