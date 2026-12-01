# Оболочка и меню ASUNO — контракт для кода

Источник: дизайн-система **DS_Graphene**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Имена в коде = имена компонентов кита. Канон токенов: `--color-*` / `--space-*` / `--size-*`.
Префикс `g-*` в проде — **мост**, не источник правды: `--g-bg-base: var(--color-bg-canvas)`.

Типы: [`shell-menu-contract.ts`](./shell-menu-contract.ts).
Таблицы: [`table-code-contract.md`](./table-code-contract.md) — три `TableKind`, не четвёртый.
Selection: [`selection-code-contract.md`](./selection-code-contract.md).
Feedback (toast / Banner / Confirm): [`feedback-code-contract.md`](./feedback-code-contract.md).

---

## 1. Главное

- Экран приложения = `App_shell` + `Content`. Не сырой кадр 1920×1080.
- Вход = `Login_form`. **Не** `App_shell`: нет Dock.
- Заголовок страницы = `Header_screen`. Не `Title_bar` внутри таблицы или меню.
- Док — всегда `Menu_main`. Default 202. Минимум = дата + время + pad. На 1280 сразу минимум. `Dock_rail` нет.
- Пункт навигации ≠ строка дерева. `Menu_nav_item` не склеивать с `Tree_item`. Доска меню — **04 Navigation**. Дерево — **13 Tree**. Оболочка — **14 App_shell**. Вход — **15 Login**.
- `Menu_group` держит **3** слота. Четвёртый пункт — второй инстанс группы, `heading: false`.
- Read-only на пункте меню **не заводим**. Нет права зайти — `Disabled`. Клик открывает окно и не держит пункт выбранным: State=`Pressed`, пока зажат.
- `Light-on` только на карте. В меню, дереве и таблице — нет.
- User flow и IA продукта — страница **UX** в DS_Graphene. Prod — собранные сцены. Archive — канон смыслов.

---

## 2. App_shell

Макет — доска **14 App_shell**, не 04 Navigation.

Три ширины, одна логика. BOOLEAN и TEXT на каждом варианте свои ключи — в API одно имя.

| Ширина | Компонент | Title | Content | Dock по умолчанию |
|---|---|---|---|---|
| 1920 | `App_shell/1920` | `Title#516:4` | `Content#514:1` | `Menu_main` 202, `Dock#513:20` = true |
| 1440 | `App_shell/1440` | `Title#516:5` | `Content#514:2` | `Menu_main` 202, `Dock#513:24` = true |
| 1280 | `App_shell/1280` | `Title#516:6` | `Content#514:3` | тот же `Menu_main`, ширина = минимум (часы) |

BOOLEAN: `Header` · `Dock` · `Screen_header` · `Slot`. Все default true, кроме Dock на 1280.

```ts
type ShellWidth = 1920 | 1440 | 1280;
type AppShell = {
  width: ShellWidth;
  title: string;
  headerScreen: "single" | "more";
  content: ShellContentKind;
};
```

### Слои

| Слой | Высота / ширина | Токен |
|---|---|---|
| Окно | 1080 × width | `color/bg/canvas` |
| `Header` | 36, на всю ширину | окно приложения, не страница |
| Body | 1044, HORIZONTAL, pad **8**, gap **8** | |
| Док | **1028** высотой | default 202, min = часы + pad |
| `Plate` | FILL | `color/bg/surface` |

Plate = `width − 8 − dock − 8 − 8`. Не фиксировать 1694 / 1214 / 1200.

`8 + dock + 8 + plate + 8 = width`.

### Content

`INSTANCE_SWAP`. Допустимые родители:

| `content` | Компонент кита | Экраны |
|---|---|---|
| `table_matrix` | `Table_matrix` | шкафы |
| `table_journal` | `Table_journal` | журнал |
| `table_catalog` | `Table_catalog` | расписание, справочник |
| `data_grid` | `Data_grid` | хром вокруг таблицы, не 4-й kind |
| `map_view` | экран **Domain**, не атом кита. Пин — `Marker` · 08 | карта. GIS-снимок не в слоте |
| `shuno_panel` | экран **Domain**, не атом кита | карточка шкафа. Лампы ≠ `Status` |
| `tree_panel` | `Tree_panel` | дерево устройств |

