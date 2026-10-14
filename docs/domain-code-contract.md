# Domain ASUNO — контракт для кода

Источник: дизайн-система **DS_Test**, доска **08 Domain**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**.

Типы: [`domain-code-contract.ts`](./domain-code-contract.ts).
DatePicker (поле): [`shell-menu-contract.md`](./shell-menu-contract.md) §8.
Feedback / Event: [`feedback-code-contract.md`](./feedback-code-contract.md).

---

## 1. Главное

- Индикатор шкафа ≠ chrome, ≠ `Status` в таблице, ≠ Banner.
- `Calendar Card` ≠ `DatePicker`. Оба на доске **12 DatePicker · Calendar**. Карточка и день — не поле.
- `Event` — карточка лога с датой и временем, не Banner.
- Контактор — схемный узел, не кнопка.

---

## 2. Calendar Card vs DatePicker

| | `Calendar Card` · 12 | `DatePicker` · 12 |
|---|---|---|
| Смысл | вид расписания, диапазон | ввод даты в форме |
| Состав | 5 месяцев + footer, TEXT `Range#562:1` | `Text_input` + 1 месяц |
| Поле | нет | да |
| Атом дня | `Day_Building_Blocks` | тот же сет, инстанс |

Одна доска, не один компонент. Не делать Card вариантом `Open` у DatePicker.
Новый атом дня не заводить. Мастер `Day_Building_Blocks` живёт на **12** рядом с карточкой.

---

## 3. Когда какая поверхность

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Hover значения на графике | `Graph_Tooltips` · 06 |
| 2 | Карточка лога с датой и временем | `Event` |
| 3 | Пин на карте | `Marker` |
| 4 | Экран карты | `Map_view` |
| 5 | Карточка шкафа | `SHUNO_panel` |
| 6 | Лампа дверь / пожар / связь | `indicator_*` |
| 7 | Диапазон на несколько месяцев | `Calendar Card` · 12 |
| 8 | Дата в поле формы | `DatePicker` · 12 |

---

## 4. Индикаторы

| Компонент | On | Off |
|---|---|---|
| `indicator_Door_opening_sensor` | warning | выкл |
| `indicator_Fire_sensor` | danger | выкл |
| `indicator_connection` | success | выкл |

Лампа на карте «включен» — только `color/domain/light-on`. Не в nav и не в table.
`Value_indicator` — бегунок Slider · **10**, не лампа шкафа и не Status.
`Label_S` Hand/Astro — режим, не Status.

---

## 5. Event

State `Default` · `Error`. TEXT Name, date, time.
Не Banner, не toast, не `row.tone` (тон — на `tr` журнала · 06).
