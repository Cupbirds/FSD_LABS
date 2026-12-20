# Lab 11 — Velora React Store

A React version of the Velora e-commerce storefront from Lab 3. The page is split into reusable header, product card, cart item, and cart summary components.

## Run locally

```sh
npm install
npm run dev
```

Open the local URL printed by Vite. The product catalog uses the four sample products from `Lab3/ecommerce/products.json`.

## State features

- Add products to the cart and increase their quantity.
- Change quantities or remove products from the cart.
- See the cart count, subtotal, shipping, tax, and total update immediately.
- Search products by name or category.
- Show feedback after adding an item or submitting the email form.
