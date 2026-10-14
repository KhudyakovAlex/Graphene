# Таблицы ASUNO — контракт для кода

Источник: дизайн-система **DS_Test**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**.

Один набор слотов ячейки, **три сборки**. Не сводить журнал и справочник к шкафам.
Контент колонку **не растягивает**. Ширину меняет только контейнер таблицы.

Типы: [`table-code-contract.ts`](./table-code-contract.ts) — можно положить в репозиторий как есть.
Selection (Read-only ≠ Disabled, `Toggle_item`): [`selection-code-contract.md`](./selection-code-contract.md).

---

## 1. Главное

- Не один компонент `TableCell` на все экраны.
- Общий ряд слотов, разные обязательные поля у `matrix` / `journal` / `catalog`.
- Шапка и тело используют **один и тот же** рецепт ширины колонки.
- Текст в ячейке: одна строка, `ellipsis`. Длинное значение колонку не растит.
- `Row colum-1…9` из макета в API **не тащить**.
- Заголовок страницы **не входит** в `TableKind`. На всех экранах один `Header_screen`.

---

## 2. Три типа таблиц

| `TableKind` | Экраны | Смысл строки | Шапка | Статус |
|---|---|---|---|---|
| `matrix` | Шкафы управления | Несколько независимых сигналов в одной строке | `filter` | На **ячейке**, `label: true` |
| `journal` | Журнал событий | Один тип на событие | `filter` | На **строке** (`tone`) + одна иконка `label: false` |
| `catalog` | Справочник, пластины, круговая, расписание | Объект + действие | `plain` | Нет `Status`. Состояние = `toggle` или `label` |

`Table_catalog` — **только сетка** (шапка колонок + строки). Форма Settings, кнопка «Создать», заголовок блока — сборка страницы, не этот компонент.

### Что класть в строку

| | matrix | journal | catalog |
|---|---|---|---|
| `row.state` | не нужен | можно | `default` · `hover` · `selected` |
| `row.tone` | всегда `none` | `danger` · `warning` · `info` · `none` | всегда `none` |
| фон | нет | на `tr`, ячейки прозрачные | нет / hover-selected токеном ряда |
| ячейки | `checkbox` + `text` + `status` | `text` + `status` + `hide` | `text` + `toggle` или `label` + `action` |

Колонки **без статуса** в шкафах (так и должно быть): название, **режим управления**, участок.

---

## 3. Типы

```ts
type TableKind = "matrix" | "journal" | "catalog";

type RowState = "default" | "hover" | "selected";
type RowTone = "none" | "danger" | "warning" | "info";

type ColumnWidth =
  | { mode: "fixed"; px: number }
  | { mode: "flex"; grow?: number; minPx: number }
  | { mode: "hug" };

type HeaderMode = "plain" | "filter";

type CellKind =
  | "text"
  | "status"
  | "checkbox"
  | "toggle"
  | "label"
  | "action"
  | "hide";

type StatusType = "success" | "warning" | "danger" | "info" | "neutral";
type ScheduleLabel = "hand" | "astro" | "yes" | "no";
type ActionId = "map" | "edit" | "trash";
```

Поля TEXT в макете: `value` (тело), `title` (шапка). Имена `Name`, `data`, `Content` в код не переносить.

---

## 4. Ширина колонок

Таблица: `width: 100%` контейнера, `table-layout: fixed`.

Ячейка занимает 100% колонки. `text-overflow: ellipsis`, `white-space: nowrap`.
Автоширина «по самой длинной ячейке» **запрещена**.

| `mode` | Когда | Поведение |
|---|---|---|
| `fixed` | checkbox, иконка журнала, hide, тип/активно в расписании | всегда `px`, от экрана не сжимается |
| `flex` | текст, статус с лейблом, toggle | делит **остаток** после fixed и hug; `grow` по умолчанию `1`; **обязателен `minPx`** |
| `hug` | только `action_cell` | по числу видимых иконок: `n×24 + (n−1)×4 + 12×2` |

