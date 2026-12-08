# KOVINA v2

Демонстрационный сайт вымышленного словенского производителя металлоконструкций. Интерфейс и экспорт заявки написаны на словенском языке.

## Локальный запуск

Откройте `index.html` в браузере. Сборка, установка пакетов и подключение к интернету не требуются.

Для проверки маршрута GitHub Pages запустите сервер из папки, содержащей `web-portfolio`, либо распакуйте архив в локальную папку `web-portfolio` и запустите сервер из её родителя:

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Откройте `http://127.0.0.1:8000/web-portfolio/KOVINA/`. Ресурсы подключены относительными путями. Файл `.nojekyll` хранится рядом с сайтом. Публикация не выполнялась.

## Файлы

| Файл | Назначение |
| --- | --- |
| `index.html` | Содержание, навигация, услуги, галерея, форма, процесс, FAQ и контактный раздел |
| `styles.css` | Компоновка, адаптивность, состояния элементов и режим уменьшенного движения |
| `script.js` | Навигация, галерея, состояние конфигуратора, локальные фото, спецификация и экспорт |
| `drawing.js` | Общий механизм параметрической SVG-схемы для четырёх типов |
| `assets/` | Пять сжатых JPEG и SVG-иконка сайта |
| `.nojekyll` | Настройка статической публикации для GitHub Pages |

## Что нового

- Из категории услуг можно перейти к размерам нужного типа конструкции. Предпросмотр на первом экране использует ту же модель, что и конфигуратор.
- Семь шагов сохраняют ввод при возврате назад. Геометрия обновляется при изменении мер и комплектации. Доступность RAL, опор и дополнительных элементов зависит от выбранного материала, покрытия и типа.
- Настройки конструкции сохраняются в `localStorage`. Контакты, заметки и фотографии остаются в открытой вкладке. Можно скачать заявку в TXT.
- Спецификация включает текущую схему и дату. Доступны копирование текста, скачивание SVG, печать и сохранение PDF через браузер. Схема ориентировочная и не подтверждает расчёт прочности или безопасность конструкции.

В TXT включаются параметры заявки и введённые контактные данные. Фотографии и их имена в файл не входят. Сайт не отправляет данные и не использует аналитику.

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
