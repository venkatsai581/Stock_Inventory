# StockPilot: Inventory and Stock Management System

StockPilot is a web application for small businesses to track products and stock. Staff record stock
coming in and going out, admins manage the catalog and accounts, and the dashboard shows what needs
restocking.

## Features and functionality
- **Secure login** with JWT, hashed passwords and a limit on failed attempts
- **Two roles:** Admin and Staff
- **Products:** add, edit, delete, search and filter by category, supplier or stock level
- **Stock In / Stock Out:** cannot go below zero, even with simultaneous users
- **Transaction history:** who, when and why, with date filters and CSV export
- **Dashboard:** totals, inventory value, low-stock alerts and value by category
- **Categories and suppliers** with contact details
- **Staff accounts:** create, disable and reset passwords
- **Responsive** layout for desktop, tablet and phone

| Action | Admin | Staff |
|---|---|---|
| View dashboard, products, categories, suppliers and history | Yes | Yes |
| Stock In / Stock Out, export CSV | Yes | Yes |
| Add, edit, delete products, categories, suppliers | Yes | No |
| Manage staff accounts | Yes | No |

## Technologies used
| Layer | Technology |
|---|---|
| Frontend | React 19, Vite, React Router, Axios, Recharts, Lucide icons, CSS |
| Backend | Node.js, Express 5, express-validator, Helmet, CORS, express-rate-limit |
| Database | MongoDB Atlas, Mongoose |
| Authentication | JSON Web Tokens, bcrypt |
| Testing | Node test runner, mongodb-memory-server |

## Application architecture

```mermaid
flowchart LR
    U[Admin or Staff browser] --> F[React single page app]
    F -->|REST /api with JWT| S[Express server]
    subgraph S_layers [Backend]
      S --> M[Security, authentication, role and validation checks]
      M --> C[Controllers]
      C --> D[Mongoose models]
    end
    D --> DB[(MongoDB Atlas)]
```

A stock movement is checked and applied in one database operation, and its history record is saved in
the same transaction. In production the Express server also serves the built React app.

## Screenshots
| Dashboard | Products |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Products](docs/screenshots/products.png) |
| **Stock Management** | **Transactions** |
| ![Stock management](docs/screenshots/stock.png) | ![Transactions](docs/screenshots/transactions.png) |
| **Suppliers** | **Staff Accounts** |
| ![Suppliers](docs/screenshots/suppliers.png) | ![Staff accounts](docs/screenshots/staff.png) |

<p><img src="docs/screenshots/login.png" alt="Login" width="560"> <img src="docs/screenshots/mobile.png" alt="Phone view" width="200"></p>

## AI development experience
<!-- FILL IN BEFORE SUBMITTING: describe your own use of Code0. Delete these comments. -->
**How I used Code0:** _[2 to 4 sentences: when you used it, what you asked, how you checked its output]_

**Tasks where I used Code0:**
1. _[Task, what Code0 produced, what you changed]_
2. _[Task]_
3. _[Task]_

**Other AI assistance:** Claude (by Anthropic) reviewed the project and made the version 2.0 changes:
security fixes, safe stock updates, staff accounts, the responsive interface, automated tests and this documentation.

## Setup and installation
Requirements: Node.js 22.12 or newer and a MongoDB Atlas cluster.

    git clone https://github.com/venkatsai581/StockPilot.git
    cd StockPilot
    npm run setup

Copy `backend/.env.example` to `backend/.env` (Windows: `copy backend\.env.example backend\.env`), then set:

- `MONGO_URI`: your Atlas connection string, with a database name before the `?`
- `JWT_SECRET`: the output of `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`

## Running the application
Development:

    npm run dev

Open http://localhost:5173. With an empty database, the first screen creates the admin account.

- Sample products: `npm run seed`
- Create an admin or reset its password: `npm run create-admin -- "Name" you@example.com "Password123"`

Production:

    npm run build
    npm start

Open http://localhost:5000. When hosting, also set `NODE_ENV=production`, `CLIENT_URL` to your site
address and `TRUST_PROXY=1` behind a proxy. Create the admin account right after deploying.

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