На узком экране без `minPx` flex-колонка схлопнется в ноль.

### Рецепты

| Таблица | Колонка | width |
|---|---|---|
| matrix | checkbox | `fixed 40` |
| matrix | текст / статус | `flex`, `minPx 120` |
| journal | № | `fixed 120` |
| journal | иконка | `fixed 40` |
| journal | hide | `fixed 24` |
| journal | текст | `flex`, `minPx 160` |
| catalog | текст / toggle | `flex`, `minPx 80` |
| catalog | действия | `hug` — 3 иконки = 104 (`Map`+`Edit`+`Trash`) |
| catalog · schedule | название, дата | `flex`, `minPx 160` |
| catalog · schedule | тип | `fixed 128` |
| catalog · schedule | активно | `fixed 80` |
| catalog · schedule | действия | `hug` — 2 иконки = 76 (`Map=false`) |

---

## 5. Слоты ячейки

| `kind` | Компонент | Где | Запрещено |
|---|---|---|---|
| `text` | Cell | все типы | красить фон типом; цветной текст кроме `danger` |
| `status` | Cell_Status | matrix `label=true`; journal `label=false` | каталог; колонка «Режим управления» |
| `checkbox` | Cell_Checkbox | только matrix | журнал, справочник. `state` — см. selection-contract |
| `toggle` | Cell_Toggle + Toggle_item | catalog, колонка «Состояние» | класть в `action_cell`; путать со Status. Не `Toggle_switch` один |
| `label` | Label_S/Hand · Astro · Yes · No | только расписание: тип и активно | заменять текстом Cell или Status |
| `action` | action_cell | catalog, schedule | Toggle внутри как слот действия; в расписании `Map=false` |
| `hide` | узкий Cell 24 + header `Type=Hide` | journal | рисовать как обычный текст |

Высота ячейки и шапки: **40 px**.
Паддинг текста: **12 px** по горизонтали.
Checkbox и status без лейбла: **8 px**.

`action_cell` в макете: BOOLEAN `Toggle` (по умолчанию false), `Map`, `Edit`, `Trash` (true). Ширина hug по видимым иконкам. В расписании `Map=false`. Toggle в действиях не включать — состояние справочника это колонка `toggle`.

---

## 6. Status

Цвет типа несёт **иконка**. Текст всегда `fg/primary`, кроме аварии.

| Type | Иконка | Текст | Когда |
|---|---|---|---|
| `success` | да | `fg/primary` | норма, «Включен» |
| `warning` | да | `fg/primary` | не норма, не авария |
| `danger` | да | `fg/danger` | авария, нет связи, дверь открыта |
| `info` | да | `fg/primary` | справка, не тревога |
| `neutral` | нет | `fg/primary` | выключен, нет данных без аварии |

Иконка — якорь **слева**, не центр колонки.
`neutral` без слота иконки **не центрировать** — иначе столбец плывёт от строки к строке.

---

## 7. Журнал: тон строки

Тон принадлежит `tr`, не `td`. В макете это инстанс `Row_journal` (не локальный FRAME). Ячейки прозрачные, чтобы просвечивала заливка.

Заливка ряда — токены `color/bg/{danger|warning|info}-row`, не сырой RGB и не `*-subtle` (subtle занят полями и лейблами, в Light warning/info — плотные плашки).

| Tone | Токен | RGB | Dark | Light |
|---|---|---|---|---|
| `danger` | `color/bg/danger-row` | `#dc4545` | 12% | 18% |
| `warning` | `color/bg/warning-row` | `#d4a017` | 12% | 18% |
| `info` | `color/bg/info-row` | `#2b88cc` | 12% | 18% |

Не дублировать тон жёлтым / зелёным / синим на тексте.
`tone: danger` (Row Error) — текст ячеек `color/fg/danger`. Warning / Info остаются `fg/primary`.

Одна иконка на строку: `Cell_Status` с `label: false`.

---

## 8. Шапка

