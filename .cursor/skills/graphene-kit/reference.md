# Порядок и источники

## Страницы файла

Одна доска за раз. Archive, Cover, Prod, UX, Domain — не кит.

1. 01 Button и 09 Icons
2. 02 Field
3. 03 Selection
4. 04 Navigation
5. 05 Feedback
6. 06 Data
7. 07 Overlay
8. 08 Marker
9. 10 Slider, 11 Divider, 12 DatePicker
10. 13 Tree
11. 14 App_shell и 15 Login

## Что повторяют лидеры

Порядок один: источник решений → фундамент (цвет, шкала, текстовые стили) → компонент потребляет фундамент → витрина готового → контроль до следующего.

| Система | Порядок | Взять | Не брать |
|---|---|---|---|
| [Carbon](https://carbondesignsystem.com/elements/color/tokens/) | Elements раньше Components. Цвет — роль (`$background-brand`), не hex. [Тип](https://carbondesignsystem.com/elements/typography/overview/) — связка размера, веса и интервала | Ролевые токены и готовый текстовый стиль | Синий акцент, радиусы, высоты строк |
| [Primer](https://primer.style/product/getting-started/) | Primitives, затем продукт. Доступность с первой версии, плотный рабочий UI | Связность и a11y в v1 | Скин GitHub |
| [Spectrum](https://react-spectrum.adobe.com/react-spectrum/getting-started.html) | Сначала Provider с темой, потом компоненты. Клавиатура и имя сразу | Одна тема, типы, клавиатура с начала | Акцент, радиусы, высоты |
| Fluent 2 | Токены, затем стили, затем компоненты | Компонент не собирает шрифт из разовых свойств | Плотность и цвет Fluent |

Сверка оси — skill `compare-design-systems`: композиция, клик, состояния. Не визуальный скин.
