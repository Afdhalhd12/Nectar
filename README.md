# 🍹 Nectar — Premium Organic Beverage Ecommerce

> Awwwards-level animated ecommerce storefront for a premium wellness beverage brand.  
> Built with React + Vite + TailwindCSS (GSAP animations) on the frontend, and Node.js + Express + MongoDB on the backend.

---

## ✨ Features

- **Animated Landing Page** — GSAP ScrollTrigger parallax, floating fruit SVGs, horizontal scroll showcase, live stat counters
- **Shop with Filters** — Category sidebar, price range, sort controls, URL-synced query params
- **Product Detail Pages** — CSS can mockups, collapsible nutrition/ingredient accordions, review system
- **Cart & Checkout** — Slide-out cart drawer, coupon code application, mock Stripe checkout (no card needed in dev)
- **Auth System** — JWT login/register, forgot/reset password via email token
- **User Dashboard** — Order history, saved addresses, wishlist management, profile editing
- **Admin Dashboard** — Product CRUD, order management, user management, revenue stats
- **Custom Cursor** — Interactive magnetic cursor on desktop
- **Toast Notifications** — Global `window.showToast()` helper used across all pages

---

## 🗂️ Project Structure

```
nectar-ecommerce/
├── client/                 # React + Vite frontend
│   ├── src/
│   │   ├── components/     # Navbar, Footer, CartDrawer, Toast, ProductCard, etc.
│   │   ├── context/        # AuthContext, CartContext
│   │   ├── pages/          # Home, Shop, ProductDetails, Cart, Checkout, Auth, Dashboards
│   │   ├── App.jsx         # Root routing + providers
│   │   └── index.css       # Global styles + Tailwind
│   ├── tailwind.config.js
│   └── vite.config.js      # Proxies /api → http://localhost:5000
│
├── server/                 # Express + MongoDB backend
│   ├── config/db.js        # Mongoose connection
│   ├── controllers/        # Route handlers (auth, products, orders, cart, etc.)
│   ├── middleware/         # JWT auth guard
│   ├── models/             # Mongoose schemas
│   ├── routes/             # Express routers
│   ├── scripts/seed.js     # Database seeder
│   └── server.js           # Entry point (port 5000)
│
├── package.json            # Root scripts (concurrently)
└── README.md
```

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ 
- **MongoDB** running locally on `mongodb://127.0.0.1:27017`  
  _(Install MongoDB Community Edition or use `mongod` to start the local daemon)_

### 1 — Install all dependencies

```bash
npm run install-all
```

This installs packages for the root, `server/`, and `client/` in one command.

### 2 — Configure environment

Copy the example env file and fill in your values:

```bash
copy server\.env.example server\.env
```

**Minimum required** (everything else has defaults for local dev):

| Variable | Value |
|---|---|
| `MONGO_URI` | `mongodb://127.0.0.1:27017/nectar` |
| `JWT_SECRET` | any long random string |

> Stripe keys are **optional** — the checkout falls back to a mock flow automatically when they're absent.

### 3 — Seed the database

```bash
npm run seed
```

This creates:
- 6 premium beverage products (Golden Sol, Mint Meadow, Lumina Blossom, Ruby Bliss, Citrus Surge, Forest Dew)
- Sample categories
- **Admin account:** `admin@nectar.com` / `admin123`
- **User account:** `user@nectar.com` / `user123`
- 2 discount coupons: `WELCOME10` (10% off) and `FREESHIP` (free shipping)

### 4 — Run in development mode

```bash
npm run dev
```

This starts both servers concurrently:
- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:5000`

---

## 🔑 Test Credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@nectar.com` | `admin123` |
| Customer | `user@nectar.com` | `user123` |

---

## 🛒 Checkout (Mock / Stripe)

In development without Stripe keys the checkout works out-of-the-box:
1. Add products to cart
2. Go to `/checkout` (must be logged in)
3. Fill in any shipping address
4. Click **Pay & Confirm Order** — the order is confirmed instantly with a confetti celebration

To enable real Stripe payments, add `STRIPE_SECRET_KEY` to `server/.env`.

---

## 🧰 Available Scripts

| Command | Description |
|---|---|
| `npm run install-all` | Install all dependencies (root + server + client) |
| `npm run dev` | Run frontend + backend concurrently |
| `npm run server` | Run Express backend only |
| `npm run client` | Run Vite frontend only |
| `npm run seed` | Seed the MongoDB database |

---

## 🎨 Design System

All brand colours, font families, and animation utilities are defined in `client/tailwind.config.js`:

| Token | Value |
|---|---|
| `brand-cream` | `#FAF7F2` — page background |
| `brand-dark` | `#1C1C1C` — primary text / buttons |
| `brand-peach` | `#FF7C55` — primary accent |
| `brand-mint` | `#3E9B77` — secondary accent |
| `brand-lavender` | `#9B8AF0` — tertiary accent |
| `brand-lemon` | `#F5E642` — highlight |
| `font-heading` | `Outfit` (Google Fonts) |

---

## 📦 Tech Stack

| Layer | Tech |
|---|---|
| Frontend Framework | React 18 + Vite |
| Styling | TailwindCSS v3 |
| Animations | GSAP 3 + ScrollTrigger |
| Icons | Lucide React |
| HTTP Client | Axios |
| Routing | React Router v6 |
| Backend | Node.js + Express |
| Database | MongoDB + Mongoose |
| Auth | JWT + bcrypt |
| Payments | Stripe (with mock fallback) |
| File Uploads | Multer |
| Email | Nodemailer |
