# Button — контракт для кода

Источник: дизайн-система **DS_Graphene**, доска **01 Button**. Все разделы сняты с файла в октябре 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Типы: [`button-code-contract.ts`](./button-code-contract.ts).
Ссылки: `Link_S/M/L` — доска **04**, не `Button_Text`. Оверлей: [`overlay-code-contract.md`](./overlay-code-contract.md).

---

## 1. Главное

- Смысл × размер × состояние. Размер — **отдельный сет** `S` / `M` / `L`, не ось и не новая кнопка на экран.
- Семейства: `Primary`, `Secondary`, `Text`, `Danger`, `Danger_ghost`. Плюс `Button_icon`, `Button_arrow`, `Button_windows`.
- У всех сетов три размера, кроме `Button_arrow` — только `S` и `L`.
- `Danger_ghost` — тихий destructive. Те же состояния, что у `Danger`.
- Primary только CTA. Не красить selected / chip брендом.
- `Pressed` — слово кнопки и ссылки. У листа дерева то же мгновение называется `Active`. Не смешивать оси.
- Read-only на кнопке нет: действие либо доступно, либо `Disabled`.

---

## 2. Когда какой

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Главное действие экрана | `Button_Primary_*` |
| 2 | Обычное действие рядом с главным | `Button_Secondary_*` |
| 3 | Тихое действие, без заливки | `Button_Text_*` |
| 4 | Необратимое / авария | `Button_Danger_*` |
| 5 | Необратимое, но без заливки | `Button_Danger_ghost_*` |
| 6 | Только иконка | `Button_icon_*` |
| 7 | Шаг влево / вправо / вверх / вниз | `Button_arrow_*` |
| 8 | Хром окна | `Button_windows_*` |
| 9 | Переход по адресу | `Link_*` · 04, не Text |

`Plast` на этой доске — устаревшая пластина, не кнопка. В код не входит, из файла подлежит удалению (см. раздел 6).

---

## 3. Состав

### Сеты, состояния, слоты

| Сет | State | Слоты |
|---|---|---|
| Primary, Text, Danger, Danger_ghost · S/M/L | Default · Hover · Focus · Disabled · Pressed · Loading | TEXT `Название`, BOOLEAN `Icon` (по умолчанию выкл.), INSTANCE_SWAP `Icon 2` (по умолчанию `Icon/settings-edit`) |
| Secondary · S/M/L | те же | плюс BOOLEAN `Text` — подпись можно скрыть |
| `Button_icon` · S/M/L | те же | INSTANCE_SWAP `Icon` (по умолчанию `Icon/map`) |
| `Button_arrow` · **S/L** | Default · Hover · Pressed · Focus · Disabled. Loading нет | `Type` Left · Right · Up · Down → `Icon/caret-*` |
| `Button_windows` · S/M/L | Default · Hover · Focus · Pressed · Disabled. Loading нет | INSTANCE_SWAP `Icon/close-large`: на S стоит `Icon/close`, на M и L — `Icon/close-large` |

### Свойства Pixso → пропсы

| Pixso | Код |
|---|---|
| Сет `Button_<Семейство>_<Размер>` | `family` + `size` |
| TEXT `Название` | слот по умолчанию |
| BOOLEAN `Icon` + INSTANCE_SWAP `Icon 2` | один проп `icon?: IconName`. Имя задано — иконка слева от подписи, зазор 8; не задано — иконки нет. Глиф из `09 Icons`. Цвет глифа совпадает с подписью, кроме Secondary Default: подпись `fg/secondary`, глиф `fg/primary` |
| BOOLEAN `Text` (только Secondary) | `text?: boolean`, по умолчанию `true`. `false` — только иконка, отступы те же; подпись в слоте остаётся именем для доступности |
| INSTANCE_SWAP `Icon` (`Button_icon`) | `icon?: IconName`, по умолчанию `map` |
| VARIANT `Type` (`Button_arrow`) | `direction: "left" \| "right" \| "up" \| "down"` |
| INSTANCE_SWAP `Icon` (`Button_windows`) | `icon?: IconName`. Нет имени: S → `close`, M и L → `close-large` |
| VARIANT `State` | `state` — в живом коде только `disabled` и `loading` (состояния данных). `hover`, `pressed`, `focus` и покой `default` ставит витрина пропом `preview`; живая кнопка берёт их из CSS |

Размер иконки задаёт сет, не проп: 12 / 16 / 20 для S / M / L, у `Button_icon` 10 / 12 / 16.

### Геометрия

Числа — px. В скобках — переменная `core.scale`, если она есть; остальные числа сняты с файла и в шкале отсутствуют.

