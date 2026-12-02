# Graphene 1.0 — правила использования для агентов Cursor

Этот файл предназначен для проектов, в которые установлен пакет `@graphene/core` версии `1.0.0`.

## Обязательные правила

1. **Только публичные входы пакета.**
   - Компоненты и типы импортируются из `@graphene/core`.
   - Стили импортируются из `@graphene/core/styles.css`.
   - Иконки импортируются через `<Icon name="..." />` или `@graphene/core/icons/<name>.svg`.
   - Никогда не импортируйте внутренние пути `src/` или `OLD_VERSION/`.

2. **Только токены и текстовые стили Graphene.**
   - Используйте CSS-переменные `--color-*`, `--space-*`, `--size-*`, `--radius-*`.
   - Не зашивайте сырые hex/rgb цвета в компонентах экранов и не возвращайте старые значения (`#f5aa3d`, плотность 28/36).
   - Для типографики применяйте классы `.g-text-*` (`g-text-display-m`, `g-text-body-m`, `g-text-label-m` и т.д.) вместо ручного набора `font-size` / `font-weight` / `font-family`.
   - Тема переключается атрибутом `data-theme="dark"` или `data-theme="light"` на `document.documentElement` (по умолчанию на `:root` активна тёмная тема; локальное переопределение поддерживается через `data-theme` на контейнере).
   - Слой component tokens (`button-primary-bg`, `field-height` и подобные) не заводится в коде: в Pixso его нет. Он появится только вместе с переменными файла. Число без переменной остаётся в стиле с пометкой, откуда оно снято.

3. **Выбор компонента строго по смыслу.**
   - Действия: `Button` (`primary | secondary | text | danger | danger-ghost | icon | arrow | windows`), переходы по URL — `LinkText` (не `Button` text).
   - Ввод: `Field` (`text | text-leftlabel | textarea | select`) и `SelectMenu`; `readOnly` ≠ `disabled`.
   - Выбор и команды: `Checkbox`, `Radio`, `ToggleItem` (команда), `SwitcherItems` (секции/вид), `StatusMark` (телеметрия, не команда), `LabelS` (`hand | astro | yes | no`).
   - Навигация и док: `HorizontalTab`, `MenuListItem`, `MenuNavItem`, `MenuMain`, `MenuPanels`, `MenuGroup`, `MenuToggle`, `MenuUser`, `MenuClock`, `MenuLayouts`, `MenuVersion`.
   - Обратная связь: `Notification` (короткий ответ на действие), `Banner` (одно состояние страницы), `EventCard` (карточка лога с датой и временем, доска 05).
   - Данные: `GraphTooltip`, `PropertyList`, `PropertyRow`, `DataList`, `DataListItem`, `ColumnSettings`, затем одна `DataTable` с `kind: "matrix" | "journal" | "catalog"`. `DataGrid` — хром вокруг таблицы, не четвёртый тип.
   - Оверлеи: `OverlayPanel` (`dialog | confirm | confirm-danger | form`, панель 452 px + scrim), `Popover` (без scrim; событие `close` по Esc и клику вне, после снятия фокус возвращается на якорь), `CtxOption`, `AiOptionMenu`. `confirm-danger` закрывается только кнопками.
   - Карта: `Marker` (`warning | danger | info` × положение карточки). Кадр мастера 355×136: пин 28 внутри кадра, карточка 272, строка 36 и `Button` windows M. Как собирать кадр — `docs/marker-code-contract.md`. Экран карты, карточка шкафа и лампы — доска Domain, не пакет.
   - Управление: `Slider`, `Divider`, `DatePicker`, `CalendarCard`, `Month`, `DayCell`, `TreePanel`, `AppShell`, `HeaderScreen`, `LabelHeader`, `LoginForm`.

4. **Состояние и витрина.**
   - `state` — данные: `disabled`, `loading`, `read-only`, `error`, `selected`, `active` (текущий пункт). Указатель (`hover`, `focus`, `pressed`) берётся из CSS.
   - `preview` замораживает колонку витрины и не задаётся на экране. Покой — `preview="default"` (у дня `enabled`). У поля связка `state="error"` и `preview="focus"`, а не одно слово `error-focus`.

5. **Не выдумывать компоненты и токены.**
   - Если нужного паттерна нет в `@graphene/core` и контрактах `docs/*-code-contract.md`, уточните у владельца, а не создавайте параллельный UI-кит.
   - Не добавляйте внешние CDN-шрифты или сторонние наборы иконок: пакет рассчитан на offline-работу.
