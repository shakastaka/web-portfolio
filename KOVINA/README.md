# KOVINA v1.1

Демонстрационный сайт вымышленного словенского производителя металлоконструкций. Интерфейс и экспорт заявки написаны на словенском языке.

## Локальный запуск

Откройте `index.html` в браузере. Сборка, установка пакетов и подключение к интернету не требуются.

Для просмотра через локальный HTTP запустите в папке проекта:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Откройте `http://127.0.0.1:8000/`. Для GitHub Pages можно использовать корень ветки или указанный корень публикации. Все пути к ресурсам относительные, файл `.nojekyll` отключает обработку Jekyll.

## Файлы

| Файл | Назначение |
| --- | --- |
| `index.html` | Содержание, навигация, услуги, галерея, форма, процесс, FAQ и контактный раздел |
| `styles.css` | Компоновка, адаптивность, состояния элементов и режим уменьшенного движения |
| `script.js` | Мобильное меню, выбор услуги, галерея, конфигуратор, предпросмотр снимков и экспорт TXT |
| `assets/` | Пять сжатых JPEG и SVG-иконка сайта |
| `.nojekyll` | Настройка статической публикации для GitHub Pages |
| `QA.md` | Проверенные браузеры, размеры экрана, сценарии и ограничения |

## Что нового

- В разделе Storitve можно выбрать услугу мышью, клавиатурой или касанием. На смартфоне большая фотография размещается под выбранной услугой.
- Первый шаг конфигуратора использует фотокарточки. Сводка показывает фотографию выбранного типа и обновляется по мере заполнения формы.
- На шаге Dodatne želje можно выбрать несколько локальных фотографий места монтажа, просмотреть и удалить каждую из них. Предпросмотр зависит от форматов, поддерживаемых браузером.
- На телефоне сводка находится под формой. На планшетах и компьютерах форма и сводка расположены в две колонки.

Данные формы и снимки доступны в памяти открытой страницы. Перезагрузка очищает их. Кнопка экспорта формирует локальный UTF-8 TXT с параметрами заявки. Фотографии и их имена в TXT не включаются. Для формы и предпросмотра не используются сетевые запросы, хранилища браузера или аналитика.

## Происхождение изображений

Для проекта не удалось подобрать цельную серию реальных архитектурных фотографий нужной тематики с подтверждённым правом использования. Все пять изображений созданы встроенным инструментом OpenAI ImageGen по текстовым запросам без сторонних фото. Галерея обозначает эти материалы как иллюстрации возможных исполнений.

Изображения предоставлены как результат генерации для этого проекта. Сторонняя фотолицензия не применяется. Положения о правах на результаты и применимые условия описаны у поставщика. [Условия OpenAI для Европы, раздел Content](https://openai.com/policies/eu-terms-of-use/#content).

В начале каждого запроса использовано `Photorealistic architectural photography for KOVINA metalwork demonstrator.` В конце — `European architecture magazine, authentic construction details, neutral muted graphite, warm stone, quiet soft natural daylight, clean precise framing, subtle real-world textures. No people, lettering, signage, logos, text, watermarks or layout. One photograph only.`

| Файл | Сцена в запросе |
| --- | --- |
| `assets/hero.jpg` | Very wide landscape editorial hero. Low oblique angle under a broad cantilevered matte anthracite steel carport spanning diagonally upper center, its graphite rectangular columns and ribs prominent on the right, with a modern Slovenian house of board-formed warm grey concrete and honey oak cladding, pale cloudy sky, pale paved forecourt, distant hills. Architecture fills the frame, calm left quarter. |
| `assets/canopy.jpg` | Landscape architectural editorial photo of a slim freestanding graphite steel double carport beside a contemporary Slovenian white plaster and timber home, showing thin roof edge, rectangular columns and clean pavers on a bright overcast day. Full construction visible. |
| `assets/fence.jpg` | Landscape architectural editorial close-mid photo of dark matte steel vertical bar fencing and its evenly spaced steel balusters atop a low cast-concrete plinth, bordering Mediterranean grasses outside a contemporary Slovenian house. Show the top, footing and surroundings. |
| `assets/gate.jpg` | Landscape editorial architecture photo, full frontal view of a contemporary anthracite horizontal slatted sliding driveway gate suspended on a steel frame between low warm concrete walls, gravel and ornamental grasses, modern residence behind it in Slovenia. |
| `assets/frame.jpg` | Landscape editorial architecture photo of an exterior black galvanized steel staircase and landing with steel mesh guardrail, attached to a contemporary light raw-concrete workshop in Slovenia. Carefully resolved visible steel stringers and connections. |
