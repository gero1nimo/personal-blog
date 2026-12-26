# Personal Blog — Backend

The API behind my personal website: a place to publish the projects I've built and
the things I write.

The site has two halves. The `frontend/` folder holds the client; this folder holds
the FastAPI service that stores the content and serves it as JSON. Everything on the
public site is read-only to visitors — only I can create or change content, through
authenticated admin endpoints.

> **Status: feature-complete, awaiting deployment.** Projects, blog posts,
> authentication, media uploads and the contact form are implemented and covered by
> tests. The service is not live yet; deployment to a DigitalOcean droplet is the next
> step. See [Known limitations](#known-limitations) and [Roadmap](#roadmap).

---

## Table of contents

- [What it does](#what-it-does)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Environment variables](#environment-variables)
- [API](#api)
- [Authentication](#authentication)
- [Database](#database)
- [Testing](#testing)
- [Managing dependencies](#managing-dependencies)
- [Conventions](#conventions)
- [Known limitations](#known-limitations)
- [Roadmap](#roadmap)

---

## What it does

| Area | Purpose |
|---|---|
| **Projects** | A catalogue of the things I've built — name, description, tech stack, tags, status, links to the repository and the live demo, and a `featured` flag for the ones I want on the landing page. |
| **Blog posts** | Articles stored as Markdown with a generated slug, tags, a computed reading time and a draft/published state, so I can work on a piece before it goes live. |
| **Media** | Cover images and screenshots go straight from the browser to ImageKit using signed upload parameters; the API never handles the file itself. |
| **Contact** | A contact form that stores messages for me to read in the admin panel, protected by rate limiting and a honeypot field. |
| **Admin** | A single admin account that manages all of the above through JWT-protected endpoints. |

---

## Tech stack

| Layer | Choice | Why |
|---|---|---|
| Web framework | **FastAPI** | Type hints drive validation and the OpenAPI docs; async by default. |
| ORM / models | **SQLModel** on **SQLAlchemy 2.x** (async) | One class definition serves as both the table and the Pydantic base. |
| Validation | **Pydantic v2** + **pydantic-settings** | Request/response schemas and typed configuration from `.env`. |
| Database | **PostgreSQL 17** (via Docker Compose) · SQLite for quick local runs and tests | Postgres is the deployment target; the code does not change between the two. |
| Async drivers | **asyncpg** / **aiosqlite** | The whole stack is async end to end. |
| Migrations | **Alembic** | Schema changes are versioned and applied explicitly. |
| Auth | **PyJWT** + **pwdlib** (Argon2) | Short-lived bearer tokens; passwords hashed with Argon2. |
| Rate limiting | **slowapi** | Per-IP limits on the public write endpoint. |
| Media | **ImageKit** | Image hosting and transformation without storing files on the server. |
| Testing | **pytest**, pytest-asyncio, pytest-cov, httpx | Async tests against the real ASGI app. |

Python 3.12+ is recommended. Development currently happens on 3.14.

---

## Architecture

Requests flow through four layers, each with one job:

```
HTTP request
    │
    ▼
┌─────────────────┐   Routing, status codes, dependency injection.
│  api/v1/*.py    │   Knows about HTTP. Knows nothing about SQL.
└────────┬────────┘
         │  Pydantic schema in / Pydantic schema out
         ▼
┌─────────────────┐   Reusable query logic, one class per model.
│ repositories/   │   Knows about SQL. Knows nothing about HTTP.
└────────┬────────┘
         │  SQLModel instances
         ▼
┌─────────────────┐   Table definitions.
│  models/        │   The single source of truth for the schema.
└────────┬────────┘
         │
         ▼
    AsyncSession ──► database
```

Two rules keep the layers honest:

1. **A table model never leaves the repository layer.** Routes return Pydantic
   schemas from `schemas/`, never SQLModel table classes. Otherwise a field added
   for internal use — such as the user's password hash — silently becomes part of
   the public API.
2. **The router never builds a query.** If a route needs a new way to look something
   up, that lookup belongs in a repository method.

`BaseRepository[ModelType]` is generic and holds only the operations that make sense
for *every* model: list (paginated), get by id, create, update, delete. Anything
model-specific (look up by slug, list only published posts) belongs in that model's
own repository subclass.

Calls to external services (ImageKit) live in `services/`, so routes stay thin and
the integration can be mocked in tests.

---

## Project structure

```
backend/
├── app/
│   ├── main.py                 # App setup, lifespan, CORS, rate limiter
│   ├── config.py               # Typed settings loaded from .env
│   ├── db.py                   # Async engine, session factory, session dependency
│   ├── dependencies.py         # get_current_admin (bearer token → User)
│   │
│   ├── api/
│   │   ├── router.py           # /api
│   │   └── v1/
│   │       ├── router.py       # /api/v1 — aggregates every router below
│   │       ├── auth.py         # Login, current user
│   │       ├── projects.py     # Public project endpoints
│   │       ├── blogs.py        # Public blog endpoints (published posts only)
│   │       ├── contact.py      # Public contact form
│   │       └── admin/          # Protected CRUD: projects, blogs, contact, media
│   │
│   ├── core/
│   │   ├── security.py         # Password hashing, JWT create/decode
│   │   └── rate_limit.py       # Shared slowapi limiter
│   │
│   ├── models/                 # SQLModel tables: Project, Blog, ContactMessage, User
│   ├── repositories/           # Data access, one repository per model
│   ├── schemas/                # Pydantic request/response shapes (camelCase JSON)
│   ├── services/
│   │   └── media_service.py    # ImageKit signed upload params and deletion
│   └── utils/
│       ├── slug.py             # Unique slug generation
│       └── reading_time.py     # Reading time from word count (200 wpm)
│
├── alembic/                    # Migration environment and versions
├── scripts/
│   └── create_admin.py         # Create or reset the admin account
├── tests/                      # pytest suite
├── docs/                       # Project plan and working notes
├── docker-compose.yml          # Local PostgreSQL
├── .env.example                # Template listing every required variable
├── requirements.in             # Direct dependencies, hand-edited
├── requirements.txt            # Fully pinned lock file, generated
├── requirements-dev.in / .txt  # Test dependencies
└── pytest.ini
```

---

## Getting started

### Prerequisites

- Python 3.12 or newer
- Docker (for the local PostgreSQL database)
- Git

### Setup

```bash
git clone <repository-url>
cd personal-blog/backend

python -m venv myvenv
# Windows (PowerShell)
.\myvenv\Scripts\Activate.ps1
# macOS / Linux
source myvenv/bin/activate

pip install -r requirements.txt
pip install -r requirements-dev.txt   # only needed to run the tests
```

If PowerShell refuses to run the activation script:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy RemoteSigned
```

### Configure

Copy the template and fill it in:

```bash
cp .env.example .env
```

Generate a real value for `JWT_SECRET` — do not invent one by hand:

```bash
python -c "import secrets; print(secrets.token_urlsafe(64))"
```

`.env` is gitignored and must stay that way. Use a different secret in production
than the one you develop with.

### Start the database and apply migrations

```bash
docker compose up -d        # PostgreSQL on localhost:5433
alembic upgrade head        # create / update the schema
```

### Create the admin account

```bash
python -m scripts.create_admin
```

The script asks for an email and a password (minimum 8 characters). Running it again
with the same email resets that account's password. Only one admin account can exist.

### Run

```bash
uvicorn app.main:app --reload
```

| URL | What it is |
|---|---|
| http://127.0.0.1:8000/docs | Swagger UI — interactive |
| http://127.0.0.1:8000/redoc | ReDoc — reference style |
| http://127.0.0.1:8000/openapi.json | Raw OpenAPI schema |

---

## Environment variables

Every variable is read by `app/config.py` through `pydantic-settings`. Anything
required and missing stops the application at import time with a clear error, rather
than failing later in a request.

| Variable | Required | Default | Description |
|---|:---:|---|---|
| `ENV` | no | `dev` | `dev` or `prod`. Any other value is rejected. |
| `DATABASE_URL` | **yes** | — | Async SQLAlchemy URL, e.g. `postgresql+asyncpg://portfolio:portfolio_dev@localhost:5433/portfolio_db` |
| `CORS_ORIGINS` | no | `[]` | Comma-separated list of allowed origins, e.g. `http://localhost:5173,http://localhost:3000` |
| `JWT_SECRET` | **yes** | — | Signing key for access tokens. Held as a `SecretStr` so it is masked in logs and tracebacks. |
| `JWT_ALGORITHM` | no | `HS256` | Constrained to `HS256`. |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | no | `15` | Access token lifetime. |
| `IMAGEKIT_PUBLIC_KEY` | **yes** | — | ImageKit public key. |
| `IMAGEKIT_PRIVATE_KEY` | **yes** | — | ImageKit private key (`SecretStr`). Never leaves the server. |
| `IMAGEKIT_URL_ENDPOINT` | **yes** | — | ImageKit URL endpoint. |

`CORS_ORIGINS` accepts a plain comma-separated string rather than JSON — a custom
validator splits it.

---

## API

Base URL: `/api/v1`. All JSON uses `camelCase`. List endpoints are paginated and
return `{ items, total, page, size, pages }` (`size` is capped at 100).

### Public

| Method | Path | Description |
|---|---|---|
| `GET` | `/projects/?page&size` | List projects |
| `GET` | `/projects/{id}` | Fetch a project by id |
| `GET` | `/projects/slug/{slug}` | Fetch a project by slug |
| `GET` | `/blogs/?page&size&tag` | List published posts (list items omit `content`) |
| `GET` | `/blogs/{id}` | Fetch a published post by id |
| `GET` | `/blogs/slug/{slug}` | Fetch a published post by slug |
| `POST` | `/contact/` | Submit the contact form — rate limited to 5/minute and 30/hour per IP |

### Auth

| Method | Path | Description |
|---|---|---|
| `POST` | `/auth/login` | Form-encoded `username` (email) + `password`; returns `{ access_token, token_type }` |
| `GET` | `/auth/me` | The current admin user |

### Admin (bearer token required)

| Method | Path | Description |
|---|---|---|
| `GET` / `POST` | `/admin/projects/` | List all / create |
| `GET` / `PUT` / `PATCH` / `DELETE` | `/admin/projects/{id}` | Read, replace, partially update, delete |
| `GET` / `PUT` / `PATCH` | `/admin/projects/slug/{slug}` | Same, addressed by slug |
| `GET` / `POST` | `/admin/blogs/` | List all posts including drafts / create |
| `GET` / `PUT` / `PATCH` / `DELETE` | `/admin/blogs/{id}` | Read, replace, partially update, delete |
| `GET` / `PUT` / `PATCH` | `/admin/blogs/slug/{slug}` | Same, addressed by slug |
| `GET` | `/admin/contact/?is_read` | List messages, optionally filtered by read state |
| `GET` / `PATCH` / `DELETE` | `/admin/contact/{id}` | Read, mark read/unread, delete |
| `GET` | `/admin/media/auth` | Signed parameters for a direct browser → ImageKit upload |
| `DELETE` | `/admin/media/{fileId}` | Delete a file from ImageKit |

Notes:

- The client never sends `id`, `slug`, `createdAt`, `updatedAt` or `readingTime`.
  The server generates the slug from the title/name and computes the reading time.
- Project `status` is one of `planned`, `in-progress`, `completed`, `archived`.
- The contact form has a hidden `website` field. Real users leave it empty; if a bot
  fills it, the request returns success but nothing is stored.

---

## Authentication

- There is one admin account, created with `scripts/create_admin.py`.
- Passwords are hashed with Argon2 through `pwdlib`.
- `POST /auth/login` returns a signed JWT whose subject is the admin's email. It
  expires after `ACCESS_TOKEN_EXPIRE_MINUTES` (15 by default); there is no refresh
  token.
- Every admin router depends on `get_current_admin`, which decodes the token and
  loads the user. Invalid, expired or unknown tokens get `401` with a
  `WWW-Authenticate: Bearer` header.

---

## Database

PostgreSQL runs locally through `docker-compose.yml` (port `5433`) and is reached
through `asyncpg`. SQLite through `aiosqlite` still works for quick experiments and
is what the test suite uses by default. Only `DATABASE_URL` changes between them.

The whole data path is asynchronous: `create_async_engine` produces an engine,
`async_sessionmaker` produces `AsyncSession` instances, and `db_dependency` yields
one session per request and rolls it back on error.

The schema is managed by **Alembic**; the application does not create tables on
startup. `alembic/env.py` reads `DATABASE_URL` from the same settings as the app.

```bash
alembic revision --autogenerate -m "describe the change"   # after editing a model
alembic upgrade head                                       # apply
alembic downgrade -1                                       # roll back one step
```

Current migrations: initial schema, timezone-aware timestamps, blogs, users, contact
messages.

---

## Testing

```bash
pytest                       # run the suite
pytest --cov=app             # with coverage
```

The suite covers projects, blogs, auth, the contact form, media, rate limiting and
the admin script. Tests run against an in-memory SQLite database by default; set
`TEST_DATABASE_URL` to run them against PostgreSQL instead. Rate limiting is turned
off by default in tests and switched on only in the tests that check it. ImageKit
calls are mocked.

---

## Managing dependencies

| File | Role |
|---|---|
| `requirements.in` | The packages I actually chose. Hand-edited, unpinned. |
| `requirements.txt` | Every package including transitive ones, pinned. Generated. |
| `requirements-dev.in` / `requirements-dev.txt` | Test tooling, constrained by `requirements.txt`. |

To add or change a dependency:

```bash
# edit requirements.in, then:
uv pip compile requirements.in -o requirements.txt
uv pip compile requirements-dev.in -o requirements-dev.txt
pip install -r requirements.txt -r requirements-dev.txt
```

Never run `pip freeze > requirements.txt` — it flattens deliberate choices and
incidental dependencies into one list where they can no longer be told apart.

---

## Conventions

- **Imports are absolute from the package root:** `from app.config import settings`.
- **One schema per direction.** `XCreate` for input, `XRead` for output, `XUpdate`
  for partial edits. Input schemas forbid unknown fields, so a typo returns `422`
  instead of being silently ignored.
- **Server-owned fields stay server-owned:** `id`, `slug`, `created_at`,
  `updated_at` and `reading_time` are never accepted from a request.
- **`snake_case` in Python, `camelCase` on the wire.** A Pydantic alias generator
  handles the conversion; both spellings are accepted on input.
- **Every model gets a repository** before it gets a route.

---

## Known limitations

- **Not deployed yet.** There is no Dockerfile for the API and no production setup;
  see the roadmap.
- **No refresh tokens.** The admin logs in again when the 15-minute token expires.
- **No email notification** for new contact messages; they are read in the admin panel.
- **No health check endpoint** with a database ping.
- **The rate limiter keeps its counters in memory.** That is fine for a single
  process but would need Redis behind several workers.
- **`app/exceptions.py`, `app/middleware.py` and `app/core/logger.py` are empty
  placeholders** for centralised error handling, request-id/timing middleware and
  structured logging.

---

## Roadmap

| Phase | Focus | Status |
|---|---|---|
| 0 | Repository hygiene, reproducible install, typed configuration | Done |
| 1 | Router aggregation, schema separation, full Project CRUD, pagination | Done |
| 2 | Pytest setup and coverage of the Project endpoints | Done |
| 3 | Alembic migrations and the move to PostgreSQL | Done |
| 4 | Blog posts: model, slug generation, draft/published states | Done |
| 5 | Admin authentication with JWT; all write endpoints protected | Done |
| 6 | ImageKit uploads, contact form, rate limiting | Done (email notification not done) |
| 7 | Dockerfile, production compose stack, deployment to a droplet with HTTPS | Next |
| 8 | CI running tests and lint, health check, logging | Planned |

The detailed plan, task breakdown and schedule live in [`docs/`](docs/).

---

## Author

**Mehmet** — this repository is the backend half of my personal site.
The frontend lives in [`../frontend`](../frontend).
