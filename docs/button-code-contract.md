# Button ASUNO — контракт для кода

Источник: дизайн-система **DS_Test**, доска **01 Button**, октябрь 2026.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**. Радиус **0**.

Типы: [`button-code-contract.ts`](./button-code-contract.ts).
Ссылки: доска **04**, не `Button_Text`. Оверлей: [`overlay-code-contract.md`](./overlay-code-contract.md).

---

## 1. Главное

- Смысл × размер × состояние. Размер — **отдельный сет** `S` / `M` / `L`, не ось и не новая кнопка на экран.
- Семейства: `Primary`, `Secondary`, `Text`, `Danger`, `Danger_ghost`. Плюс `Button_icon`, `Button_arrow`, `Button_windows`.
- `Danger_ghost` — тихий destructive. Те же состояния, что у `Danger`. В оглавлении Index он назван.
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

`Plast` на этой доске — пластина, не кнопка. Состояния только Default / Hover.

---

## 3. Состав

| Сет | State | Слоты |
|---|---|---|
| Primary, Text, Danger, Danger_ghost | Default · Hover · Focus · Disabled · Pressed · Loading | `Название`, BOOLEAN `Icon`, INSTANCE_SWAP `Icon 2` |
| Secondary | те же | плюс BOOLEAN `Text` — подпись можно скрыть |
| `Button_icon` | те же | INSTANCE_SWAP `Icon` |
| `Button_arrow` | Default · Hover · Pressed · Focus · Disabled. Loading нет | `Type` Left · Right · Up · Down |
| `Button_windows` | Default · Hover · Focus · Pressed · Disabled. Loading нет | иконка окна |

`Button_Primary_M` в ките высотой **34**.

---

## 4. Нельзя

| Нельзя | Почему |
|---|---|
| Новая кнопка на каждый экран | Берётся семейство и размер |
| Ось Size внутри одного сета | В Pixso размер — имя сета |
| `Active` на кнопке | Это `Pressed`. `Active` — лист дерева и пункт `Menu_list_item` |
| Read-only | Кнопку, которую нельзя нажать, рисуют `Disabled` |
| `Button_Text` как ссылка | Ссылка — `Link_*` · 04 |
| Loading на стрелке и window | Эти сеты без Loading |
