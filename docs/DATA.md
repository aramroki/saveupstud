# Данные

Приложение не генерирует данные самостоятельно. Все баллы, вузы, магазины, цены и рецепты приходят из файлов каталога `data/` и загружаются в Supabase локальными скриптами с service-role ключом.

## Источники

- **Баллы грантов:** `data/grant_scores_all.csv`. Источник в строках — `gov.kz: Список обладателей образовательных грантов на 2026-2027 уч. год (общий конкурс), опубл. 07.08.2026`. Файл предоставляется заказчиком, в репозиторий скопирован без изменений.
- **Цены и магазины:** поставляются отдельно в формате ниже. Пока файлов нет, модуль бюджета показывает пустое состояние.
- **Рецепты:** поставляются отдельно; формат зафиксирован ниже.

Файл `grant_min_scores_2026.csv` (если он есть рядом) имеет другие заголовки и иную семантику; без официального соответствия он **не импортируется**.

## Форматы файлов

### `grant_scores_all.csv`

Колонки: `university, university_code, gop_code, gop_name, year, study_form, quota, min_score, grants_count, source`.

- `study_form`: `очная полная` или `очная сокращенная`.
- `quota`: `общий конкурс` или `сельская квота`.
- `min_score`: целое 0–140; `grants_count`: целое ≥ 0.
- `source`: обязателен.
- Коды вузов `111` и `529` сохраняются как `Код 111 (название уточняется)` / `Код 529 (название уточняется)`; скрипт выводит предупреждение.

### `benchmarks.csv`

Колонки: `city, category, name, unit, value_kzt, price_date, source_label, source_url`.

- `value_kzt` > 0; `price_date` в формате `YYYY-MM-DD`, не в будущем.
- `source_label` и `source_url` обязательны по смыслу проверки источника; отсутствующие значения не заполняются средними.
- Категории совпадают со схемой трат: `housing`, `utilities`, `transport`, `communication` и др.
- Общежитие хранится отдельной строкой жилья и не суммируется с арендой 1-комнатной квартиры.
- Импорт: `pnpm data:import:benchmarks` (создаёт города по `city` и делает upsert в `benchmarks`). На проде импорт выполняется вручную после merge.

### `prices.csv`

Колонки: `city, store, store_category, item, item_category, unit, price_kzt, date, source_label, source_url`.

- `price_kzt` > 0; `date` в формате `YYYY-MM-DD`, не в будущем.
- `source_label` обязателен; дубли `(item, store, date)` отклоняются.
- Категории — из списка `food, housing, utilities, transport, communication, education, clothes, health, entertainment, other`.

### `stores.csv` и `items.csv` (справочники для проверки сирот)

- `stores.csv`: `city, name, category`.
- `items.csv`: `item, unit`.

### `recipes.csv` и `recipe_items.csv`

- `recipes.csv`: `name, meal_type, diet_tags, equipment, prep_minutes, is_demo`. `meal_type` — `breakfast|lunch|dinner|snack`; списки через запятую.
- `recipe_items.csv`: `recipe_name, item_name, qty_per_serving, unit`. Ссылки на несуществующие позиции отклоняются.

## Порядок обновления данных

1. Положить исходные CSV в `data/` (без выдумывания отсутствующих значений).
2. `pnpm data:validate` — проверка целостности без подключения к БД.
3. Применить миграции из `supabase/migrations/`: `pnpm db:migrate` (нужен `DATABASE_URL`) или вручную через SQL-редактор в порядке имён файлов.
4. Заполнить локальный `.env` по `.env.example` (только для скриптов!).
5. `pnpm data:import:grants`, при наличии файлов `pnpm data:import:prices`, `pnpm data:import:benchmarks`, `pnpm data:import:recipes`.
6. `pnpm db:check` — проверка RLS и прав (нужен `DATABASE_URL`).
7. Убедиться, что демо-данные выключены: `NEXT_PUBLIC_SHOW_DEMO=false`.

Импорт идемпотентен: повторный запуск обновляет существующие записи через `upsert`.

## Автоматический сбор цен Magnum

`pnpm prices:collect` ходит в открытое API Magnum (`magnum.kz:1337/api/products`), строгим поиском по группам выбирает самую дешёвую подходящую позицию на город, пропускает истёкшие акции и переписывает строки магазина Magnum в `data/prices.csv` (строки Kaspi не трогает), затем пересобирает `items.csv`/`stores.csv`. Режимы: `--dry-run` — только отчёт; `--import` — дополнительно `data:validate` + `data:import:prices` в Supabase (нужен локальный `.env` с service-role ключом). По расписанию (понедельник 03:00 UTC) тот же сбор запускает GitHub Actions и коммитит обновлённые CSV в `main`; импорт в боевую БД выполнять вручную со своей машины.

## Проверки целостности

`pnpm data:validate` проверяет:

- дубликаты ключей (годы/квоты/формы для грантов, `item+store+date` для цен);
- сироты (ссылки на неизвестные города, магазины, позиции и рецепты — если справочники загружены);
- отсутствие источника;
- цены старше 90 дней;
- бенчмарки старше 90 дней (предупреждение, не ошибка: `data:validate` остаётся зелёным, если нет других ошибок);
- статистические выбросы цены внутри одной позиции (метод IQR, от 5 наблюдений).

При наличии ошибок команда завершается кодом 1 и CI падает.

## Резервные копии

Экспорт таблиц в CSV (`pnpm data:export`) и порядок восстановления будут добавлены на этапе настройки окружения. Пока для восстановления используются исходные CSV и повторный импорт.
