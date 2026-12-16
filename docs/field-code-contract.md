# Field — контракт для кода

Источник: **DS_Graphene**, доска **02 Field**.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус контрола `radius/control`.

Типы: [`field-code-contract.ts`](./field-code-contract.ts).
Ошибка поля не Banner и не toast: [`feedback-code-contract.md`](./feedback-code-contract.md).
Чекбокс и радио: [`selection-code-contract.md`](./selection-code-contract.md) — ошибка группы, не бокса.

---

## 1. Главное

- Поле — сет из файла, не рисунок поверх старого контракта. Сеты: `Text_input_L` · `_M` · `_S`, `Text_input_leftlabel_L` · `_M` · `_S`, `Text_input_screen_name`, `Select_L` · `_M` · `_S`, `Textarea_L` · `_M` · `_S`.
- У каждого сета 14 вариантов: `State` × `Text filled`.
- `State`: Default · Hover · Focus · Error · Disabled · Read-only · Error-Focus.
- `Text filled`: False · True. Это вторая ось, не значение `State`.
- `Text_input_screen_name` — имя экрана: без label, helper и required.
- Read-only: значение видно, поле в порядке Tab, править нельзя. Это не `Disabled`.
- `Select_menu` — отдельный оверлей. Мастер на **04 Navigation**, рядом с `Menu_list_item`. Колонка Open на **02 Field** — Focus селекта плюс экземпляр меню, не новое состояние. Не пункт дока.

`Helper` на доске выключен. Каретка селекта справа. Текст textarea прижат к верху.

---

## 2. Когда какой

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Имя экрана в шапке | `Text_input_screen_name` |
| 2 | Подпись слева от поля | `Text_input_leftlabel_L` · `_M` · `_S` |
| 3 | Плотное поле в ряду | `Text_input_S` / `Textarea_S` / `Select_S` |
| 4 | Несколько строк | `Textarea_L` · `_M` · `_S` |
| 5 | Выбор из списка | `Select_L` · `_M` · `_S`. Меню — `Select_menu` |
| 6 | Обычный ввод | `Text_input_L` · `_M` · `_S` |

---

## 3. Состав

Общие слоты, кроме `Text_input_screen_name`: `Label text`, `Input text`, `Optional placeholder text`, `Helper text`, BOOLEAN `Helper`, `Required`, `Icon`, `caret`.
У всех сетов с подписью есть `Label visibility`. У `Text_input`, `Select` и left label — INSTANCE_SWAP `button_icon` (по умолчанию `Icon/view`). У `Textarea` swap `button_icon` тоже есть.
BOOLEAN `Icon` по умолчанию выкл. В коде `icon?: IconName` — имя задано, справа глиф из `09 Icons`. На витрине слот Textarea тоже включён: `Icon/view`, как у Input. У Select каретка всегда: `Icon/caret-down`, в Focus и Error-Focus — `Icon/caret-up`.

`Text_input_screen_name`: `Input text`, placeholder, `State`, `Text filled`.

В коде `state` и `filled` — разные поля. `read-only` и `disabled` взаимно исключают. Контрол получает `aria-invalid` в Error и Error-Focus, `aria-required`, когда включён Required, и `aria-describedby` на Helper.

### Текст

| Узел | Стиль |
|---|---|
| Label L: `Text_input_L`, `Select_L`, `Textarea_L`, `Text_input_leftlabel_L` | `label/M` |
| Label M и S, включая left label M и S | `label/S` |
| Required L | `label/M` |
| Required M и S | `label/S` |
| Значение и placeholder L, `Textarea_L`, screen name | `Body/L` |
| Значение и placeholder M, `Textarea_M`, `Text_input_leftlabel_M` | `Body/M` |
| Значение и placeholder S, `Textarea_S`, `Text_input_leftlabel_S` | `Body/S` |
| Helper | `Body/S` |
| Строка `Select_menu_L` · `_M` · `_S` | `Body/L` · `Body/M` · `Body/S` |

### Размер

Блок подписи — кадр `Label margin`, не высота глифа.

| Сет | Компонент | Подпись | Поле |
|---|---|---|---|
| `Text_input_L` | 280 × 64 | 24, низ 8 | 280 × 40, поля 8 / 4 / 8 / 16 |
| `Select_L` | 280 × 64 | 24, низ 8 | 280 × 40, поля 8 / 4 / 8 / 8 |
| `Text_input_M` | 180 × 52 | 20, низ 4 | 180 × 32, поля 4 / 4 / 4 / 12 |
| `Select_M` | 180 × 52 | 20, низ 4 | 180 × 32, поля 8 / 4 / 8 / 8 |
| `Text_input_S`, `Select_S` | 120 × 44 | 20, низ 4 | 120 × 24, поля 8 / 4 / 2 / 2 |
| `Textarea_L` | 280 × 120 | 24, низ 8 | 280 × 96, поля 12 / 16 / 8 / 16 |
| `Textarea_M` | 180 × 92 | 20, низ 4 | 180 × 72, поля 8 / 12 / 8 / 12 |
| `Textarea_S` | 120 × 68 | 20, низ 4 | 120 × 48, поля 4 / 8 / 8 / 8 |
| `Text_input_leftlabel_L` | 280 × 40, шаг 8 | слева, обжимка | 240 × 40, поля 8 / 4 / 8 / 16 |
| `Text_input_leftlabel_M` | 180 × 32, шаг 8 | слева, обжимка | 144 × 32, поля 4 / 4 / 4 / 12 |
| `Text_input_leftlabel_S` | 120 × 24, шаг 8 | слева, обжимка | 84 × 24, поля 2 / 4 / 2 / 8 |
| `Text_input_screen_name` | 120 × 25, поля 8 / 8 / 4 / 4 | нет | само тело |

