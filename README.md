# SaveUpStud

Приложение для абитуриентов и студентов Казахстана: подбор образовательных программ по баллам ЕНТ, планирование месячного бюджета и сравнение городов.

> Статус: внутренняя часть работает на https://saveupstud.vercel.app. Supabase подключён. Данные не выдумываются: баллы, вузы, магазины, цены, бенчмарки и рецепты берутся только из файлов в `data/` и таблиц базы. Интерфейс доступен на русском и казахском.

## Модули

- **A. Подбор по баллам ЕНТ** — группы образовательных программ и вузы с минимальным баллом получивших грант, метки «Выше / Близко / Ниже».
- **B. Бюджет студента** — категории трат, магазины и цены выбранного города, история цен, корзина, советы по экономии, рацион питания.
- **C. Сравнение городов** — типовой месячный бюджет по городам.

## Стек

Next.js (App Router), TypeScript (strict), Tailwind CSS, pnpm, Node LTS, Supabase (Postgres), Zod, Vitest, Testing Library, Playwright + axe, ESLint, Prettier, Husky + lint-staged, GitHub Actions.

## Структура

```
src/app/                  маршруты
src/components/ui/        базовые компоненты
src/features/admission/   подбор по баллам
src/features/budget/      бюджет, корзина, советы
src/features/food/        рацион питания
src/features/cities/      сравнение городов
src/features/favorites/   избранное
src/lib/{db,format,validation,config}/
src/messages/ru.json      интерфейсные тексты на русском
src/messages/kk.json      интерфейсные тексты на казахском
src/styles/tokens.css     дизайн-токены
supabase/migrations/      SQL-миграции
scripts/                  импорт и проверка данных
data/                     CSV
docs/                     документация
tests/{unit,e2e}/         тесты
```

## Команды

```bash
pnpm install          # установка зависимостей и хуков Husky
pnpm dev              # локальный сервер http://localhost:3000
pnpm lint             # ESLint
pnpm lint:fix         # ESLint с автоисправлением
pnpm typecheck        # TypeScript strict
pnpm format           # Prettier (перезаписать файлы)
pnpm format:check     # Prettier (проверка)
pnpm test             # юнит-тесты
pnpm e2e              # Playwright + axe
pnpm build            # production-сборка
pnpm data:validate    # проверка CSV без базы
```

Pre-commit хук запускает `lint-staged` и `typecheck`.

## Переменные окружения

Шаблон — в `.env.example`. В приложении используется только публичный ключ Supabase (`sb_publishable_...`, старый anon-ключ тоже поддерживается). Секретный ключ (`sb_secret_...`) и пароль БД нужны только локальным скриптам и **никогда** не попадают в окружение хостинга.

| Переменная                             | Назначение                                                 |
| -------------------------------------- | ---------------------------------------------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | URL проекта Supabase                                       |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | публичный ключ (можно `..._ANON_KEY`)                      |
| `SUPABASE_SECRET_KEY`                  | секретный ключ для скриптов (можно `..._SERVICE_ROLE_KEY`) |
| `DATABASE_URL`                         | строка подключения session pooler                          |
| `NEXT_PUBLIC_SITE_URL`                 | канонический адрес сайта                                   |
| `NEXT_PUBLIC_SHOW_DEMO`                | показ демо-данных (по умолчанию `false`)                   |
| `FEATURE_SUBJECT_FILTER`               | фильтр по профильным предметам (выключен)                  |

## Данные

`data/grant_scores_all.csv` загружен (1816 строк, 84 вуза, 106 ГОП, 2026 год). В репозитории также есть `data/prices.csv`, `data/stores.csv`, `data/items.csv`, `data/benchmarks.csv`, `data/recipes.csv` и `data/recipe_items.csv`. Проверка целостности: `pnpm data:validate`. Импорт в Supabase: `pnpm data:import:grants`, `pnpm data:import:prices`, `pnpm data:import:benchmarks`, `pnpm data:import:recipes` (нужен локальный `.env` с service-role ключом). Подробности в `docs/DATA.md`.

## Авторство и лицензия

Автор: Amir Aitkhozhin, 2026. Лицензия: MIT (см. `LICENSE`, `package.json`, `CITATION.cff`). Решения, принятые при реализации, записаны в `docs/DECISIONS.md`.
