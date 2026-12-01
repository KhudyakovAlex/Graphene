---
name: graphene-kit
description: >-
  Transfers the DS_Graphene kit from Pixso into the Vue library and checks the
  result before the next family starts. Covers tokens, text styles, icons,
  component anatomy, interaction, and the showcase. Use when syncing Pixso,
  adding or correcting a Graphene component, tokens, текстовые стили,
  интерактивность, витрину, or when the user asks to continue the kit.
---

# Перенос кита Graphene

Источник визуальных решений — только файл Pixso `DS_Graphene`. Код потребляет файл. Следующее семейство не начинается, пока текущее не прошло контроль.

Порядок страниц и что брать у других систем: [reference.md](reference.md).

## Последовательность

Не переставлять шаги. На спорной оси клика или состояний свериться с 2–4 системами из `compare-design-systems` и только потом писать код. Скин чужих систем не копировать.

1. **Файл.** Открыть только названную владельцем страницу `DS_Graphene`. Другие файлы Pixso не читать.
2. **Токены.** Сверить переменные с `code.WEB` с `src/tokens/`: выгрузка `scripts/pixso-dump-variables.js` через `eval_script` → `.pixso-temp/variables.json`, затем `npm run check:tokens`. Не создавать и не перепривязывать semantic tokens. Число без переменной остаётся в стиле или компоненте и помечается, откуда оно в файле.
3. **Текстовые стили.** Локальные text styles файла — классы в `src/styles/text.css`. Имя: `Body/M` → `g-text-body-m`. Размер ссылается на токен шкалы, только если токен называется так же. Совпадение чисел не повод связать `Button/S` с `body-m`. Цвет в текстовый стиль не входит.
4. **Иконки.** Глиф из мастера `09 Icons`. Заливка `currentColor`, не белый из мастера. Исключение — цветные `Icon/status-*`: слои с токенами, см. `docs/icons-code-contract.md`.
5. **Семейство.** Смысл × размер × состояние, слоты, что интерактивно. Размер — отдельный сет, не ось внутри одного сета. Публичные имена — смысл и размер, не внутренние id Pixso.
6. **Код.** Компонент берёт цвет из `--color-*`, отступы из `--space-*`, текст из класса стиля. `hover` / `focus` / `pressed` / `disabled` — CSS и нативный контрол. Проп — только состояние данных. Если у заливки `paint.opacity` равна альфе привязанной переменной в текущем режиме — это сама переменная, а не отдельная непрозрачность; расхождение только при `node.opacity ≠ 1` или при `paint.opacity`, которой нет в переменной.
7. **Витрина.** Одна доска текущего семейства. Колонка с `data-state` заморожена: курсор не добавляет второе состояние.
8. **Контроль.** Пройти список ниже. Провал — править этот шаг, не открывать следующую страницу.

## Интерактивность

Первое совпадение задаёт заливку: `disabled` → `loading` → `pressed` → `hover` → `default`.

`disabled` и `loading` не принимают клик, Tab, hover, pressed, focus. У loading свой вид и только спиннер, не серый disabled.

Пока контрол зажат, виден только pressed. После отпускания при курсоре на контроле снова hover.

Focus — рамка отдельным слоем: 2px снаружи, зазор 1px до фона, `color/border/focus`. Может стоять вместе с default, hover и pressed. На disabled и loading рамки нет.

Кнопки: [docs/button-code-contract.md](../../../docs/button-code-contract.md). У стрелки и window нет loading. У кнопки нет read-only и нет имени Active.

## Контроль

- [ ] Страница файла одна, семейство одно.
- [ ] В `src/tokens/` нет переменных, которых нет в `code.WEB` — `npm run check:tokens` с выгрузкой проходит.
- [ ] Текст компонента несёт класс `g-text-*` того стиля, который висит на узле в файле.
- [ ] В `src/styles/components.css` и `src/components/` нет своего `font-size`, `font-weight`, `font-family` у текста, у которого есть стиль.
- [ ] Цвет и отступ — `var(--color-*)` и `var(--space-*)`, кроме числа, которого нет в шкале и которое снято с файла.
- [ ] Disabled и loading не красятся от `:hover` / `:active` / `:focus-visible`.
- [ ] Pressed не получает вид hover.
- [ ] Витрина не показывает семейства, которых ещё нет на текущей доске.
- [ ] `OLD_VERSION/` не импортирован и не скопирован.
- [ ] Публичный вход не тянет внутренние файлы из `src/` мимо barrel. Vue не в bundle библиотеки.

## Чего не делать

Не выдумывать компонент, токен, текстовый стиль или пару состояний. Не ставить commit, tag и публикацию без просьбы владельца. Не смешивать `dist/` библиотеки и витрины. Не включать `.pixso-temp/` в изменения.
