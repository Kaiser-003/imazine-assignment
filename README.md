# IMAZINE — E-Commerce Store & Admin Platform

A full-stack, mobile-responsive e-commerce storefront and admin management system built with **Next.js 16 (App Router)**, **TypeScript**, **Tailwind CSS 4**, and **PostgreSQL 18** using raw parameterized SQL (`pg.Pool`) and stateless **JWT Bearer** authentication.

---

## Design Direction

- **Two Fonts Only**: `Space Grotesk` (headings) and `Inter` (body).
- **Two Colours Only**: `#0B0B0C` (Obsidian) and `#F7F6F2` (Warm Off-White), using contrast inversion and hairline borders.
- **Currency**: Indian Rupee (`₹` / `INR`).
- **Payment**: Cash on Delivery (COD) only.

---

## System Architecture & Data Flow Diagram (DFD)

```mermaid
flowchart TD
    Customer["Customer Browser"]
    Admin["Admin Browser"]

    subgraph NextJS["Next.js 16 App Router"]
        AuthUI["/ (Login) & /register"]
        StoreUI["/store, /products/[slug], /cart, /checkout, /orders/[orderNumber]"]
        AdminUI["/admin, /admin/orders, /admin/products"]

        AuthAPI["/api/login, /api/register, /api/myself"]
        PublicAPI["/api/products, /api/orders"]
        AdminAPI["/api/admin/stats, /api/admin/orders, /api/admin/products"]
        AuthMW["authenticate() · JWT Bearer"]
    end

    PG[("PostgreSQL 18\nusers · products · orders · order_items")]

    Customer -->|"1. Sign in / Register"| AuthUI
    AuthUI -->|"POST /api/login | /api/register"| AuthAPI
    AuthAPI -->|"bcrypt + SELECT/INSERT users"| PG
    AuthAPI -->|"JWT Token (localStorage)"| Customer

    Customer -->|"2. Browse & Add to Cart (localStorage)"| StoreUI
    StoreUI -->|"GET /api/products"| PublicAPI
    PublicAPI -->|"SELECT active products"| PG

    Customer -->|"3. Place COD Order"| StoreUI
    StoreUI -->|"POST /api/orders"| PublicAPI
    PublicAPI -->|"BEGIN / FOR UPDATE stock / INSERT order / COMMIT"| PG

    Admin -->|"4. Sign in (admin / admin)"| AuthUI
    Admin -->|"5. Manage Store (Bearer Token)"| AdminUI
    AdminUI -->|"Authorization: Bearer <token>"| AdminAPI
    AdminAPI --> AuthMW
    AuthMW -->|"Verify JWT"| AdminAPI
    AdminAPI -->|"CRUD & Analytics Queries"| PG
```

---

## Tech Stack

- **Frontend**: Next.js 16.5.3 (App Router, Turbopack), React 19, TypeScript, Tailwind CSS 4
- **Backend**: Next.js Route Handlers (`src/app/api/*`)
- **Database**: PostgreSQL 18 via `pg` (`Pool` with parameterized queries & transactions)
- **Authentication**: `bcryptjs` password hashing + `jsonwebtoken` stateless Bearer tokens (`localStorage`)
- **Containerization**: Docker Compose (`app` + `db` services) & VS Code Dev Containers

---

## Database Schema

Defined in [`db/init.sql`](db/init.sql):

- **`users`**: `id`, `name`, `email`, `password_hash`, `created_at`
- **`products`**: `id`, `name`, `slug`, `description`, `details`, `price_cents`, `images[]`, `stock`, `is_active`, `created_at`, `updated_at`
- **`orders`**: `id`, `order_number`, `customer_name`, `customer_phone`, `shipping_address`, `pincode`, `payment_method` (`COD`), `status` (`Pending` | `Shipped` | `Delivered` | `Cancelled`), `total_cents`, `created_at`, `updated_at`
- **`order_items`**: `id`, `order_id`, `product_id`, `product_name`, `unit_price_cents`, `quantity`

---

## Setup & Running Locally

### 1. Environment Variables
Copy `.env.example` to `.env.local` and configure:

```env
DB_HOST=db
DB_PORT=5432
DB_NAME=imazine_db
DB_USER=imazine_user
DB_PASSWORD=password_manik
JWT_SECRET=your-strong-random-secret
```

### 2. Install Dependencies & Initialize Database

```bash
npm install
```

Run `db/init.sql` against your PostgreSQL instance to create the tables, then start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

---

## Test Credentials & Routes

| Role | Credentials | Redirects To |
| :--- | :--- | :--- |
| **Admin** | Username: `admin` / Password: `admin` | `/admin` (Dashboard, Orders, Products) |
| **Customer** | Register at `/register` | `/store` (Storefront, Cart, COD Checkout) |

### Key Routes
- `/` — Login page
- `/register` — Customer registration
- `/store` — Customer storefront (Hero, Collection, Features, Reviews, FAQ)
- `/products/[slug]` — Product detail & image gallery
- `/cart` — Shopping cart
- `/checkout` — Cash on Delivery (COD) checkout
- `/orders/[orderNumber]` — Order confirmation
- `/admin` — Admin overview & 14-day order chart
- `/admin/orders` — Order management & status updates
- `/admin/products` — Product CRUD & image management