Default в макете — `Data_grid` (`513:12441`). В коде ставить явный `content`.

Не класть в Content: `Login_form`, `Column_settings`, `Confirm_*`, `Menu_main`.

### Выделение текста

Одно правило на корень оболочки, не на компонент. Не в [`selection-code-contract.md`](./selection-code-contract.md): там `Selected` контролов, не подсветка мышью.

Выделение нередактируемого текста (`::selection` вне `input` / `textarea`) — фон `color/bg/brand-hover`, глиф `color/fg/on-brand`. Не сырой бренд прошлой версии и не `color/bg/info-row`: тот токен — тон строки. Кольцо фокуса остаётся `color/border/focus`.

```css
::selection {
  background: var(--color-bg-brand-hover);
  color: var(--color-fg-on-brand);
}
```

---

## 3. Header_screen

Сет `Header_screen`, Type `single` \| `more`. Default в ките `single` — **не менять**.

| | Правило |
|---|---|
| Высота | **36** |
| Где | слот `Screen_header`, над Slot |
| Текст | тот же, что `App_shell.title` |
| Slot | дубль `Display/M`, `color/fg/primary`, 16 сверху / 24 снизу |
| Slot inset | **16** со всех краёв |

Type=`more` — действия справа (как шкафы). Type=`single` — только имя (карта, дерево).

---

## 4. Menu_main

Сборка, не один атом. Default: колонка **186**, рамка **202**. Минимум: колонка = hug даты и времени, рамка = колонка + pad 8+8. Не 56 и не отдельная рейка.

Порядок сверху вниз:

1. `Menu_user` — `Name#520:1`
2. `Menu_clock` — `Time_main#520:2`, `seconds#523:1`, `Date#520:3`, `Zone#520:4`
3. `Divider` Horizontal — [`divider-code-contract.md`](./divider-code-contract.md)
4. `Menu_panels` — растёт, клип / скролл
5. `Divider` Horizontal
6. `Menu_layouts` — `Title#520:5`, `Current#520:6`, `Extra#520:7`
7. `Menu_version` — **внизу экрана дока**, `Product#530:1`, `Build#530:2`, под ними знак AWADA (`Logo`, группа, не слот)

Pad: 4 / 8 / 8 / 8. Gap **8**.

Высота дока в коде **всегда 1028**. Скролл — CSS, не атом `Scroll`.

---

## 4.1 Поджимание меню

Один `Menu_main` на 1920 / 1440 / 1280. Узкая рейка (`Dock_rail`) **не существует**.

Обязательные функции (порядок тот же): user · clock · все пункты в `Menu_panels` · layouts · version · выход.

### Ширина

| | Ширина дока |
|---|---|
| Default (1920 / 1440) | **202** (колонка 186 + pad 8+8) |
| Минимум | hug даты и времени в `Menu_clock` + pad. Сейчас ≈ **134** (колонка 118) |
| 1280 | сразу минимум — иначе Plate не влезает |
| Пользователь | может сузить док до минимума, шире минимума — свободно |

`Menu_clock` задаёт **пол**. Остальные блоки `stretch` / `fill` в текущую ширину: подписи `grow` + truncate, не 34×34 из‑за ширины экрана.

`Menu_toggle` не сворачивает док в рейку 56. Он переключает **вид пунктов** внутри `Menu_panels`: List → `Menu_nav_item` Expanded, Grid → `Menu_nav_item` Collapsed.

### Высота (любая ширина)

Док 1028. Сжимать только середину, сверху и снизу фикс.

1. `Menu_panels` — `flex: 1`, `min-height: 0`, скролл списка групп. Head не скроллится.
2. Если высота всё ещё тесная — `Menu_group` Density=`Collapsed`.
3. Если ещё тесная — `Heading#529:1` = false.
4. Не удалять группу, пункт, user, clock, layouts, version.

Скролл только у порта групп. Не атом `Scroll`.

---

## 5. Menu_panels и Menu_group

`Menu_panels.Title#536:3` относится ко **всей** средней части. На одной горизонтали с `Menu_toggle`, не с заголовком каждой группы.

`Menu_panels`:

| Слот | Ключ | Default |
|---|---|---|
| Density | VARIANT `Expanded` \| `Collapsed` | `Expanded` — не менять |
| Title | `Title#536:3` | «Панели» |

