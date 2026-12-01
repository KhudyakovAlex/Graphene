# Navigation — контракт кода

Источник: `DS_Graphene`, страница `04 Navigation`.

## Смысл

| Сет | Клик | Данные |
|---|---|---|
| `Link_L` · `Link_M` · `Link_S` | переход по адресу | нет selected и нет иконки. В мастере BOOLEAN `Icon` выключен на всех 15 экземплярах доски 04; в коде слота нет. |
| `Horizontal_tabs` | выбрать вкладку | `Selected` |
| `Menu_list_item_L` · `_M` · `_S` | сделать текущим | `Active` = текущий пункт, не pressed |
| `Menu_nav_item` | открыть окно раздела | нет selected. State: Default · Hover · Focus · Pressed · Disabled. Pressed — пока зажат, `color/bg/surface-pressed`. Focus — кольцо 2 px, не заливка. Swap по умолчанию `Icon/map`. «Дерево устройств» — `Icon/connection_points` |
| `Menu_group` | нет | категория; `Density` — колонка подписей или ряд иконок. Ширина колонки 186 |
| `Menu_toggle` | List / Grid | вид пунктов → `Density` у `Menu_panels`. Не ширина дока |
| `Menu_user` | выход | `Name#520:1`. Label «Пользователь» — хром, не слот. Выход — `Button_icon_L` сразу после имени |
| `Menu_clock` | нет | `Time_main` · `seconds` · `Date` · `Zone`. Hug, не ширина дока |
| `Menu_layouts` | выбрать раскладку / добавить | `Title#520:5` · `Current#520:6` · `Extra#520:7`. Третья кнопка — плюс, не слот текста |
| `Menu_version` | нет | `Product#530:1` · `Build#530:2`. Под ними знак AWADA — группа `Logo`, не слот и не компонент |
| `Menu_panels` · `Menu_main` | сборка атомов | не дерево |

`Density` Expanded / Collapsed — подпись или только иконка. Это не expand строки дерева (`Menu_nav_item` ≠ `Tree_item`).

## Текст

- Link — `Body/L` во всех трёх сетах.
- Tab — `Button/L`.
- List L / M / S — `Body/L` / `Body/M` / `Body/S`.
- Nav item — `Button/S`.
- Заголовок группы и панелей — `Body/M`, `color/fg/tertiary`.
- `Menu_user` Label — `Body/M` `color/fg/tertiary`. Name — `Body/L` `color/fg/primary`.
- `Menu_clock` Time — `Display/L` `color/fg/primary`. seconds — `Display/S` `color/fg/secondary`. Date — `label/M` `color/fg/secondary`. Zone — `Body/S` `color/fg/tertiary`.
- `Menu_layouts` Title — `Body/M` `color/fg/tertiary`. Current / Extra / плюс — `Button_Secondary_M`.
- `Menu_version` Product / Build — `Body/M` `color/fg/tertiary`, по центру. Знак — `color/fg/secondary`.

## Радиус

Снято с мастеров `04 Navigation`. `radius/control` — 2px.

| Сет | `radius/none` | `radius/control` |
|---|---|---|
| `Link_L` · `Link_M` · `Link_S` | Default · Hover · Pressed · Disabled | Focus |
| `Horizontal_tabs` | Default · Hover · Disabled | Focus |
| `Menu_list_item_L` · `_M` · `_S` | Default | Hover · Focus · Disabled · Active |
| `Menu_nav_item` | — | все State, обе Density |
| `Select_menu_L` · `_M` · `_S` | пункт Default | рамка меню; пункты Hover · Active · Disabled. Обводка рамки 1 px `color/border/subtle` снаружи коробки. Ширина коробки — поле Select той же буквы: L 280, M 179, S 120 |
| `Menu_toggle` | — | обе кнопки `Button_icon_M` |

## Числа без шкалы

Сняты с файла, в `space-*` / `size-*` нет точного имени:

- Link высота 22, pad 2.
- Tab высота 40 (фикс мастера, переменной нет), черта снизу 2.
- Nav item глиф 18, ширина expanded 186, stroke 0.5 `color/border/muted`.
- Toggle высота 28, кнопка 24, глиф 12.
- `Menu_list_item_S` default без заливки. Hover — `color/bg/surface-hover`.
- Disabled nav expanded — подпись `color/fg/tertiary`, иконка `color/fg/primary`.
- `Menu_user` — `Button_icon_L` с `Icon/SignOut` (`sign-out`), ряд gap 4, имя HUG.
- `Menu_clock` — pad-bottom 4, gap 4 между временем и датой/зоной, gap 8 между датой и зоной. seconds 25×32. Hug 118×83.
- `Menu_layouts` — колонка 186×133, gap 8 до списка, в списке gap 4. Плюс: `Icon/add`, Text=false.
- `Menu_version` — колонка 186, gap 16, pad-bottom 16, текст по центру. Знак AWADA 96×9.29, `color/fg/secondary`. В шкале size нет 9.