У left label компонент горизонтальный, шаг 8. `Label margin` обжат по тексту и по высоте равен полю, текст подписи по центру; шаг до `*` 2 px. `Optional placeholder text` обжат по строке стиля, как `Input text`: L 17, M 15, S 13. `Field` и `Helper text margin` стоят в одном вертикальном автолейауте `Field column`, поэтому helper совпадает с левым и правым краем поля и при включённом Required. Helper высотой 17, по умолчанию скрыт и в высоту компонента не входит.

### Заливка `Text_input`

Снято с кадра `Field`, вариант Default и остальные состояния того же сета. Обводка покоя — 1 px внутри со всех сторон. Подпись: блок `Label margin` 24 px, нижнее поле 8 px, шаг до `*` 2 px. Поле 40 px, внутренние поля 8 / 4 / 8 / 16.

| State | Поле | Обводка | Подпись | Текст |
|---|---|---|---|---|
| Default | `color/bg/sunken` | 1 px внутри `color/border/default` | `color/fg/tertiary` | placeholder `color/fg/placeholder`, значение `color/fg/primary` |
| Hover | `color/bg/surface-hover` | 1 px внутри `color/border/control` | tertiary | как Default |
| Focus | `color/bg/sunken`, отступ 1 px от края | 2 px outside, зазор 1 px `color/border/focus` | tertiary | как Default |
| Error | `color/bg/danger-subtle` | 1 px внутри `color/border/danger` | tertiary | пустое поле `color/fg/danger`, значение `color/fg/primary` |
| Error-Focus | `color/bg/danger-subtle`, отступ 1 px | 2 px outside, зазор 1 px `color/border/focus` | tertiary | как Error |
| Disabled | `color/bg/disabled` | 1 px внутри `color/border/subtle` | `color/fg/disabled` | `color/fg/disabled` |
| Read-only | `color/bg/disabled` | 1 px внутри `color/border/control` | tertiary | placeholder как Default, значение `color/fg/primary` |

`Label text` обжат по глифам, шаг до `*` 2 px. `*` у L — `label/M`, у M и S — `label/S`, цвет `color/fg/danger`. Default — `color/border/default`: линия не главный элемент. Hover и Read-only — `color/border/control`. Error — `color/border/danger`. Disabled — `color/border/subtle`. То же кольцо Focus у M, S, Textarea и left label. Поля M: подпись 20 px с нижним полем 4 px, поле 32 px. `Text_input_M` — внутренние 4 / 4 / 4 / 12, `Select_M` — 8 / 4 / 8 / 8. Поля S: подпись 20 px с нижним полем 4 px, поле 24 px, внутренние 8 / 4 / 2 / 2. Каретка S — `Button_icon_S` 12 px, глиф 10, поле кнопки 1 px. Textarea: слева и справа одинаково — L 16, M 12, S 8. Снизу 8 px, сверху L 12, M 8, S 4, текст сверху. Высота textarea 96 / 72 / 48.

`Text_input_screen_name` без заливки. Пустой Default — текст `color/fg/secondary`. Заполненный Default и Read-only — нижняя линия `color/border/control`. Hover — `color/bg/surface-hover`. Focus и Error-Focus — кольцо 2 px снаружи, зазор 1 px.

`Select_menu_L` · `_M` · `_S` — ширина коробки равна полю Select той же буквы: L 280 (`Select_L`), M 180 (`Select_M`), S 120 (`Select_S`). Заливка `color/bg/surface`, обводка 1 px `color/border/subtle` снаружи коробки (`box-shadow: 0 0 0 1px`). Линия выступает на 1 px и не входит в ширину. Отступ 4, шаг 4. Строка L 32 px, M и S 24 px: выбранная `color/bg/selected` и `Icon/check`, hover `color/bg/surface-hover`, disabled `color/bg/disabled` и `color/fg/disabled`. Заливка строки обводку не закрывает.

### Доска и компонент

Колонки доски: Default · Hover · Focus · Filled · Error · Disabled · Read-only · Active|Open · Error-Focus.

| Колонка | Что это в сете |
|---|---|
| Filled | `State=Default`, `Text filled=True` |
| Active у текстового поля | тот же вариант, что Focus |
| Open у Select | Focus и экземпляр `Select_menu` |
| Read-only на доске | `Text filled=True` |

`data-state` на витрине замораживает колонку.

---

## 4. Нельзя

| Нельзя | Почему |
|---|---|
| `Active` или `Pressed` осью сета | Этих значений в `State` нет. Active на доске — повтор Focus |
| `Text filled` как State | Это вторая ось |
| `disabled` вместо Read-only | Подпись и значение становятся disabled, поле уходит из Tab |
| Системная стрелка поверх каретки Select | Каретка — слот файла |
| Error на Checkbox 20 px | Валидация на поле / группе |
| Часы внутри DatePicker | Дата без времени. Поле даты — доска **12** |
| Внутренняя обводка `Select_menu` | Заливка selected, hover и disabled закрывает штрих. Обводка — `box-shadow: 0 0 0 1px`, не inset и не `outline` |
