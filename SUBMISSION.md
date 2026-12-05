# Take Ownership – Submission

## Team members

- Trần Lê Hải
- Cao Xuân Nhật Hưng

## App URL

Run locally with:
```
npm install
npm run dev
```

Then open http://localhost:5173

## Extras built

- **Cart survives browser refresh** – stored in localStorage.
- **Sort by price / battery** – dropdown on the home page.
- **Phone and email validation at checkout** – phone must be 10 digits starting with `0`; email validated with regex. Both show inline errors and block submission.
- **Change order status in admin** – dropdown in /admin/orders; cancelling an order returns stock.
- **Admin overview** – /admin/overview shows total revenue (non-cancelled orders), order count, and devices with stock ≤ 3.
- **Delete product in admin** – with confirmation modal.
- **Order lookup** – /orders/lookup: customer enters phone number to see all their orders with status and totals.
- **JWT authentication for admin** – admin routes require login at /admin/login (username: `admin`, password: `admin123`).

## Not finished

All required features and extras from the requirements have been built.

## Setup notes

- Google Fonts are loaded from the internet (Instrument Sans, Instrument Serif, JetBrains Mono). The app works offline but falls back to system fonts.
- `npm run seed` resets to the 10 sample products and clears all orders.
- Playwright e2e uses `channel: 'chrome'` and starts both servers automatically via `webServer` config.
- Admin login: username `admin`, password `admin123`. Override with env vars `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (bcrypt), `JWT_SECRET`.
