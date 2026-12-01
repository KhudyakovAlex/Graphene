# Feedback ASUNO — контракт для кода

Источник: дизайн-система **DS_Graphene**, доска **05 Feedback**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Имена в коде = имена компонентов кита. Сначала выбирают **вид**, потом tone.

Типы: [`feedback-code-contract.ts`](./feedback-code-contract.ts).
Таблицы (тон строки журнала): [`table-code-contract.md`](./table-code-contract.md).
Оболочка: [`shell-menu-contract.md`](./shell-menu-contract.md).
Overlay / Confirm: [`overlay-code-contract.md`](./overlay-code-contract.md).
Selection / `Status`: [`selection-code-contract.md`](./selection-code-contract.md).

---

## 1. Главное

- Один смысл — один компонент. Toast ≠ Banner ≠ Event ≠ Confirm ≠ `Status` ≠ тон `Row`.
- Сначала: блокирует ли экран, в потоке ли, есть ли дата, это ли поле.
- `Alert`, Callout, upsell, progress-тост **не заводим**.

---

## 2. Когда какой

Спрашивают по порядку. Первое «да» побеждает.

| # | Вопрос | Да → | Нет → дальше |
|---|---|---|---|
| 1 | Нужен ответ, без него нельзя продолжить (авария шкафа, необратимое) | `Confirm` / `Confirm_Danger` · 07 | |
| 2 | Ошибка или warning **поля** | Field `Error` / helper · 02 | |
| 3 | Факт телеметрии шкафа (режим, связь) в ячейке / карточке | `Status` · 03 | |
| 4 | Строка журнала: тип события на `tr` | `row.tone` · 06 | |
| 5 | Карточка лога с **датой и временем** | `Event` · 05 | |
| 6 | Hover значения на графике | `Graph_Tooltips` · 06 | |
| 7 | Состояние **страницы / задачи**, пока оператор не исправит | `Banner` · 05 | |
| 8 | Короткий ответ **на действие** (сохранил, команда ушла) | `Notification` · 05 | |

Если не попали никуда — текст в Slot / helper Field. Не выдумывать Alert.

### Сценарии

| Ситуация | Компонент | Почему не сосед |
|---|---|---|
| Команда «включить» прошла | `Notification` success | Не Banner: это не состояние экрана |
| Нет связи, экран шкафа открыт, надо чинить | `Banner` danger, `close: false` | Не toast: не исчезнет сам. Не Event: нет ленты |
| Нет связи в **журнале** | `row.tone: danger` + иконка | Не Banner на всю страницу журнала |
| Карточка в ленте / таймлайне | `Event` Default или Error | Не Banner: есть дата и время |
| Авария, подтвердить отключение | `Confirm_Danger` | Не toast и не Banner |
| «Сохранить настройки?» | `Confirm` | Не Notification |
| Неверный PF в инпуте | Field Error | Не Banner над формой |
| Шкаф «Авария» в matrix | `Status` Type=Danger | Не Banner в ячейке |
| Наведение на фазу А | `Graph_Tooltips` | Не Notification |
| Плановые работы на экране карты | `Banner` info | Один на страницу. Не toast |
| Команда не прошла, можно повторить | `Notification` danger | Можно закрыть. Если без повтора нельзя — Confirm |

---

## 3. Что ставить

| Компонент | Доска | Оси / слоты | Куда в UI |
|---|---|---|---|
| `Notification` | 05 | `Density` Default \| Compact × `Tone`. `Close` default **true**. Текст `phVal` | overlay, 338, угол |
| `Banner` | 05 | `Tone`. `Close` default **false**. Текст `phVal` | поток Plate, один на страницу, 800 |
| `Event` | 05 | `State` Default \| Error. TEXT Name, date, time | лента / лог, не chrome страницы |
| `Graph_Tooltips` | 06 | осей нет | якорь серии графика |
| `Confirm` / `Confirm_Danger` | 07 | панель 452 + scrim сцены | модалка |
| Field Error | 02 | `State=Error` | слот поля |
| `Status` | 03 | `Type` | ячейка, карточка шкафа |
| `row.tone` | 06 | danger · warning · info · none | только `journal` |