`Menu_toggle` View `List` \| `Grid`. Default `List`. Живёт в Head рядом с Title.

| `Menu_toggle` | `Menu_panels.Density` | `Menu_nav_item` |
|---|---|---|
| `List` | `Expanded` | Density=`Expanded`, ширина колонки |
| `Grid` | `Collapsed` | Density=`Collapsed`, **34×34**, подпись скрыта |

Это вид списка, не ширина дока. `Menu_group` при этом остаётся `Expanded` (заголовки групп на месте). Сжимать группу в её Density=`Collapsed` — только по правилу высоты §4.1.

`Menu_group`:

| Слот | Ключ | Default |
|---|---|---|
| Density | VARIANT `Expanded` \| `Collapsed` | `Expanded` — не менять |
| Title | `Title#516:25` | «Панели» |
| Heading | `Heading#529:1` | true |

Items: **3** слота. Скрытый 4-й слот всё равно ест высоту — не добавлять.

Две группы с одним смыслом «Панели» и `heading: false` — нормально (Карта/Дерево/Шкафы и Участки/Линии/Светильники).

Collapsed группы: Items HORIZONTAL, те же 3 пункта иконками.

---

## 6. Menu_nav_item

Density × State. Default: Density=`Expanded`, State=`Default` — **не менять**.

| Density | Размер | Текст |
|---|---|---|
| `Expanded` | ширина колонки × 28 | `Label#516:7` |
| `Collapsed` | **34×34** | слот Label есть, на экране скрыт |

State в файле: `Default` · `Hover` · `Focus` · `Pressed` · `Disabled`. Клик открывает окно, пункт не остаётся текущим: `Pressed` виден, пока зажат.

Focus — кольцо **2 px** снаружи, зазор **1 px**, `color/border/focus`. Заливку не меняет: под рамкой `color/bg/surface-muted`, внутренней обводки нет. Может стоять с default / hover / pressed. На disabled рамки нет.

| | Токен |
|---|---|
| Обводка Default/Hover/Pressed | `color/border/muted` **0.5** |
| Focus | `color/border/focus` **2 px**, `_bg` `color/bg/surface-muted`, без внутренней обводки |
| Disabled | без обводки, `color/fg/disabled`, opacity компонента **1** |
| Hover заливка | `color/bg/surface-hover` |
| Pressed заливка | `color/bg/surface-pressed`. Не `selected` и не `surface-hover` |
| Иконка | `Icon#516:16`, default `Icon/map` |

`Dock_rail` не использовать. 1280 = тот же `Menu_main`. Compact **56** в старом тексте доски — ошибка.

---

## 6.1 Вкладки, список, ссылка

Живут на **04 Navigation**. Не пункт дока.

| Компонент | Оси | Прод |
|---|---|---|
| `Horizontal_tabs` | `Selected` × `State` (Default · Hover · Focus · Disabled) | вкладки страницы. Selected — черта `color/fg/primary`, не бренд |
| `Menu_list_item_L` 280×32 | `State` Default · Hover · Focus · Disabled · Active. BOOLEAN `button_icon_L` | пункт **меню/поповера**, не `Menu_nav_item` |
| `Menu_list_item_M` 155×24 | тот же `State`. BOOLEAN `button_icon_L` | то же |
| `Menu_list_item_S` 155×24 | тот же `State`. Плюс `Icon_left`, `icon_right` и их видимость | `Column_settings`, плотные меню |
| `Select_menu_L` 280×148 | сборка из `Menu_list_item_L` | список. Ширина — поле `Select`, 280. Обводка 1 px `color/border/subtle` снаружи коробки |
| `Select_menu_M` 280×116 | сборка из `Menu_list_item_M` | то же. Ширина — поле `Select`, 280. Обводка снаружи |
| `Select_menu_S` 179×116 | сборка из `Menu_list_item_S` | то же. Ширина — поле `Select_S`, 179. Обводка снаружи |
| `Link_L` · `Link_M` · `Link_S` | Default · Hover · Pressed · Focus · Disabled | ссылка в контенте. Не `Button_Text` |
| `Header_screen` | Type `single` \| `more` | §3. 1694, не `size/control` |
| `Menu_toggle` | View `List` \| `Grid` | вид пунктов в `Menu_panels`, не ширина дока |