- Высота **40**, как тело.
- `header: "filter"` — только `matrix` и `journal` (сортировка + фильтр значений + `Icon/view--off` скрытие колонки).
- BOOLEAN `button_icon_view`: в Type=Default — `Icon/view--off` (спрятать колонку). В Type=Hide — `Icon/view` (вернуть колонку). Тело Hide без контента.
- Справочник и расписание — `header: "plain"`, без иконок фильтра.
- Скрытая колонка журнала: шапка `filter` + `Type=Hide`, тело `kind: "hide"`, ширина 24.
- Это шапка **колонок**, не заголовок страницы. Страница — §14.
- Панель фильтра колонки — один компонент `Column_settings`, не локальная сборка кадров.

### Column_settings

Панель колонки на `color/bg/surface`. Не часть `TableKind`. Не фиксированные 248.

| | Правило |
|---|---|
| Триггер | hover на стрелку вниз (`Button_arrow_S`) в `Cell_Header_Filter` |
| Ширина | **равна ширине колонки**. Мин. 216. Поля внутри `STRETCH` |
| Позиция | сразу под ячейкой шапки, `left` колонки |
| Scrim | `color/bg/overlay` на **весь экран**, кроме этой ячейки шапки (она поверх, State=`Hover`) |
| Закрытие | уход курсора / клик по scrim / Escape |

| Слот | BOOLEAN | Что |
|---|---|---|
| `Sort_asc` / `Sort_desc` | `Sort` | `Menu_list_item_S` |
| `Filter` | `Filter` | заголовок, два `Text_input_leftlabel_S`, `Values`, `Actions` |
| `Hide` | `Hide` | `Menu_list_item_S` + `Icon/view--off` |

В коде: якорь = `th` колонки. Не центр экрана и не ширина 248.

---

## 9. CSS

Токены: `--color-border-subtle`, `--color-fg-primary`, `--color-fg-danger`.

```css
table {
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
}

tr {
  height: 40px;
}

th,
td {
  padding: 0 12px;
  border: 1px solid var(--color-border-subtle);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font: 400 13px/20px "IBM Plex Sans", sans-serif;
  color: var(--color-fg-primary);
}

td {
  background: transparent;
}

th[data-width="fixed"],
td[data-width="fixed"] {
  width: var(--col-px);
}

th[data-width="flex"],
td[data-width="flex"] {
  width: auto;
  min-width: var(--col-min);
}

td[data-kind="checkbox"],
td[data-kind="status"][data-label="false"] {
  padding: 0 8px;
}

tr[data-tone="danger"] {
  background: rgb(220 69 69 / var(--tone-alpha));
}

tr[data-tone="danger"] td {
  color: var(--color-fg-danger);
}

tr[data-tone="warning"] {
  background: rgb(212 160 23 / var(--tone-alpha));
}

tr[data-tone="info"] {
  background: rgb(43 136 204 / var(--tone-alpha));
}

:root[data-theme="dark"] {
  --tone-alpha: 0.12;
}

:root[data-theme="light"] {
  --tone-alpha: 0.18;
}

/* предпочтительно: background: var(--color-bg-danger-row) и т.д. */

td[data-status="danger"] {
  color: var(--color-fg-danger);
}

/* Fade_bottom — не DOM-прямоугольник. Цвет = Plate, не сырой #171717. */
.table-scroll {
  overflow: auto;
  position: relative;
}

.table-scroll[data-fade="true"]::after {
  content: "";
  position: sticky;
  bottom: 0;
  display: block;
  height: 48px;
  pointer-events: none;
  background: linear-gradient(
    to top,
    var(--color-bg-surface) 20%,
    transparent 86%
  );
}
```

Альтернатива без привязки к цвету темы: `mask-image` на контейнере строк. Фейд тогда совпадёт с Light и Dark сам.

---

## 10. Fade_bottom

В макете это слой `Rectangle 266` внизу таблицы: **48 px**, градиент в прозрачность, чтобы обрезанные строки не обрывались кромкой.

