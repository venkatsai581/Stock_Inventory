# StockPilot: Inventory and Stock Management System

StockPilot is a web application for small businesses to track products and stock. Staff record stock
coming in and going out, admins manage the catalog and accounts, and the dashboard shows what needs
restocking.

## Live demo
| What | Link |
|---|---|
| Application (frontend on Netlify) | https://stockvsk.netlify.app |
| API server (backend on Render) | https://stock-inventory-9sxz.onrender.com |
| API health check | https://stock-inventory-9sxz.onrender.com/api/health |

Open the application link to use StockPilot. The Render address serves only the API. It runs on a free
plan, so the first request after a quiet period may take about a minute.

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
the same transaction.

In the live deployment, Netlify serves the React app, which calls the Express API on Render, which
connects to MongoDB Atlas. For a single-server setup, Express can also serve the built React app itself.

## Screenshots
| Dashboard | Products |
|---|---|
| ![Dashboard](docs/screenshots/dashboard.png) | ![Products](docs/screenshots/products.png) |
| **Stock Management** | **Transactions** |
| ![Stock management](docs/screenshots/stock.png) | ![Transactions](docs/screenshots/transactions.png) |
| **Suppliers** | **Staff Accounts** |
| ![Suppliers](docs/screenshots/suppliers.png) | ![Staff accounts](docs/screenshots/staff.png) |

<p><img src="docs/screenshots/login.png" alt="Login" width="560"> <img src="docs/screenshots/mobile.png" alt="Phone view" width="200"></p>

## AI Development Experience

**AI-Assisted Development with Code0:** Used Code0 as an AI-powered development environment throughout the StockPilot project to understand the MERN stack architecture, develop and refine application features, inspect code, debug issues, and improve overall code quality.

**Key Areas of AI-Assisted Development:**

1. **Project Architecture and Planning:** Worked with Code0 to understand the project structure, organize backend and frontend components, and plan the development of the Inventory and Stock Management System.

2. **Backend Development:** Worked with Code0 to develop and refine Express.js APIs, MongoDB integration, product CRUD operations, stock management, JWT authentication, password hashing, and Admin/Staff role-based access control.

3. **Frontend Development:** Worked with Code0 to build React components and pages, including the dashboard, product management, stock management, transaction history, login, protected routes, and API integration.

4. **Debugging and Code Improvement:** Worked with Code0 to identify and resolve development issues, review backend and frontend code, improve validation and authorization, and refine application functionality.

5. **Testing and Code Review:** Used Code0 to review the overall application, identify potential bugs, security concerns, and incomplete features, and guide improvements based on the review findings.

**AI Development Tool:** Code0 – AI-assisted application development, code generation, debugging, code analysis, and code review.

## Setup and installation
Requirements: Node.js 22.12 or newer and a MongoDB Atlas cluster.

    git clone https://github.com/venkatsai581/Stock_Inventory.git
    cd Stock_Inventory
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

## Deployment (Netlify and Render)

**Backend on Render** (Web Service):

| Setting | Value |
|---|---|
| Root Directory | `backend` |
| Build Command | `npm install` |
| Start Command | `npm start` |

Environment variables: `MONGO_URI`, `JWT_SECRET`, `NODE_ENV=production`, `TRUST_PROXY=1` and
`CLIENT_URL=https://stockvsk.netlify.app` (no `/` at the end). In MongoDB Atlas, allow Render to connect
under Network Access.

**Frontend on Netlify:** build settings come from `netlify.toml`. Set the environment variable
`VITE_API_URL=https://stock-inventory-9sxz.onrender.com/api`, then deploy.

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
| `GET /dashboard/stats`, `GET /health` | Dashboard stats; health check (public) |

## Folder structure

    backend/   config, controllers, middleware, models, routes, scripts, tests, utils
               app.js (Express app), server.js (startup)
    frontend/  src/components, context, hooks, pages, services, utils
