<div align="center">

# РЕНТАЧКА

### Аренда автомобилей без очередей и скрытых платежей

Учебный проект: React-фронтенд с анимациями и REST API на FastAPI.

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=0b0b0b)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev/)
[![React Router](https://img.shields.io/badge/React_Router-7-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)](https://fastapi.tiangolo.com/)
[![SQLite](https://img.shields.io/badge/SQLite-003B57?logo=sqlite&logoColor=white)](https://sqlite.org/)

</div>

## Демо

- **Сайт:** https://alexeyu89.github.io/renta/
- **API и Swagger:** https://alexeyu89.alwaysdata.net/docs

Бэкенд работает на бесплатном Alwaysdata: SQLite лежит файлом на постоянном диске, поэтому брони не пропадают после перезапуска.

![Главная страница](docs/home.png)

## О проекте

**Рентачка** — сайт проката машин: каталог с фильтрами, страница автомобиля с расчётом стоимости и проверкой занятых дат, личный кабинет с бронями и админка.

Фронтенд написан на **React + Vite**, бэкенд — на **FastAPI + SQLite**. Проект учебный: упор сделан на интерфейс, анимации и понятную архитектуру, а не на продакшен-безопасность.

## Авторство

- **Бэкенд** — FastAPI, SQLite, авторизация, работа с машинами и бронями, проверка администратора — написан автором проекта вручную. Код бэкенда в этот репозиторий не входит.
- **Фронтенд** — React-приложение, вёрстка, анимации, страницы и админ-панель — написан ИИ-ассистентом. Автор ставил задачи, писал серверную часть и проверял результат.

## Возможности

- Анимированный лендинг: прелоадер, параллакс, кастомный курсор, индикатор прокрутки.
- Каталог: поиск по названию, фильтр по классу, сортировка по цене.
- Страница машины: SVG-иллюстрация, характеристики, выбор дат, расчёт стоимости, занятые периоды.
- Регистрация и вход через FastAPI, токен хранится в `localStorage`.
- «Мои брони»: список с сервера и отмена брони.
- Админка: добавление, редактирование и удаление машин.
- Админка: все брони с поиском по email, машине или номеру и отменой.
- Тёмная тема с жёлтым акцентом, адаптив под телефон.

## Скриншоты

| Каталог | Страница автомобиля |
| --- | --- |
| ![Каталог](docs/catalog.png) | ![Страница автомобиля](docs/car.png) |

| Админка: брони |
| --- |
| ![Админка: брони](docs/admin-bookings.png) |

## Документация

- Swagger-документация API: `http://127.0.0.1:8000/docs` (запускается вместе с бэкендом).
- Документация бэкенда: `backend/README.md` в локальной папке проекта.

## Стек

**Фронтенд**

- React 19
- Vite 8
- React Router 7
- Motion (анимации)
- Lenis (плавный скролл)
- Lucide (иконки)

**Бэкенд** — отдельная папка `backend`, в этот репозиторий не входит

- FastAPI
- SQLite, без ORM
- uvicorn
- Swagger-документация на `/docs`

## Структура

```
src/
├── api/          запросы к бэкенду (машины, брони, авторизация, админка)
├── components/   навбар, футер, карточки, эффекты, прелоадер
├── data/         демо-машины и классы
├── hooks/        useCars — загрузка каталога
├── lib/          расчёт цены, даты, форматирование
├── pages/        Home, Catalog, CarPage, Bookings, Auth, Admin, NotFound
├── styles/       CSS
├── App.jsx       маршруты и общая обвязка
└── main.jsx      точка входа
```

## Запуск

```bash
npm install
npm run dev
```

Сайт откроется на `http://localhost:5173`.

По умолчанию фронт стучится в `http://127.0.0.1:8000`. Адрес API можно переопределить:

```bash
copy .env.example .env.local
```

```env
VITE_API_URL=https://your-backend.example.com
```

Без запущенного бэкенда каталог работает на демо-данных, но вход, брони и админка требуют API.

### Демо-доступ к локальной админке

```text
email:    admin@renta.local
password: 123456
```

## API

| Метод | Путь | Доступ |
| --- | --- | --- |
| `GET` | `/api/cars` | все |
| `POST` | `/api/cars` | админ |
| `PUT` | `/api/cars/{id}` | админ |
| `DELETE` | `/api/cars/{id}` | админ |
| `POST` | `/api/auth/login` | все |
| `POST` | `/api/auth/registration` | все |
| `GET` | `/api/bookings?user_email=...` | все |
| `POST` | `/api/bookings` | все |
| `DELETE` | `/api/bookings/{id}` | пользователь |
| `GET` | `/api/admin/bookings` | админ |
| `DELETE` | `/api/admin/bookings/{id}` | админ |
| `GET` | `/api/admin/check` | админ |

## Деплой

### GitHub Pages — текущий вариант

Сайт уже опубликован: https://alexeyu89.github.io/renta/

Сборка для Pages кладёт файлы в `/renta/` и создаёт `404.html`, чтобы прямые ссылки вроде `/renta/admin` открывались через React Router.

```bash
# Windows
npm run build:pages
npx gh-pages -d dist
```

Адрес API берётся из `.env.production`:

```env
VITE_API_URL=https://alexeyu89.alwaysdata.net
```

### Бэкенд на Alwaysdata Free

API: https://alexeyu89.alwaysdata.net  
Swagger: https://alexeyu89.alwaysdata.net/docs

FastAPI запущен через Python WSGI и `a2wsgi`. База `car_database.db` лежит рядом с `main.py` на постоянном диске, поэтому данные переживают перезапуск.

### Vercel — альтернатива

1. Импортировать репозиторий в Vercel.
2. Build command: `npm run build`, output: `dist`.
3. Добавить переменную `VITE_API_URL` с адресом задеплоенного бэкенда.
4. `vercel.json` уже содержит rewrite на `index.html`, чтобы `/admin` и `/cars/1` не давали 404 при обновлении.

## Статус

Учебный проект, не для продакшена. Перед публичным запуском стоит:

- закрыть брони авторизацией и проверять владельца при отмене;
- добавить хеширование паролей;
- ограничить попытки входа;
- сузить CORS до домена фронтенда.

---

Сделано на React + FastAPI · 2026

Автор: [Alexeyu89](https://github.com/Alexeyu89) · фронтенд написан ИИ-ассистентом
