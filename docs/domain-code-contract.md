# Domain ASUNO — продуктовая доска

Источник: **DS_Graphene**, страница **Domain**. Это не страница кита: она стоит рядом с Prod и UX.
Шрифт: **IBM Plex Sans**. Сетка: **4 px**.

Типы: [`domain-code-contract.ts`](./domain-code-contract.ts).
Пин карты: [`marker-code-contract.md`](./marker-code-contract.md) · **08**.
Лог: [`feedback-code-contract.md`](./feedback-code-contract.md) · `Event` на **05**.
Факт объекта: [`selection-code-contract.md`](./selection-code-contract.md) · `Status` на **03**.
Дата: [`shell-menu-contract.md`](./shell-menu-contract.md) §8 · доска **12**.

---

## 1. Главное

- Страница **Domain** собирает экраны АСУНО. В пакет `@graphene/core` она не входит.
- `Map_view`, `SHUNO_panel`, `indicator_*` и контактор остаются на этой доске.
- `Marker` — атом кита на **08**. `Event` — атом кита на **05**. `Status` — атом кита на **03**.
- Лампа шкафа ≠ `Status` в таблице, ≠ Banner, ≠ `Value_indicator` на **10**.
- Контактор — схемный узел, не кнопка.

---

## 2. Куда смотреть

Первое «да» побеждает.

| # | Вопрос | Да → |
|---|---|---|
| 1 | Hover значения на графике | `Graph_Tooltips` · 06 |
| 2 | Карточка лога с датой и временем | `Event` · 05 |
| 3 | Пин на карте | `Marker` · 08 |
| 4 | Экран карты | `Map_view` на **Domain**. GIS-снимок не компонент |
| 5 | Карточка шкафа | `SHUNO_panel` на **Domain** |
| 6 | Лампа дверь / пожар / связь | `indicator_*` на **Domain** |
| 7 | Диапазон на несколько месяцев | `Calendar Card` · 12 |
| 8 | Дата в поле формы | `DatePicker` · 12 |

`SHUNO_panel` собирает лампы, `Label_S` Hand/Astro (режим, не Status), `Status` и `Property_list`.

---

## 3. Лампы шкафа

| Компонент на Domain | On | Off |
|---|---|---|
| `indicator_Door_opening_sensor` | warning | выкл |
| `indicator_Fire_sensor` | danger | выкл |
| `indicator_connection` | success | выкл |

Лампа на карте «включен» — только `color/domain/light-on`. Не в nav и не в table.
`Label_S` Hand/Astro — режим, не Status.
