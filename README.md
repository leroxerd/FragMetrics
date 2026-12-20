# FragMetrics

**FragMetrics** — веб-платформа статистики и аналитики киберспортивной сцены Counter-Strike 2 (CS2).

Проект предназначен для просмотра информации о профессиональных игроках, командах, турнирах и матчах.

## Основные возможности

- Просмотр списка игроков и их профилей.
- Поиск и фильтрация игроков.
- Просмотр команд и турниров.
- Просмотр матчей и результатов.
- Регистрация и авторизация пользователей.
- JWT-аутентификация.
- REST API для работы с данными.

## Технологии

### Backend
- Python 3.14
- FastAPI
- SQLAlchemy
- Alembic
- PostgreSQL
- Pydantic
- PyJWT
- Pytest

### Frontend
- React
- TypeScript
- Tailwind CSS

## Структура проекта

```text
FragMetrics/
├── backend/
│   ├── app/
│   │   ├── api/
│   │   ├── core/
│   │   ├── db/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── schemas/
│   │   ├── services/
│   │   └── main.py
│   ├── migrations/
│   └── tests/
├── .env.example
├── .gitignore
├── alembic.ini
├── requirements.txt
└── README.md
```

## Установка и запуск

### 1. Клонирование репозитория

```bash
git clone https://github.com/leroxerd/FragMetrics.git
cd FragMetrics
```

### 2. Создание виртуального окружения

```bash
python -m venv .venv
```

Активация в Windows PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
```

### 3. Установка зависимостей

```bash
python -m pip install -r requirements.txt
```

### 4. Настройка окружения

Создать файл `.env` на основе `.env.example` и указать собственные параметры подключения к PostgreSQL и секретный ключ JWT.

### 5. Применение миграций

```bash
alembic upgrade head
```

### 6. Запуск сервера

```bash
python -m uvicorn backend.app.main:app --reload
```

API будет доступно по адресу:

http://127.0.0.1:8000

Документация Swagger:

http://127.0.0.1:8000/docs

## Запуск тестов

```bash
python -m pytest backend/tests -v
```

## GitHub

Исходный код проекта: https://github.com/leroxerd/FragMetrics

---

Учебный проект, разработанный в рамках учебной практики по специальности 09.02.11 «Разработка и управление программным обеспечением».