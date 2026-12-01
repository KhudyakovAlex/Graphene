# Tree ASUNO — контракт для кода

Источник: дизайн-система **DS_Graphene**, доска **13 Tree**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Типы: [`tree-code-contract.ts`](./tree-code-contract.ts).
Меню: доска **04**. Оболочка: [`shell-menu-contract.md`](./shell-menu-contract.md).
Слот контента: `tree_panel` в `App_shell`.

---

## 1. Главное

- `Tree_item_Group` = шапка + слот листьев. `Tree_item` — только лист. Не один сет.
- Группа: только Default / Disabled. Раскрытие на `Tree_expander`, не на строке.
- Лист: Hover / Selected / Focus / Active. Select открывает правую панель.
- Два уровня. Внуков нет. `Guide_2` нет. На шапке `Guide_1` шириной **32**: полка **22** кончается на левом крае квадрата. Атом `Tree_guide` — **44**. На листе `Guide_1` остаётся 44, полка **34**.
- Группы связаны той же линией `Tree_guide`. Между группами зазор **0**, иначе вертикаль рвётся. Полка шапки доходит до левого края `Tree_expander`. У открытой группы из центра квадрата вниз идёт `Stem` до линии детей. Зазор **8** до иконки листа остаётся.
- `Menu_nav_item` ≠ `Tree_item`.
- Линии — атом `Tree_guide`. Не рисунок внутри строки и не `Divider`.

---

## 2. Когда какой

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Пункт дока или меню страницы | `Menu_nav_item` · 04 |
| 2 | Секция меню, не устройство | `Menu_group` · 04 |
| 3 | Горизонтальный разрыв секций | `Divider` · 11 |
| 4 | Шкаф и устройства под ним | `Tree_panel` · 13 |

---

## 3. Состав

| Слой | Роль |
|---|---|
| `Tree_panel` `534:21626` | колонка групп. Ширина **360**, высота по содержимому. pad **8**, между группами **0** |
| `Tree_item_Group` `539:24480` | `Open` True\|False × `State` Default\|Disabled × `Last` False\|True. VERTICAL, gap **0** |
| `Tree_item_Group_Header` `539:24280` | те же оси. Подпись `Label#539:24`. `Last=True` — гид `Type=Last` |
| `Items` | слот `Tree_item`. Open=False скрывает слот, шапка остаётся |
| `Tree_item` `539:24281` | лист. `State` Default\|Hover\|Selected\|Focus\|Active. Высота **44**. `Icon/elektro` **16** |
| `Tree_guide` `538:23996` | атом **44×44**. Type `Empty` \| `Through` \| `Branch` \| `Last`. На шапке и у `Guide_0` инстанс шириной **32** |
| `Tree_expander` `539:24110` | **20×20**. Type Minus\|Plus × State Default\|Hover\|Focus\|Active. Plus — `Icon/add`, Minus — `Icon/Minus` |
| `Stem` | только `Open=True`. 1×12 от нижнего центра квадрата до линии детей |
| `Tree_toggle` | ряд из двух `Button_Secondary_S`, gap **16**, высота **24**. Не ось Type. Слева «Раскрыть все» + `Icon/expand`, справа «Свернуть все» + `Icon/Collapse`. Подпись каждой — `Название` своей кнопки. Оба действия доступны, даже если открыта одна ветка из многих |

В коде: `open`, `disabled`, `last` у группы; `state` у листа. `Stem` не ось: рисуется при `open`. Подпись группы — `Label#539:24` на Header. Подпись листа — `Label#539:29`. `Guide_1#539:35` — полка листа. `Guide_0#570:1` — сквозная вертикаль группы, по умолчанию выключена.

| Кто | Как |
|---|---|
| Группа | `Icon/group` **16**. Мастер на доске 09 остаётся 24. Open True = Minus (−), False = Plus (+) |
| Шапка | Подпись `Display/S`, `color/fg/primary`. `Guide_1` шириной **32**, полка **22**, конец на левом крае квадрата. `Last=False` — `Branch`, вертикаль на всю строку. `Last=True` — `Last`, вертикаль только до полки. `Open=True` — `Stem` |
| Лист | Подпись `Body/L`. Экспандер скрыт. Заливка Hover / Selected / Active и focus — на `Body`, не на направляющих. `Icon/elektro` **16**, мастер 09 остаётся 24. `Guide_0` шириной **32** = `Through`, если группа не последняя. `Guide_1` **44**: первый в группе `Branch`, последний `Last` |
| Линия | 1 px, `color/border/muted`. Вертикаль на x **10**. У листа Branch — вертикаль на всю строку + полка **34** до правого края атома, дальше pad **8** внутри `Body` до иконки. Last — вертикаль до середины + полка. Through — только вертикаль. У шапки полка **22** и зазора до квадрата нет |
| Expander | Default: обводка 1 px `color/border/muted`, глиф `color/fg/secondary`. Hover / Active: заливка и глиф `color/fg/primary`, обводка `color/border/subtle`. Focus: обводка 2 px inside `color/border/focus`, глиф primary. Disabled группы красит глиф в `color/fg/disabled` |
| Leaf Hover | `color/bg/surface-hover` |
| Leaf Selected | `color/bg/selected` |
| Leaf Active | `color/bg/surface-pressed` |
| Leaf Focus | обводка 2 px inside на `Body`, `color/border/focus` |
| Group Disabled | текст и иконки `color/fg/disabled`, без заливки. Подпись шапки — `Display/S` |
| Expander Hover / Active | заливка `surface-hover` / `surface-pressed`, глиф `color/fg/primary` |
| Expander Focus | обводка 2 px inside `color/border/focus` |
| Expander Default | обводка 1 px `color/border/muted`, глиф `color/fg/secondary` |

Образец панели: P-2288 открыт (шапка Branch, листья Guide_0 Through, 10707 Branch, ЩКО-2 Last), P-2600 закрыт (шапка Last).

---

## 4. Нельзя

| Нельзя | Почему |
|---|---|
| Один сет на группу и лист | Разные оси состояний |
| Hover / Selected на группе | Участок не объект правой панели |
| Expand по клику на всю строку группы | Клик раскрытия — квадрат |
| Стрелка `Button_arrow_S` | В дереве плюс и минус |
| Третий уровень, `Guide_2` | Два уровня |
| `current` / select на группе | Лист выбирает устройство |
| Склеить с `Menu_nav_item` | Другая доска, другой клик |
| `Divider` вместо `Tree_guide` | Направляющая стыкуется с соседом, разделитель секций — нет |
| Одна кнопка вместо пары | Открытая одна ветка не отменяет второе действие. «Раскрыть все» и «Свернуть все» стоят рядом |
