# Selection ASUNO — контракт для кода

Источник: дизайн-система **DS_Test**, доска **03 Selection**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Имена в коде = имена компонентов кита. Атом Selection — **только контроль**.
Лейбл, helper, required, error — на группе / Field / ячейке, не внутри 20 px / 28×16.

Типы: [`selection-code-contract.ts`](./selection-code-contract.ts).
Таблицы: [`table-code-contract.md`](./table-code-contract.md) — `checkbox` в matrix, `toggle` в catalog.
Оболочка: [`shell-menu-contract.md`](./shell-menu-contract.md).
Feedback: [`feedback-code-contract.md`](./feedback-code-contract.md).

---

## 1. Главное

- В UI ставят контроль, не «квадрат с текстом». Подпись снаружи.
- `Read-only` ≠ `Disabled`. Значение видно и актуально — менять нельзя. `disabled` для этого не годится.
- `Indeterminate` **не заводим** на атоме. Это состояние родителя в таблице (часть детей Checked), не ось `Checkbox`.
- `Toggle_item` — контроль. `Toggle_switch` — кружок 12 px **внутри** item. Один switch на экран не ставить.
- `Toggle` ≠ `Status`. Команда / настройка объекта ≠ телеметрия шкафа.
- `Radio-button` 16 и `Radio-button_style` 24 — **один API**, разный размер.
- Error / warning — на **группе**, не на боксе 20 / овале 16 / 24.
- `Scroll` — CSS скроллбара, не Vue-атом. См. таблицы §13.

---

## 2. Что ставить

| Компонент | Геометрия | Оси | Прод |
|---|---|---|---|
| `Checkbox` | 20×20 | `Selected` × `State` | matrix, формы, мультивыбор |
| `Radio-button` | 16×16 | то же | компактный ряд |
| `Radio-button_style` | 24×24 | то же | обычный ряд |
| `Toggle_item` | 28×16 | `Toggled` × `State` | catalog «Состояние», настройка on/off сразу |
| `Toggle_switch` | 12×12 | `Toggled` × `State` | только слот внутри `Toggle_item` |
| `Switcher_items` | 67×24 | `Selected` × `State` | секции / чипы. Не radio формы и не toggle |
| `Scroll` | 4 px | `Default` · `Active` | спека скроллбара, не разметка |
| `Status` | 20 h | `Type` | телеметрия. Не команда |
| `Label_S` | 24 h | Hand · Astro · Yes · No | ярлык расписания. Не Status |

`Selected`: `Unchecked` \| `Checked`. В коде — `selected: boolean`. Radio: `Selected=Checked`.
`Toggled`: `False` \| `True`. В коде — `on: boolean`.
`State`: `Default` · `Hover` · `Focus` · `Disabled` · `Read-only`.

У `Switcher_items` в ките **нет** Read-only — не выдумывать. `Status` / `Label_S` — не selection-контроль; живут в Masters · Selection только как соседи на доске.

---

## 3. Read-only и Disabled

Одно поле `state`, не два булева сразу. `readOnly` и `disabled` взаимно исключают.

| | Read-only | Disabled |
|---|---|---|
| Смотреть | да. Контраст как у живого | нет. Бледный, часто вне AT |
| Менять | нет | нет |
| Клавиатура | в табе, не оперируется | вне таба |
| Когда | просмотр, чужая блокировка, нет права **менять**, значение нужно прочитать | нет права / не выполнен шаг / опция выключена; значение не для чтения |
| Поверхность | `color/bg/disabled` | `color/bg/disabled` |
| Метка / On | читаемая: `color/fg/primary` или свой On-токен | `color/fg/disabled` |
| Код | `state: "read-only"` / `readOnly` | `state: "disabled"` / `disabled` |

Field: копировать можно, править нельзя. Selection: клик и Space **не** переключают, значение рисуется как факт.

Нельзя: `disabled` на контроле, который оператор должен прочитать. Нельзя Read-only, если контроля **никогда не было** в Enabled — тогда `Status` или текст.

Нельзя переводить Disabled в Read-only только потому, что экран «на просмотре». Кто был выключен — остаётся Disabled.

---

## 4. Toggle

В проде рисуют **`Toggle_item`**.