| Сет | Высота | Отступы (верт. / гориз.) | Зазор | Глиф | Спиннер | Стиль текста |
|---|---|---|---|---|---|---|
| `*_S` (пять семейств) | 24 (`size/button/sm`) | 4 / 8 (`space/4`, `space/8`) | 8 | 12 | 12 | `Button/S` |
| `*_M` | 34 (`size/control/md`) | 8 / 16 | 8 | 16 (`size/icon/sm`) | 16 | `Button/M` |
| `*_L` | 40 (`size/control/lg`) | 10 / 16 | 8 | 20 (`size/icon/md`) | 16 | `Button/L` |
| `Button_icon_S` | 16 | 3 | — | 10 | 10 | — |
| `Button_icon_M` | 24 | 4 | — | 12 | 12 | — |
| `Button_icon_L` | 28 | 6 | — | 16 | 16 | — |
| `Button_windows_S` | 28 | 6 | — | 16 | — | — |
| `Button_windows_M` | 36 | 8 | — | 20 | — | — |
| `Button_windows_L` | 56 | 16 | — | 24 | — | — |
| `Button_arrow_S` | 20 | 2 | — | 16 | — | — |
| `Button_arrow_L` | 32 | 4 | — | 24 | — | — |

Ширина текстовых кнопок — по содержимому (hug). Иконочные сеты квадратные.

### Цвет по состояниям

Переменные коллекции `theme`, префикс `color/` опущен. «Фон под рамкой» — слой `_bg` в варианте Focus, он на 1 px меньше кнопки с каждой стороны.

| Семейство | Default | Hover | Pressed | Disabled | Focus: фон под рамкой · текст | Loading: заливка · спиннер |
|---|---|---|---|---|---|---|
| Primary | `bg/brand` · `fg/on-brand` | `bg/brand-hover` | `bg/brand-pressed` | `bg/disabled` · `fg/disabled` | `bg/brand` · `fg/on-brand` | `bg/brand` · `fg/on-brand` |
| Secondary | `bg/surface-muted` · подпись `fg/secondary` · глиф `fg/primary` · обводка `border/muted` 0.5 внутрь | `bg/surface-hover` · подпись и глиф `fg/primary`, обводка та же | `bg/surface-pressed` · `fg/primary`, обводка та же | без заливки · обводка `border/subtle` 0.5 · `fg/disabled` | `bg/surface-muted`, внутренней обводки нет · `fg/primary` | `bg/surface-muted` + обводка · спиннер `fg/primary` |
| Text | без заливки · `fg/secondary` | без заливки · `fg/primary` | `bg/surface-pressed` · `fg/primary` | без заливки · `fg/disabled` | без фона · **`fg/primary`** | без заливки · `fg/primary` |
| Danger | `bg/danger` · `fg/on-danger` | `bg/danger-hover` | `bg/danger-pressed` | `bg/disabled` · `fg/disabled` | `bg/danger` · `fg/on-danger` | `bg/danger` · `fg/on-danger` |
| Danger_ghost | без заливки · `fg/danger` | `bg/danger-subtle` · `fg/danger` (см. раздел 6) | **`bg/danger-pressed` · `fg/on-danger`** | без заливки · `fg/disabled` | без фона · `fg/danger` | без заливки · **`fg/primary`** |
| `Button_icon` | `fg/secondary` | `bg/surface-hover` · `fg/primary` | `bg/surface-pressed` · `fg/primary` | `fg/disabled` | `bg/surface-hover` · `fg/primary` | без заливки · `fg/primary` |
| `Button_windows` | `fg/tertiary` | `bg/surface-hover` · `fg/primary` | `bg/surface-pressed` · `fg/primary` | `fg/disabled` | `bg/surface-hover` · `fg/primary` | — |
| `Button_arrow` | `fg/tertiary` | `bg/surface-hover` · `fg/primary` | `bg/selected` · `fg/tertiary` | `fg/disabled` | без фона · `fg/tertiary` | — |

Правило спиннера: у залитых семейств (Primary, Danger) — цвет подписи; у незалитых и нейтральных (Secondary, Text, Danger_ghost, icon) — `fg/primary`.

---

## 4. Нельзя

| Нельзя | Почему |
|---|---|
| Новая кнопка на каждый экран | Берётся семейство и размер |
| Ось Size внутри одного сета | В Pixso размер — имя сета |
| `Button_arrow` размера M | В файле только `Button_arrow_S` и `Button_arrow_L` |
| `Active` на кнопке | Это `Pressed`. `Active` — лист дерева и пункт `Menu_list_item` |
| Read-only | Кнопку, которую нельзя нажать, рисуют `Disabled` |
| `Button_Text` как ссылка | Ссылка — `Link_*` · 04 |
| Loading на стрелке и window | Эти сеты без Loading |
| Свой `font-size` / `font-weight` на подписи | Подпись несёт класс стиля `Button/S`, `Button/M`, `Button/L` |

