# Lab 10 — Velora ecommerce

This NestJS version of Lab 3 serves the Velora storefront and its product API. The catalog loads from the API, and product changes are saved in PostgreSQL. Checkout and account screens are storefront mockups.

## Run locally

Use Node.js 20 or newer and a running PostgreSQL server. Create an empty database named `velora` (for example, run `CREATE DATABASE velora;` in pgAdmin). Use a PostgreSQL role that can create tables in that database.

From `Lab10`, run these commands in PowerShell with your own connection details:

```powershell
npm ci
$env:DATABASE_URL = 'postgresql://YOUR_USER:YOUR_PASSWORD@localhost:5432/velora'
npm run db:setup
npm start
```

The setup command creates the table and imports `products.json` on the first run. Rerunning it preserves your current catalog, including deletions. If your password contains URL-reserved characters, percent-encode them in the connection string.

Open [the storefront](http://localhost:3010). Set `PORT` to use a different port.

## Product API

| Method | Path | Success |
| --- | --- | --- |
| GET | `/products` | 200 with the product list |
| GET | `/products/:id` | 200 with the product |
| POST | `/products` | 201 with the new product |
| PUT | `/products/:id` | 200 with the replacement product |
| DELETE | `/products/:id` | 200 with the deleted product |

POST and PUT require `Content-Type: application/json` and a body such as `{"name":"Tea Cup","category":"Home","price":12}`.

## Request lifecycle

1. Middleware assigns an `X-Request-Id` and logs the method, path, status, and total time when the response finishes.
2. The route guard requires JSON on POST and PUT. An unsupported content type returns 415.
3. The global interceptor starts timing before the pipes and controller run.
4. Parameter pipes convert positive integer IDs to numbers and validate product bodies. They trim names and categories and require a finite, nonnegative price.
5. The controller calls the service, which runs parameterized SQL through the PostgreSQL connection pool.
6. On success, the interceptor adds `X-Handler-Time-Ms` and Nest sends the product response.
7. On an uncaught exception, the global filter sends an HTTP status and a JSON body with `error` and `requestId`. Invalid input returns 400, missing products return 404, and unsupported product methods return 405.

[NestJS request lifecycle documentation](https://docs.nestjs.com/faq/request-lifecycle)
