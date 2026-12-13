# StockPilot

Inventory and stock management with React (Vite), Node.js/Express, MongoDB Atlas and JWT login.

## Features
- Admin and Staff roles; admin manages staff accounts
- Products with search, filters and stock status
- Stock In / Stock Out that cannot oversell, with full history (who, when, why)
- Categories and suppliers with contact details
- Dashboard with low-stock alerts and value by category
- Transaction filters, pages and CSV export
- Works on desktop, tablet and phone

| Action | Admin | Staff |
|---|---|---|
| View everything except staff accounts | Yes | Yes |
| Stock In / Stock Out, export CSV | Yes | Yes |
| Add, edit, delete products, categories, suppliers | Yes | No |
| Manage staff accounts | Yes | No |

## 1. Before you start
**Secure your database first.** The old repository published `backend/.env`.
1. Atlas > Database Access > your user > Edit > set a new password.
2. Atlas > Network Access: allow only the addresses that need it, not `0.0.0.0/0`, if you can.
3. Use a brand new `JWT_SECRET` (step 3 below).

Install **Node.js 22.12 or newer** from nodejs.org.

## 2. Install
Unzip, open a terminal in the `stockpilot` folder:

    npm run setup

## 3. Configure
Windows:

    copy backend\.env.example backend\.env

macOS / Linux:

    cp backend/.env.example backend/.env

Edit `backend/.env`:

- `MONGO_URI`: your Atlas string with the **new** password.
  **To keep your existing data:** your old string had no database name, so the data is in `test`.
  Use `...mongodb.net/test?...`. For a fresh start use `...mongodb.net/stockpilot?...`.
- `JWT_SECRET`: run this and paste the output:

      node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

Back up the database before the first run if the data matters. On startup the app registers your
existing categories and suppliers, and merges spellings that differ only in capital letters.

## 4. Run (development)

    npm run dev

Open http://localhost:5173.

- **Empty database:** the first screen creates your admin account.
- **Existing data:** login with your existing account.
- **Forgot the password:** `npm run create-admin -- "Your Name" you@example.com "NewPassword123"`
- **Sample products:** `npm run seed` (only adds them if there are no products)

## 5. Run (production)

    npm run build
    npm start

Open http://localhost:5000. One server now serves both the website and the API.

### Hosting (for example on Render)
1. Push the project to GitHub and create a **Web Service** from it.
2. Build command: `npm run setup && npm run build`. Start command: `npm start`.
3. Environment variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `TRUST_PROXY=1`,
   `CLIENT_URL=https://your-app-address`. If the build skips Vite, add `NPM_CONFIG_PRODUCTION=false`.
4. Allow the host to connect in Atlas > Network Access.
5. Open the site **immediately** and create the admin: with an empty database, the first visitor can.

## 6. Replace your GitHub repository
Do step 1 first. Deleting `.env` in a new commit does not remove it from history, so start a clean
history. This **overwrites** the repository, so keep a copy of the old folder. From the unzipped folder:

    git init -b main
    git add .
    git status          (check that no .env or node_modules is listed)
    git commit -m "StockPilot 2.0"
    git remote add origin https://github.com/venkatsai581/Stock_Inventory.git
    git push --force origin main

If your old branch is `master`, delete it on GitHub too (Settings > set `main` as default first).

## Tests

    npm test

The first run downloads a temporary MongoDB (needs internet). It never touches your Atlas data.

## API
All routes start with `/api`. Send `Authorization: Bearer <token>` except where marked public.

| Route | Purpose |
|---|---|
| `GET /auth/status`, `POST /auth/register`, `POST /auth/login` | Public: first-admin setup and login |
| `GET /auth/me`, `PUT /auth/password` | Current user, change password |
| `GET/POST /users`, `PATCH /users/:id` | Staff accounts (admin) |
| `GET/POST /products`, `GET/PUT/DELETE /products/:id` | Products |
| `GET/POST /categories`, `PUT/DELETE /categories/:id` | Categories (same for `/suppliers`) |
| `POST /stock/in`, `POST /stock/out` | Stock movements |
| `GET /stock/transactions`, `GET /stock/transactions/export` | History and CSV |
| `GET /dashboard/stats`, `GET /health` | Dashboard; health check (public) |

## Folder structure

    backend/   config, controllers, middleware, models, routes, scripts, tests, utils
               app.js (Express app), server.js (startup)
    frontend/  src/components, context, hooks, pages, services, utils
