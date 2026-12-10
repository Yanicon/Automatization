# Файлы проекта PAIT Lab

- `pait-lab-site.zip` — готовая продакшен-сборка сайта (статика).
  Подходит для быстрой публикации: Netlify Drop, Cloudflare Pages,
  Vercel, любой файловый хостинг. Распаковать и загрузить папку целиком.
- `Automatization.bundle` — git-bundle со всей историей (git clone из него).
- `Automatization.zip` — исходники проекта без зависимостей.

## Как опубликовать и поделиться с коллегами

### Вариант 1. GitHub Pages (рекомендуется, навсегда)
1. Распакуйте `Automatization.zip` (или склонируйте из bundle:
   `git clone Automatization.bundle repo`) и запушьте в свой
   репозиторий `Yanicon/Automatization` ветку `main`.
2. В репозитории: Settings → Pages → Source: **GitHub Actions**.
3. Workflow `.github/workflows/deploy-pages.yml` соберёт и опубликует
   сайт сам: `https://yanicon.github.io/Automatization/`.

### Вариант 2. Netlify Drop (2 минуты, без настройки)
1. Откройте https://app.netlify.com/drop
2. Перетащите распакованную папку из `pait-lab-site.zip`.
3. Получите ссылку вида `https://<имя>.netlify.app`.

### Вариант 3. Cloudflare Pages / Vercel
Создайте проект из GitHub-репозитория: build command `bun run build`
(в папке motion-lab), output `motion-lab/dist`.

Сборка использует относительные пути — работает в корне домена
и в подкаталоге.
