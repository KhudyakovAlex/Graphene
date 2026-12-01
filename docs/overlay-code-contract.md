# Overlay ASUNO — контракт для кода

Источник: дизайн-система **DS_Graphene**, доска **07 Overlay**, сентябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус панели, Popover, Ctx_Option и AI_Option_Menu — **radius/control**. Панель **452**.

Типы: [`overlay-code-contract.ts`](./overlay-code-contract.ts).
Feedback (toast / Banner): [`feedback-code-contract.md`](./feedback-code-contract.md).
Оболочка / Login: [`shell-menu-contract.md`](./shell-menu-contract.md).
Таблицы / `Column_settings`: [`table-code-contract.md`](./table-code-contract.md).

---

## 1. Главное

- Popover ≠ Dialog ≠ Confirm ≠ Form. Toast — 05. Login — 15.
- Scrim — слой **сцены**, `color/bg/overlay`, не внутри панели.
- Одна ширина панели: **452**. Не Carbon xs/s/m/l.

---

## 2. Когда какой

Спрашивают по порядку. Первое «да» побеждает.

| # | Вопрос | Да → | Нет → дальше |
|---|---|---|---|
| 1 | Hover значения на графике | `Graph_Tooltips` · 06 | |
| 2 | Короткая подсказка у контрола | `title` / CSS tooltip. Атома на 07 нет | |
| 3 | Панель у якоря, страница живая | `Popover` | |
| 4 | Фильтр / сорт / hide колонки | `Column_settings` · 06 | |
| 5 | Календарь у поля | `DatePicker` · 12 | |
| 6 | Нужны поля и «Сохранить» | `Form` + scrim | |
| 7 | Обратимый вопрос, без полей | `Confirm` | |
| 8 | Необратимое / авария шкафа | `Confirm_Danger` | |
| 9 | Инфо или задача без формы | `Dialog` | |

Вход в систему — `Login_form` · 15, не Overlay.
Ответ на команду — `Notification` · 05, не Dialog.

### Сценарии

| Ситуация | Компонент | Почему не сосед |
|---|---|---|
| Подтвердить «Сохранить настройки?» | `Confirm` | Не toast. Не Form, если полей нет |
| Удалить объект / отключить шкаф | `Confirm_Danger` | Не Confirm: scrim и крестик не закрывают |
| Короткая форма имени | `Form` | Не Dialog: есть поля. Не страница Settings |
| Справка «что делает режим» | `Dialog` | Не Banner: нужен фокус. Не Popover, если блок |
| Меню у кнопки, страница живая | `Popover` | Без scrim. Не Dialog |
| Фильтр колонки журнала | `Column_settings` | Не Popover-сет. Ширина = `th` |
| КВт на графике | `Graph_Tooltips` | Не Tooltip 07, атома нет |
| Вход | `Login_form` | Не Dialog, не App_shell |

---

## 3. Что ставить

| Компонент | Scrim | Close (X) | Закрытие |
|---|---|---|---|
| `Popover` | нет | по слоту Header | клик вне / Esc / кнопка |
| `Dialog` | сцена | default **true** | кнопки, X, scrim, Esc |
| `Confirm` | сцена | default **true** | кнопки, X, scrim, Esc |
| `Confirm_Danger` | сцена | default **false** | **только кнопки** |
| `Form` | сцена | default **true** | кнопки, X; scrim — если нет грязной формы |
| `Column_settings` | нет | нет | курсор / Esc |
| `DatePicker` панель | нет | — | как Popover |

Панель: `color/bg/surface-overlay`, ширина **452**, по центру. Popover: `color/bg/surface-raised`.
`Confirm_Danger` — `Button_Danger` на Action. Не красить всю панель danger.

Слоты панели (клон, ключи общие): TEXT `Title#510:1`, `Body#510:2`; BOOLEAN `Close#510:3`, `Cancel#510:4`, `Action#510:5`. Дефолт Close у Danger **свой**, false.

---

## 4. Popover

`Header` × `Body` × `Actions`. Без scrim. Не Modal.

TEXT `Title#492:1`, `Body#492:9`. BOOLEAN `Button 2`, `Button 3`, `Icon layers`. INSTANCE_SWAP `Icon`.

Не заводить `Dropdown` как сет. Список команд — `Menu_list` / `Menu_list_item` внутри Popover или сам Popover.

### Ctx_Option и AI_Option_Menu

Пункт контекстного меню, не `Menu_list_item`. `State` Default · Active.

| Сет | Свойства |
|---|---|
| `Ctx_Option` | `Icon` и `Check` — INSTANCE_SWAP. `Title`, `Sub` — TEXT. `Check` только на Active |
| `AI_Option_Menu` | `Icon` — INSTANCE_SWAP. `Title` — TEXT |

---

## 5. Нельзя

| Нельзя | Почему |
|---|---|
| 4 размера Carbon | Одна 452. Длинное — страница, не XL modal |
| Passive / Acknowledgment modal | Banner · 05 или текст Slot |
| Progress modal | Мастер не wizard. Шаги — экраны App_shell |
| Side sheet / bottom sheet | Правая панель и Slot уже есть |
| Nested Dialog | Confirm не внутри Dialog. iX / Fluent запрещают |
| Non-blocking modal | Это Popover |
| Alert как атом | `Confirm` / `Confirm_Danger` |
| Login на 07 | Доска 15 |
| Graph_Tooltips как Tooltip 07 | Доска 06 |
| Scrim внутри панели | Сцена, `color/bg/overlay` |
| Крестик на Confirm_Danger | Решение только кнопкой |

---

## 6. CSS

```css
.overlay-scrim {
  position: fixed;
  inset: 0;
  background: var(--color-bg-overlay);
}

.overlay-panel {
  position: fixed;
  left: 50%;
  top: 50%;
  transform: translate(-50%, -50%);
  width: 452px;
  background: var(--color-bg-surface-overlay);
}
```
