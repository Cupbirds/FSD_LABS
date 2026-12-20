# Lab 12 — Velora React and Nest integration

Lab 12 uses the React storefront from Lab 11 and Axios to load its product catalog from the NestJS API in Lab 10.

## Run

1. Start Lab 10 with PostgreSQL configured as described in [Lab 10](../Lab10/README.md). Enable CORS in Lab 10's Nest bootstrap with `app.enableCors({ origin: 'http://localhost:5173' })` before starting the API.
2. From this folder run `npm install`.
3. Copy `.env.example` to `.env` if the API is not running at `http://localhost:3010`, then set `VITE_API_URL` to the API origin.
4. Run `npm run dev` and open the Vite URL.

The product list uses Axios GET requests. The shared API client also exposes POST, PUT, and DELETE operations for creating, updating, and removing products.

## Product data

The API returns product IDs, names, categories, and prices from Lab 10's PostgreSQL database. The cart and search use those live products. Product ratings and the colored card styles are presentation details supplied by the React storefront.

Account, checkout, and cart state are still frontend demonstrations.