`Tone` в коде: `info` · `success` · `warning` · `danger`. В макете Danger, не Error.
`Close` у toast и Banner — разные пропсы, не один ключ.

Иконка Feedback = глиф `Status` того же Type (`Icon/status-*` на доске **09**). Отдельных `Icon/danger` · `Icon/info` · `Icon/success` на доске **05** нет. Не `Icon/warning`.
Линия снизу = `color/status/*`. Заливка `color/bg/*-subtle`. Не бренд.

---

## 4. Toast — `Notification`

Ставят после действия оператора или короткого фона («команда ушла»).

| | Правило |
|---|---|
| Слой | overlay. Экран живой |
| Стопка | несколько. Новый не затирает Banner |
| Close | default on. Таймер ~7 с в **коде**, если нет действия |
| Density Default | несколько строк |
| Density Compact | одна полоса |
| Success | только факт «сделано» |
| Danger | сбой действия, можно закрыть и повторить |
| Нельзя | блокирующая авария; ошибка поля; строка журнала; hover графика |

Одновременно с модалкой toast уходит **под** scrim. Критичное — модалка, не второй toast.

---

## 5. Banner

Состояние поверхности, пока его не снимут.

| | Правило |
|---|---|
| Сколько | **один** на страницу (Plate). Не стопка |
| Где | под `Header_screen`, над таблицей / картой / формой |
| Close | default off. `true` только если можно игнорировать |
| Danger | без крестика, пока канал / шкаф не восстановили |
| Info / Success | close можно |
| Нельзя | вместо Field Error; вместо `Event`; вместо `row.tone`; два Banner |

В коде допустимы `title` + `message`. Кит рисует один блок `phVal`.

---

## 6. Event, журнал, Status

| Компонент | Когда | Не когда |
|---|---|---|
| `Event` | элемент ленты: текст + дата + время | page chrome, форма, toast |
| `row.tone` | вся строка журнала одного типа | matrix (там `Status` на ячейке) |
| `Status` | живой параметр объекта | команда (это `Toggle_item`); сообщение экрана (Banner) |

`Event` State=Error — красная **карточка лога**, не Banner. Banner не получает дату.

---

## 7. Confirm

| | `Confirm` | `Confirm_Danger` |
|---|---|---|
| Когда | обратимый вопрос | необратимое / авария, без ответа нельзя |
| Закрытие | кнопки или scrim | **только кнопки** |
| Scrim | сцена, `color/bg/overlay`. Не внутри панели | то же |

Не дублировать Confirm тостом «вы уверены?». Не ставить Banner вместо модалки, если фокус должен быть пойман.

---

## 8. CSS

```css
.toast,
.banner {
  border-radius: 0;
}

.toast { width: 338px; }
.banner { width: 100%; max-width: 800px; }

.feedback[data-tone="warning"] { background: var(--color-bg-warning-subtle); }
.feedback[data-tone="success"] { background: var(--color-bg-success-subtle); }
.feedback[data-tone="danger"] { background: var(--color-bg-danger-subtle); }
.feedback[data-tone="info"] { background: var(--color-bg-info-subtle); }
```

Линия снизу: `border-bottom: 2px solid var(--color-status-*);`.

---

## 9. Нельзя

| Нельзя | Ставить |
|---|---|
| `Event` как Banner | `Banner` |
| Banner стопкой | один Banner или toast |
| Toast на аварию шкафа | `Confirm_Danger` или Banner danger без close |
| Banner вместо ошибки инпута | Field Error |
| `Status` вместо Banner | Banner — экран, Status — объект |
| `row.tone` на matrix | `Status` в ячейке |
| `Graph_Tooltips` как Feedback | оставить на графике |
| Alert / Callout / upsell | Confirm, helper, текст Slot |
| Progress bar осью тоста | таймер в коде |
| `Icon/warning` на success | `Icon/status-*` |
| Бренд на заливке | `*-subtle` + `status/*` |
