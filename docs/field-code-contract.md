# Field ASUNO — контракт для кода

Источник: дизайн-система **DS_Test**, доска **02 Field**, октябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Типы: [`field-code-contract.ts`](./field-code-contract.ts).
Ошибка поля не Banner и не toast: [`feedback-code-contract.md`](./feedback-code-contract.md).
Чекбокс и радио: [`selection-code-contract.md`](./selection-code-contract.md) — ошибка группы, не бокса.

---

## 1. Главное

- Поле — `Text_input`, `Textarea`, `Select`. Размер `S` и `leftlabel` — отдельные сеты.
- `State`: Default · Disabled · Error · Hover · Focus · Error-Focus · Read-only.
- Заливка текстом — ось `Text filled` False · True, не значение `State`.
- `Pressed` и `Active` на поле нет. Это кнопка и лист дерева.
- `Text_input_screen_name` — имя экрана: без label, helper и required.
- Read-only: значение видно и в табе, править нельзя. Не подменять им `Disabled`.

---

## 2. Когда какой

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Имя экрана в шапке | `Text_input_screen_name` |
| 2 | Подпись слева от короткого поля | `Text_input_leftlabel_S` |
| 3 | Плотное поле в ряду | `Text_input_S` / `Textarea_S` / `Select_S` |
| 4 | Несколько строк | `Textarea` |
| 5 | Выбор из списка | `Select` / `Select_S`. Меню — `Select_menu`, не новый Dropdown |
| 6 | Обычный ввод | `Text_input` |

`Text_input` в ките высотой **57** с лейблом.

---

## 3. Состав

Общие слоты, кроме `Text_input_screen_name`: `Label text`, `Input text`, `Optional placeholder text`, `Helper text`, BOOLEAN `Helper`, `Required`, `Icon`, `caret`.
У `S` и left label ещё `Label visibility`. У `Select_S`, `Text_input_S`, `Textarea_S`, left label — INSTANCE_SWAP `button_icon`.

`Text_input_screen_name`: только `Input text`, placeholder, `State`, `Text filled`.

В коде: `state` и `filled` — разные поля. `readOnly` и `disabled` взаимно исключают.

---

## 4. Нельзя

| Нельзя | Почему |
|---|---|
| `Active` или `Pressed` осью поля | Нажатие — у кнопки. Фокус поля — `Focus` / `Error-Focus` |
| `Text filled` как State | Это вторая ось |
| `disabled` вместо Read-only | Значение пропадает для чтения |
| Error на Checkbox 20 px | Валидация на поле / группе |
| Часы внутри DatePicker | Дата без времени. Поле даты — доска **12** |