Это **поведение скролл-порта**, не атом и не Vue-компонент.

| | Правило |
|---|---|
| Код | CSS на `.table-scroll` (`::after` или `mask-image`). Не `<div class="rectangle-266">` |
| Цвет | `color/bg/surface` — тот же, что Plate. Не сырой `#171717`, не `canvas` |
| Высота | **48 px** |
| Когда | `scrollHeight > clientHeight` и скролл не у нижнего края |
| Когда нет | контент влезает целиком; `Empty=true`; долистали до конца |
| Макет | слой `Fade_bottom` внутри родителя таблицы, BOOLEAN `overflow`. Не публиковать как компонент кита |

`pointer-events: none` — фейд не перехватывает клики по строке и скроллбар.

---

## 11. Нельзя

| Нельзя | Почему |
|---|---|
| Один скин «как шкафы» | Ломает смысл журнала и каталога |
| Склеить шапку с фильтром и без | Фильтр — функция экрана, не плотность сетки |
| Склеить Cell и Cell_Status | Текст и сигнал соседствуют в шкафах |
| Склеить Toggle и Status | Команда объекта ≠ телеметрия шкафа |
| Склеить Label и Status | Тип / Да–Нет — ярлык, не авария |
| `tone` на ряд шкафов | В одной строке разные Type сразу |
| Toggle в `action_cell` | Состояние — отдельная колонка |
| `Cell_Filter` / Type на ячейке | Тон журнала живёт на строке |
| Автоширина по контенту | Ломает сетку 40 / ellipsis |
| Цвет warning/info на тексте журнала | Тон уже на строке; красный только у `tone: danger` |
| Status в «Режим управления» | Это не сигнал, обычный `text` |
| `map` в действиях расписания | Только edit + trash |
| `Rectangle 266` как компонент | Это CSS скролла, не атом. В макете — `Fade_bottom` |
| Фейд сырым `#171717` | Не совпадёт с Light и с текущим `surface` |
| `Scroll` как Vue-компонент | Это CSS скроллбара, не атом в разметке |
| Бегунок 17 px | Слишком толстый для этого кита |
| Только 4 px без hover 8 | Мышью не взять |
| `Title_bar` внутри TableKind | Заголовок страницы общий, не таблицы |
| Settings / «Создать» в `Table_catalog` | Это страница расписания, не TableKind |
| «Настройки колонки» сборкой кадров | Один `Column_settings` |
| Confirm без scrim на сцене | Модалка затемняет весь экран, `color/bg/overlay` |
| `Column_settings` фикс. 248 и по центру | Ширина и `left` = колонка; триггер — стрелка вниз |
| Затемнять шапку открытой колонки | Эта `th` поверх scrim, State=Hover |
| Scrim внутри Confirm / Dialog | Затемнение — сцена, не панель |

---

## 12. Data_grid — родитель сетки

Не четвёртый `TableKind`. Это хром вокруг уже существующих атомов.

| Слот в макете | BOOLEAN / TEXT | Код |
|---|---|---|
| `Data_grid_toolbar` | Title, Filter, View, Search | `g-data-grid__toolbar` |
| `Header` | ряд `Cell_Header_Filter` или `Cell_Header` | шапка, §8 |
| `Row_section` | Title | `row.kind = "section"` |
| `Body` | строки Cell / Cell_Status / Toggle / action | `TableModel.rows` |
| `Row_total` | Label, Value_* | `row.kind = "total"` |
| `Data_grid_empty` | Title, Supporting | `g-data-grid__empty` |
| `Fade_bottom` | overflow | CSS скролл-порта, §10. Не слот в `rows` |

`Empty=true` → `Body=false`. Kind матрицы / журнала / каталога не класть на родителя.
`Empty=true` → фейд выключен. Scroll не рисуется, если скролла нет.

`Data_grid_toolbar` Title — заголовок **виджета**, не страницы. Страница всегда `Header_screen` (§14).

---