---

## 5. Интерактивность

В ките у `State` одно значение. Колонка доски — один вид. В живой кнопке заливка выбирается по приоритету, рамка Focus — отдельный слой.

Живая кнопка не получает `data-state`. Витрина ставит `data-state` и замораживает колонку: курсор не добавляет к ней второе состояние.

### Кто принимает действие

| Состояние | Клик, Tab, Space, Enter, Hover, Pressed |
|---|---|
| Default, Hover, Pressed, Focus | да |
| Disabled | нет |
| Loading | нет |

Disabled и Loading: атрибут `disabled` и `pointer-events: none`. Loading ещё `aria-busy`. Вид Loading — заливка Default своей семьи и только спиннер. Серый вид Disabled на Loading не переносится. Подпись в вёрстке остаётся, чтобы ширина кнопки не прыгала, на экране её нет.

У `Button_arrow` и `Button_windows` состояния Loading нет.

### Приоритет заливки

Первое «да» побеждает.

| # | Условие | Вид |
|---|---|---|
| 1 | Disabled | Disabled |
| 2 | Loading | заливка Default и спиннер |
| 3 | Кнопка зажата | Pressed |
| 4 | Курсор над кнопкой, кнопка не зажата | Hover |
| 5 | Иначе | Default |

Пока кнопка зажата, виден только Pressed. Отдельного вида Pressed+Hover нет. После отпускания, если курсор остался на кнопке, снова Hover.

Клавиатура: Tab ставит фокус. Space и Enter на время удержания дают Pressed, затем клик. Disabled и Loading вне порядка Tab.

### Focus

Рамка `color/border/focus`: 2 px снаружи, зазор 1 px до границы фона.

Рамка может стоять вместе с Default, Hover и Pressed. Заливку она не заменяет: заливку выбирает таблица выше.

На Disabled и Loading рамки нет.

У Secondary в Focus тонкая внутренняя обводка снимается, подпись становится `fg/primary`. В Pressed и Hover обводка остаётся, подпись тоже `fg/primary`.

У Text, `Button_icon` и `Button_windows` в Focus подпись и глиф становятся `fg/primary`. У `Button_icon` и `Button_windows` под рамкой фон `bg/surface-hover`. У `Button_arrow` и Danger_ghost цвет глифа в Focus не меняется.

### Чего нет

| Нет | Почему |
|---|---|
| Disabled + Hover, Pressed, Focus или Loading | Disabled не интерактивна |
| Loading + Hover, Pressed, Focus или Disabled | Loading не интерактивна, вид у неё свой |
| Pressed + Hover как отдельный вид | На время нажатия побеждает Pressed |
| Read-only | Недоступную кнопку рисуют Disabled |
| `Active` как состояние кнопки | У кнопки это Pressed |

---

## 6. Вопросы к файлу

| # | Где | Что в файле | Что в коде |
|---|---|---|---|
| 1 | `Plast` (`63:3131`) | Владелец: не используется, удалить. В файле ещё 16 инстансов — 11 на `04 Navigation`, 5 на `07 Overlay` — и упоминания в тексте на `00 Index` и `07 Overlay`. Мастер не удалён, пока инстансы не заменены | Не реализован, в библиотеку не войдёт |

Снято (октябрь 2026):

- Иконка `Icon 2` в `Button_Danger_ghost_*` Pressed перепривязана в файле на `color/fg/on-danger`.
- `Button_windows_S` Focus: добавлен слой `_bg` (`color/bg/surface-hover`, абсолютный, отступ 1 от края, stretch), как у M и L.
- `00 Index`: строка Button теперь «Primary/Secondary/Text/Danger/Danger ghost S/M/L · Icon · Window · Arrow».
- «8 %» на `Danger_ghost` Hover и «10 %» на `arrow` Pressed — не отдельная непрозрачность слоя, а альфа самой переменной (`bg/danger-subtle` Dark 0.08, `bg/selected` Dark 0.1), которую API Pixso отдаёт как `paint.opacity`. Непрозрачность слоёв везде 1. Код с `var(--color-bg-danger-subtle)` и `var(--color-bg-selected)` совпадает с файлом.

Заметка для сверки: если у заливки `paint.opacity` равна альфе привязанной переменной в текущем режиме — это не расхождение.
