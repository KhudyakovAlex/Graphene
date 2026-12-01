# Icons — контракт для кода

Источник: дизайн-система **DS_Graphene**, доска **09 Icons**, кадр `Masters · Icons → Icon` (`15:4115`).
Глиф берётся только из мастера. Заливка в коде — `currentColor`, не белый из файла.

---

## 1. Главное

- Каталог собирается из 136 COMPONENT-мастеров. Не вырезать контур с доски компонента.
- Публичное имя: `Icon/{name}` → kebab-case (`Icon/ListDashes` → `list-dashes`, `Icon/view--off` → `view-off`).
- Кадр мастера задаёт `viewBox`. У большинства `24×24`. Исключения из файла: `check` 12, `spinner` и `status-*` 16, `flash-off-filled` 32.
- Все контуры мастера входят в глиф. Pixso отдаёт evenodd-дырки отдельными `vectorPaths`; в SVG это один `<path fill-rule="evenodd">`. Отдельный path на каждый контур заливает дырку пятном. Если контуры пересекаются частично, а не как дырка внутри фигуры, такая склейка вырезает пересечение (`file-pdf`, `history`, `plus-circle`, `visual-inspection`). Тогда глиф берётся из SVG-экспорта мастера, уже в координатах кадра, без смещения.
- Спиннер в файле — дуга со `stroke` 2 и `round` cap, не заливка. В `Icon` крутится и меняет длину дуги (короткий / длинный цикл).
- Исключение из `currentColor` — цветные `Icon/status-{success,warning,danger,info}`. Мастер = слой `bg_status` (прямоугольник под контуром, закрывает вырез) + цветной контур, обе заливки привязаны к переменным: `bg_status` → `color/bg/status` (у warning — `color/bg/status-warning`), контур → `color/icon/{success,warning,danger,info}`. У `status-warning` сверху лежит слой `outline`: кольцо треугольника, цвет `color/border/warning`. В `icons.ts` это `layers` (`rect` + `path`, у warning ещё `path` обводки, `fill` = имя `--color-*`), в SVG-файле — `style="fill: var(--color-*, <светлая тема>)"`. Геометрия берётся из SVG-экспорта мастера (`exportAsync({ format: "SVG" })`): у `BOOLEAN_OPERATION` danger нет `vectorPaths`. Отдельные overlay-элементы «вырезов» в компонентах не нужны.
- Алиасы: `grid` → `grid-icons` (`Icon/Grid_icons`); `roll-up` → `minus` (подпись `roll_up` на 09 Icons и имя в 0.3.0).

---

## 2. Сверка с 0.3.0

Сравнивали с `OLD_VERSION/src/assets/icons/*.svg`. Папку `others/` (дамп Carbon) не берём и не копируем.

| | 1.0 из 09 Icons | 0.3.0 curated |
|---|---|---|
| Иконок | 136 | 123 |
| Общих имён | 122 | 122 |
| Только в 1.0 | `collapse`, `expand`, `flash`, `flash-filled`, `flash-off-filled`, `forecast-lightning`, `grid-icons`, `minus`, `presentation`, `spinner`, `status-danger`, `status-info`, `status-success`, `status-warning` | |
| Только в 0.3.0 | | `roll-up` — подпись `roll_up` у мастера `Icon/Minus`, в 1.0 алиас `minus` |

Старые SVG держали координаты холста Figma и `translate(-x -y)`. Новые — локальный кадр мастера и `currentColor`.

---

## 3. Как обновить

1. Открыть `DS_Graphene` / `09 Icons`.
2. `eval_script` → `scripts/pixso-dump-icons.js` → `.pixso-temp/icons.json`.
3. `npm run build:icons` переписывает `src/assets/icons/*.svg` и `src/components/icons.ts`.
4. `npm run check:icons` — имена SVG совпадают с каталогом, есть публичный вход `./icons/*`.

Потребитель: `<Icon name="search" />` или `@graphene/core/icons/search.svg`.