## 13. Scroll

В макете сет `Scroll` (`State=Default` · `Active`), бегунок **4×80**. В таблицах инстанс **4×74** справа, абсолютом — не колонка.

Это **спека системного скроллбара**, не Vue-компонент и не слой, который верстают поверх `tbody`.

| | Правило |
|---|---|
| Код | `overflow: auto` + `::-webkit-scrollbar` / `scrollbar-width` / `scrollbar-color`. Не `<Scroll>` |
| Default | ширина **4 px**, заливка `color/bg/surface-hover` |
| Active / Hover | цвет `color/fg/tertiary`. В web бегунок **8 px** — иначе мышью не взять |
| Track | прозрачный, без стрелок, радиус **0** |
| Высота бегунка | пропорциональна `visible / content`. 74 и 80 в макете — пример, не константа |
| Ось | вертикаль у таблиц и списков. Горизонталь — те же 4 / 8, если колонки не влезли |
| Когда нет | контент влезает; `Empty=true` |
| Fade | фейд не перехватывает скроллбар (`pointer-events: none`, §10) |

### Хватает ли 4 px для web

**Как картинка — да.** 4 px — overlay в покое, как тонкий системный бар. Chrome не должен быть 17 px Windows classic.

**Как зона клика — нет.** 4 px нельзя стабильно схватить мышью. В коде: визуально 4 в покое, **8 px на hover/active** (два шага сетки 4). Колесо и трекпад скроллят контейнер, не бегунок.

Не раздувать мастер Default до 8 или 12 — в ките остаётся 4. Восьмёрка — только web hover.

```css
.table-scroll {
  overflow: auto;
  scrollbar-width: thin;
  scrollbar-color: var(--color-bg-surface-hover) transparent;
}

.table-scroll::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.table-scroll::-webkit-scrollbar-track {
  background: transparent;
}

.table-scroll::-webkit-scrollbar-thumb {
  background: var(--color-bg-surface-hover);
}

.table-scroll::-webkit-scrollbar-thumb:hover,
.table-scroll::-webkit-scrollbar-thumb:active {
  background: var(--color-fg-tertiary);
}

.table-scroll::-webkit-scrollbar-button {
  display: none;
}
```

```ts
type DataGridChrome = {
  title: string;
  toolbar?: boolean;
  section?: { title: string } | null;
  total?: { label: string; values: string[] } | null;
  empty?: { title: string; supporting: string } | null;
  /** CSS скролл-порта. Не DOM-слой. false если empty или контент влезает. */
  fade?: boolean;
};
```

---

## 14. Заголовок страницы

На всех экранах один компонент: `Header_screen`. Правила одинаковы, в таблицу его не класть.

| | Правило |
|---|---|
| Компонент | `Header_screen` · Type `single` \| `more` |
| Высота | **36** |
| Где | слот App_shell `Screen_header`, над Slot. Не внутри `Table_matrix` / `journal` / `catalog` |
| Что не путать | шапка колонок `Cell_Header` (§8); Title в `Data_grid_toolbar` — имя виджета |
| Slot | в каждом Slot — заголовок `Display/M`, текст **тот же**, что в `Label_Header` |

`Title_bar` из родителей таблиц убран. Имя экрана живёт в `Header_screen` (`Label_Header` / `Main_Label_Header`) и **дублируется** в Slot.

### Slot title

| | Правило |
|---|---|
| Стиль | `Display/M` (IBM Plex Sans Medium 20) |
| Цвет | `color/fg/primary` |
| Отступы заголовка | **16** сверху, **24** снизу |
| Slot | контент **16** от всех краёв (`padding: 16`) |
| Текст | Type=single → `Main_Label_Header`; Type=more → `Label_Header` Primary |
| Свойство | TEXT `Title` на App_shell (`Title#516:4` / `#516:5` / `#516:6`) |

---

## 15. Scrim

При `Dialog` / `Confirm` / `Confirm_Danger` / `Form` **весь экран** затемняется. Панель по центру, 452, `color/bg/surface`.

