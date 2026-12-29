# Чек-лист релиза

## Перед выкладкой

- [ ] `pnpm install --frozen-lockfile` — lockfile зафиксирован.
- [ ] `pnpm lint`, `pnpm typecheck`, `pnpm format:check` — без ошибок.
- [ ] `pnpm test` — все юнит-тесты зелёные.
- [ ] `pnpm e2e` — сценарии на mobile и desktop, axe без serious/critical.
- [ ] `pnpm data:validate` — целостность CSV.
- [ ] `pnpm build` — production-сборка проходит.
- [ ] `pnpm audit` — нет уязвимостей уровня high/critical.
- [ ] `pnpm secrets:check` и gitleaks — секреты не попали в репозиторий.
- [ ] `pnpm db:check` — у anon/authenticated только SELECT.
- [ ] `pnpm lighthouse` — performance ≥ 90, accessibility ≥ 95, SEO ≥ 90, best practices ≥ 95.

## Окружение хостинга (Vercel/Netlify)

Только публичные переменные:

```
NEXT_PUBLIC_SUPABASE_URL
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
NEXT_PUBLIC_SITE_URL
NEXT_PUBLIC_SHOW_DEMO=false
FEATURE_SUBJECT_FILTER=false
```

**Запрещено** добавлять в окружение хостинга `SUPABASE_SECRET_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL`, пароль БД. Запрещены и любые секреты с префиксом `NEXT_PUBLIC_`.

## Проверка на preview-деплое

- [ ] Заголовки безопасности из `docs/SECURITY.md` присутствуют.
- [ ] CSP не блокирует скрипты приложения (консоль без ошибок).
- [ ] Обычный трафик не получает 429; при превышении лимита ответ 429 без персональных данных в логе.
- [ ] `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` отвечают 200.
- [ ] `/privacy`, `/disclaimer` содержат актуальный контакт.
- [ ] Демо-плашки отсутствуют при `NEXT_PUBLIC_SHOW_DEMO=false`.

## После выкладки

- [ ] Проверить `/api/health` (если добавлен) или главную страницу.
- [ ] Проверить, что в логах нет ключей и персональных данных.
- [ ] Ветка `main` защищена: merge только при зелёном CI.

## Отдельные решения заказчика

- [ ] Юридическая проверка текстов `/privacy` и `/disclaimer`.
- [ ] Решение о подключении домена и Cloudflare.
- [ ] Решение о мониторинге (только бесплатный и без персональных данных).
- [ ] Отдельный промп на дизайн и анимации (после фазы 6).
