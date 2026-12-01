# Slider ASUNO — контракт для кода

Источник: дизайн-система **DS_Graphene**, доска **10 Slider**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Типы: [`slider-code-contract.ts`](./slider-code-contract.ts).
Field (точное число): доска **02 Field**, не этот атом.
Selection (`Toggle_item`): [`selection-code-contract.md`](./selection-code-contract.md).
Дата: DatePicker / Calendar Card · 12.

---

## 1. Главное

- Одно значение на треке. Не два бегунка Carbon Range.
- Не Field: нет `kind`, нет Required, нет helper/error на атоме.
- Бегунок — инстанс `Value_indicator` (мастер **10**, не Domain). Трек — `Slider_rail`.
- `Slider` — сет `Orientation` × `State`. Horizontal 432×24, Vertical 24×432. Thumb того же Orientation+State.
- Не дата. Не точная уставка — это `Text_input`.

---

## 2. Когда какой

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Дата или диапазон дней | `DatePicker` / `Calendar Card` · 12 |
| 2 | Точное число (уставка, коэффициент) | `Text_input` · 02 |
| 3 | Два положения, команда | `Toggle_item` · 03 |
| 4 | Неточный ряд на отрезке | `Slider` |

---

## 3. Состав

| Слой | Размер | Роль |
|---|---|---|
| `Slider` | 432×24 / 24×432 | сборка. `Orientation` × `State` |
| `Slider_rail` | 432×1 / 1×432 | трек. Линия по центру 24 px, штрих 8 px, dash 2/2. Default, Hover, Disabled — `color/border/subtle`. Read-only — `color/border/muted` |
| `Value_indicator` | 12×24 / 24×12 | thumb. `Orientation` × `State`. На доске стоит на 127 px от начала оси |

В коде: `value`, `min`, `max`, `step`. Подпись снаружи, как у Field: не внутри 24 px.
Без number input в атоме. Нужно показать число — tooltip или соседний `Text_input`.

`Read-only` ≠ `Disabled`. Смотреть можно, двигать нельзя. Disabled не в фокусе.
Thumb: Default `color/fg/secondary`, Hover `color/fg/primary`, Disabled и Read-only `color/fg/disabled`.
Read-only: сборка непрозрачная, рельс `color/border/muted`, бегунок `color/fg/disabled`. Двигать нельзя. Это не Disabled: у Disabled opacity сборки 40% и рельс `color/border/subtle`.
Disabled в полной сборке `Slider` — opacity узла **40%** (Horizontal `561:24333`, Vertical `562:24334`). Это не токен: альфа на всей сборке, бегунок внутри остаётся `color/fg/disabled`.
Focus на слайдере — CSS `:focus-visible` 2 px `color/border/focus`, не вариант кита.

---

## 4. Нельзя

| Нельзя | Почему |
|---|---|
| Два бегунка | Это не kind. Диапазон дат — Calendar Card |
| Второй бегунок на Vertical | Та же ось Orientation, не Range |
| Marker / trace iX | Отдельных засечек нет: шаг 2/2 уже на штрихе `Slider_rail` |
| Error / helper на Slider | Field · 02 |
| 32 / 40 / 48 Carbon | Высота 24, сетка 4 |
| Слайдер как DatePicker | 12 и 16 уже есть |