| | Правило |
|---|---|
| Токен | `color/bg/overlay` → `--color-bg-overlay` (чёрный **80%**, Dark и Light) |
| Куда | слой `Scrim` на **сцене**, `position: fixed; inset: 0`. Не внутри компонента панели |
| Когда | модальное окно открыто |
| Когда нет | `Popover` (меню, тултип) — без затемнения |
| `Column_settings` | scrim **есть**, но ячейка шапки колонки **не** затемняется — она поверх scrim |
| Клик по scrim | закрывает default Confirm / Dialog. Confirm Danger — только кнопки, не scrim |

```css
.overlay-scrim {
  position: fixed;
  inset: 0;
  background: var(--color-bg-overlay);
}

.overlay-panel {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
}
```

`Confirm_Danger` не тащит scrim в себя — как `Title_bar` не тащит таблица.

---

## 16. Оболочка и меню

Рядом с этим файлом: [`shell-menu-contract.md`](./shell-menu-contract.md) и [`shell-menu-contract.ts`](./shell-menu-contract.ts).

Экран = `App_shell` + `Content` (в том числе три `TableKind`). Вход = `Login_form`, без Dock. Канон CSS — `--color-*`, не `g-*`. Док = `Menu_main`. Default 202; минимум = дата + время; на 1280 сразу минимум. Внутри stretch. `Dock_rail` нет. См. shell-menu-contract §4.1.

Контролы выбора: [`selection-code-contract.md`](./selection-code-contract.md).
Feedback (toast / Banner / Event): [`feedback-code-contract.md`](./feedback-code-contract.md).

---

## 17. Когда какая поверхность

Спрашивают по порядку. Первое «да» побеждает.

| # | Вопрос | Да → | Нет → дальше |
|---|---|---|---|
| 1 | Hover значения на графике (кВт, фаза, серия) | `Graph_Tooltips` | |
| 2 | Пары ключ–значение одного объекта | `Property_list` / `Property_row` | |
| 3 | Список объектов без сравнения колонок | `Data_list` / `Data_list_item` | |
| 4 | Несколько сигналов в одной строке шкафа | `TableKind matrix` + `Data_grid` | |
| 5 | Лента событий, тип на строке | `TableKind journal` + `row.tone` | |
| 6 | Объект + тумблер / действие | `TableKind catalog` | |
| 7 | Дерево, два уровня | `Tree` · 13 | не таблица |

`Cell` ≠ `Property_row` ≠ `Data_list_item` ≠ `Menu_list_item`.
`Data_grid` — хром вокруг уже выбранного `TableKind`, не четвёртый тип.
`Cell_Filter` с экранов снят. `Column_settings` — панель колонки, не поверхность данных.

---

## 18. Graph_Tooltips

Hover точки графика. Не `Notification`, не `Banner`, не `Event`.

| | Правило |
|---|---|
| Когда | наведение на серию / точку. Значение + имя серии + фаза |
| Когда нет | ответ на команду — toast · 05; состояние страницы — Banner · 05; карточка лога с датой — Event · 08 |
| Оси | нет. Не Density, не Tone, не State |
| Слоты | TEXT `value` · `series` · `phase` (`value#560:1`, `series#560:2`, `phase#560:3`) |
| Якорь | точка серии, не ячейка таблицы |
| Доска | 06 Data, спека на доске + мастер в Masters · Data atoms |

---

## 19. Data_list_item

Список объектов без колонок сравнения. Не `Cell`, не `Menu_nav_item`.

| | Правило |
|---|---|
| State | `Default` · `Hover` · `Selected` · `Focus` · `Disabled` |
| Selected | заливка `color/bg/selected`. Объект открыт / текущий. Не путать с Active кнопки |
| Focus | кольцо в макете. В web можно `:focus-visible` поверх State |
| Нет | Read-only. Нет права — `Disabled` |
| Ширина | 420. Content flex + Status_slot fixed 120 |