| | Правило |
|---|---|
| Клик | дорожка + лейбл группы / ячейки. Не один кружок |
| On | `color/status/success`. Не бренд, не `color/bg/selected` |
| Off | выкл. Не «пустой selected» |
| Вложенный switch | `Toggle_switch.State` = `Toggle_item.State`. Иначе кружок врёт |
| Hover / Focus | на item. Оси на switch — чтобы подменить кружок |
| Read-only | тот же свитч в просмотре / lock. On/Off читаются |
| Не Read-only | если это никогда не свитч, а факт «включён» — `Status` |
| Где | catalog, колонка «Состояние». Не `action_cell` |
| Нельзя | необратимое действие, подтверждение, больше двух значений |

Не ставить `Toggle_switch` в ячейку, тулбар, форму — только item.

---

## 5. Checkbox и Radio

| | Правило |
|---|---|
| Лейбл | снаружи атома. Группа: label + helper? + `required?` |
| Required | `*` у лейбла группы, не `State` атома |
| Error | валидация группы, не заливка квадрата / овала |
| Radio | один Checked в группе. Не toggle |
| Checkbox | независимо. Не подменять Radio |
| Indeterminate | родитель в таблице / группе, не вариант `Checkbox 20` |
| Focus | кольцо **2 px** |
| Checked | `color/bg/selected` |

`Cell_Checkbox` в matrix — тот же `Checkbox`, паддинг ячейки **8**. См. таблицы §5.

---

## 6. Switcher_items

Секция (чип), не выбор из взаимоисключающих полей формы и не on/off объекта.

| Слот | Тип | Default |
|---|---|---|
| `Selected` | VARIANT False \| True | False |
| `State` | Default · Hover · Focus · Disabled | Default |
| `Название` | TEXT | «Секция» |
| `Icon` | BOOLEAN | false |

Не клеить с `Radio-button`. Не клеить с `Toggle_item`. Read-only на свитчере не заводить, пока нет оси в ките.

---

## 7. CSS

Токены: `--color-bg-selected`, `--color-bg-control-on` (`color/status/success`), `--color-bg-disabled`, `--color-fg-primary`, `--color-fg-disabled`.

```css
.selection {
  /* атом. лейбл — сосед, не потомок */
}

.selection[data-state="read-only"] {
  background: var(--color-bg-disabled);
  color: var(--color-fg-primary);
  pointer-events: none;
}

.selection[data-state="disabled"] {
  background: var(--color-bg-disabled);
  color: var(--color-fg-disabled);
  pointer-events: none;
}

.selection[data-state="focus"] {
  outline: 2px solid var(--color-border-focus);
  outline-offset: 2px;
}

.toggle[data-on="true"] {
  background: var(--color-bg-control-on);
}

.checkbox[data-selected="true"],
.radio[data-selected="true"] {
  background: var(--color-bg-selected);
}
```

`read-only` остаётся в tab order: `pointer-events: none` на атоме, фокус — на группе / `tabindex="0"` контейнера, не `disabled` на input.

Нативный `input[readonly]` у checkbox/radio в HTML **не** даёт тот же смысл. В коде: `aria-disabled` / `aria-readonly` + не менять `checked` в обработчике. Не `disabled` атрибут, если значение должны прочитать AT.

---

## 8. Нельзя

| Нельзя | Почему |
|---|---|
| Лейбл внутри `Checkbox` / Radio / `Toggle_item` | Атом = контроль. Подпись на группе |
| `disabled` вместо Read-only | Значение пропадает для AT и контраста |
| Read-only вместо Disabled | Путает «не сейчас» с «смотри, не правь» |
| Read-only на том, чего не бывает Enabled | Это Status / текст |
| Indeterminate осью `Checkbox` | Состояние родителя, не квадрата |
| Error на 20 px боксе | Валидация группы |
| `Toggle_switch` без `Toggle_item` | Кружок не контроль |
| `Toggle` ∪ `Status` | Команда ≠ телеметрия |
| `Toggle` в `action_cell` | Состояние — колонка `toggle` |
| `Switcher` как Radio формы | Другой смысл |
| `Scroll` как Vue-компонент | CSS, таблицы §13 |
| Бегунок 17 px | В ките 4, web hover 8 |
| Менять `defaultValue` осей живых сетов | Ломает инстансы |

---

## 9. Связь с таблицами

| Ячейка | Контроль | `state` |
|---|---|---|
| matrix `checkbox` | `Checkbox` | Default / Disabled / Read-only. Hover/Focus — интеракция |
| catalog `toggle` | `Toggle_item` | то же |
| catalog / schedule `label` | `Label_S` | не State selection |
| matrix / journal `status` | `Status` | `Type`, не Selected |

`checked` / `on` и `state` — разные поля. Не кодировать Read-only как `on: null`.