`Switcher_items` на 04 — тот же атом, что на **03 Selection**. Секции, не radio и не пункт дока.

Нельзя: первый ряд «Link» из `Button_Text` — это атом кнопки с **01 Button**.

---

## 7. Дерево

Полный контракт: [`tree-code-contract.md`](./tree-code-contract.md).
Макет — доска **13 Tree**, не 04.

`Tree_item_Group` = шапка + слот листьев. `Tree_item` — только лист. Два уровня.
Expand на `Tree_expander`. Select на листе. Не `Menu_nav_item`. Не стрелка.

---

## 8. DatePicker и Login_form

`DatePicker` = `Text_input` + `Calendar` (один месяц). Без часов. Новый атом дня не заводить. `Open#534:2` — панель календаря. Полный контракт: [`datepicker-code-contract.md`](./datepicker-code-contract.md).
`Calendar Card` (пять месяцев, диапазон расписания) — та же доска **12**, не этот компонент. Атом дня: `Day_Building_Blocks` на 12.
Domain: [`domain-code-contract.md`](./domain-code-contract.md).

`Login_form`: заголовок «Вход», логин, пароль, `Button_Primary_M` «Войти».
Без Dock, без `Tooltip_InstallApp`, без `App_shell`. Макет — доска **15 Login**, не 07 Overlay.
Сцена на `color/bg/canvas`, форма по центру, заливка формы `color/bg/surface`.

---

## 9. Карта и ШУНО

`Map_view` — поверхность **Domain** + `Marker` (info / danger / warning) со страницы **08**. Снимок GIS остаётся в продукте, не Vue-атом. Контракт пина: [`marker-code-contract.md`](./marker-code-contract.md).

`SHUNO_panel` — экран **Domain**, не компонент пакета. Лампы (дверь On = warning, пожар = danger, связь = success) + `Label_S` Hand/Astro (режим, **не** Status) + `Status` + `Property_list`.
Контактор — схемный узел на Domain, не кнопка и не весь слот.

---

## 10. Оверлеи

Полный контракт: [`overlay-code-contract.md`](./overlay-code-contract.md).
См. также таблицы §15. Кратко:

| Что | Scrim `color/bg/overlay` |
|---|---|
| Dialog / Confirm / Form | да, на сцене, не внутри панели |
| Confirm_Danger | да; закрытие только кнопками |
| Column_settings | нет |
| Popover / Tooltip / DatePicker-панель | нет |

---

## 11. CSS

```css
:root {
  --color-bg-canvas: /* theme */;
  --color-bg-surface: /* theme */;
  --color-border-muted: /* theme */;
  --color-bg-overlay: rgb(0 0 0 / 0.8);
}

/* мост, не канон */
--g-bg-base: var(--color-bg-canvas);
```

Док:

```css
.dock {
  width: 202px; /* 1280 и resize: max(min, user) */
  min-width: max-content; /* hug Menu_clock + pad */
  height: 1028px;
  display: flex;
  flex-direction: column;
  padding: 4px 8px 8px;
  gap: 8px;
}
.dock > * { width: 100%; min-width: 0; }
.dock-clock { width: max-content; }
.dock-panels { flex: 1; min-height: 0; overflow: hidden; }
.dock-groups { overflow: auto; min-height: 0; }
.dock-version { flex: 0 0 auto; }
```

---

## 12. Запреты

- Не один компонент `Table` на все экраны.
- Не merge `Header∪Filter`, `Cell∪Status`, `Toggle∪Status`, `Menu_nav_item∪Tree_item`, `Arrow∪IconButton`, `Link∪Button_Text`.
- Не `Dock_rail` и не compact **56**. Минимум дока = `Menu_clock` + pad.
- Не Read-only на `Menu_nav_item`. Не третий уровень в доке (Carbon left panel тоже не больше двух).
- Не менять VARIANT `defaultValue` у живых сетов.
- Не гнаться за продом `#f5aa3d` и плотностью 28/36 — DS ведёт.
- Не Alert «на всякий случай». Не Pagination без экрана.
- Не тащить `Scroll` как Vue-атом. Не рисовать `Fade_bottom` / градиент внизу таблицы.
