# Divider ASUNO — контракт для кода

Источник: дизайн-система **DS_Graphene**, доска **11 Divider**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Типы: [`divider-code-contract.ts`](./divider-code-contract.ts).
Field: доска **02**. Tree: [`tree-code-contract.md`](./tree-code-contract.md) · 13.
Таблица: [`table-code-contract.md`](./table-code-contract.md).
Меню: `Divider_H` в `Menu_main` — [`shell-menu-contract.md`](./shell-menu-contract.md) §4.

---

## 1. Главное

- `Divider` — сет `Orientation` Horizontal · Vertical. Бывшие `Divider_H` / `Divider_V` — варианты.
- Horizontal 432×1, Vertical 1×240.
- 1 px, `color/border/subtle`. Не thick / dashed / strong как оси кита.
- Не Field, не `Tree_guide`, не черта `Cell`.
- Отступы снаружи. В атоме нет текста и иконки.

---

## 2. Когда какой

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Линия внутри инпута / между иконками Field | chrome Field · 02, не Divider |
| 2 | Направляющая дерева | `Tree_guide` · 13 |
| 3 | Черта строки или ячейки таблицы | `Cell` / `Row` · 06 |
| 4 | Вертикальный раскол панелей / календарей | `Divider` Vertical |
| 5 | Горизонтальный разрыв секций (меню, футер, настройки) | `Divider` Horizontal |

---

## 3. Состав

| Слой | Размер | Роль |
|---|---|---|
| `Divider` Horizontal | 432×1 | линия SCALE по ширине, не по толщине |
| `Divider` Vertical | 1×240 | SCALE по высоте |

В коде: `orientation: "horizontal" | "vertical"`. Длина — CSS / родитель, не VARIANT.

Декор (только ритм) — `aria-hidden`. Семантика секций — `role="separator"`.
Не `<hr>` внутри Field.

---

## 4. Нельзя

| Нельзя | Почему |
|---|---|
| Текст / иконка в атоме | Fluent content — подпись снаружи |
| Inset как VARIANT | Врезка — padding родителя |
| Dashed / 2 px / fluid IBM.com | Один 1 px subtle |
| Vertical внутри Field | Carbon dropdown. У нас не этот атом |
| Strong / Subtle как ось | Один токен `border/subtle` |
| Склеить с Slider_rail | Трек слайдера — 8 px, не разделитель |
