# DatePicker ASUNO — контракт для кода

Источник: дизайн-система **DS_Graphene**, доска **12 DatePicker · Calendar**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Панель `Calendar`, `Calendar Card` и день — `radius/control`. Прямые углы у `Enabled · Range` и `Disabled · Range`.

Типы: [`datepicker-code-contract.ts`](./datepicker-code-contract.ts).
Field: доска **02**. Calendar Card: та же доска **12**, не тот же компонент.
Оверлей: панель без scrim — [`overlay-code-contract.md`](./overlay-code-contract.md).

---

## 1. Главное

- `DatePicker` ≠ `Field` kind и ≠ `Calendar Card`.
- Сборка: `Text_input` + `Calendar` (один месяц + Отменить / Применить). Без часов.
- `Open#534:2` — видимость `Calendar`. Нет scrim. Мастер default **true** = спека Open. На доске Closed / Disabled / Read-only.
- Поле: иконка `Icon/calendar` `12:3178`. Формат **ДД.ММ.ГГГГ** — placeholder. Helper выключен, пока его не передали.
- Часы расписания (шкала 24 ч, смещение от заката) — не этот компонент.
- Атом дня — инстанс `Day_Building_Blocks` (мастер на **12** рядом с Card). State × Type, в том числе `Disabled` + `Range`. `weekdays=Yes` — колонки Сб и Вс.
- Ширина панели **328** (месяц 280 + pad 24). Поле 280.

---

## 2. Когда какой

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Пять месяцев, диапазон расписания, Применить | `Calendar Card` · 12 |
| 2 | Запоминаемая дата без сетки дней (ДР) | `Text_input` · 02 |
| 3 | Дата в поле формы, нужен календарь | `DatePicker` · 12 |
| 4 | Неточный ряд числа | `Slider` · 10 |

---

## 3. Состав

| Слой | Роль |
|---|---|
| `Text_input` | дата текстом. Icon calendar. Placeholder формата. Helper — только если передан. Label / Required — у Field |
| `Calendar` | панель. `Open` |
| `Month` | инстанс. `View=Days` · `Years`. `Caption`, `Prev`, `Next`. Сетка `Day_Building_Blocks` |
| Footer | `Отменить` · `Применить` |

В коде: `value`, `open`, `onApply`, `onCancel`. `disabled` / `readOnly` — `State` у `Text_input`, не VARIANT DatePicker. Нет `time`.

`Calendar Card`: TEXT `Range#562:1` — подпись диапазона. start/end — код, не оси.
Формат даты — placeholder. Helper по умолчанию скрыт.

`Day_Building_Blocks`: TEXT `Name`, Type `Default` · `Today` · `Range`, State `Enabled` · `Hovered` · `Focused` · `Pressed` · `Disabled`. `weekdays=Yes` — **Сб и Вс** (колонки), не шапка Пн–Пт. Шапка недели — TEXT.

---

## 4. Нельзя

| Нельзя | Почему |
|---|---|
| Card как `Open` | Та же доска, другой компонент |
| Range Carbon (два поля + два месяца) | Диапазон расписания — Card |
| Simple / Fluid / 32–40–48 / AI | Field уже на 02. Высота поля 34 |
| Week numbers iX | Не ось 12 |
| Новый атом дня | Мастер на 12 рядом с Card |
| Scrim как у Dialog | Панель как Popover |
| Поле часов в панели | Уставка времени — шкала расписания, не DatePicker |
