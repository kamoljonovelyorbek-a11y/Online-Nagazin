# Workspace

## Overview

Full-stack online shop (magazin) for a company selling electronics in Uzbekistan. Full multilingual support (UZ/RU/EN), dark/light mode, admin panel, cart with animations, checkout with SMS OTP, and installment payment options.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)
- **Frontend**: React + Vite, TailwindCSS, Framer Motion, Zustand, React Query

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/         # Express API server
│   └── shop/               # React + Vite frontend
├── lib/
│   ├── api-spec/           # OpenAPI spec + Orval codegen config
│   ├── api-client-react/   # Generated React Query hooks
│   ├── api-zod/            # Generated Zod schemas from OpenAPI
│   └── db/                 # Drizzle ORM schema + DB connection
├── scripts/
│   └── src/seed.ts         # Database seeder
```

## Default Credentials

- **Admin login**: phone=`+998901234567`, password=`admin123`

## Key Features

### Frontend (artifacts/shop)
- **Landing page**: Hero, featured products, categories, social links (Telegram, Instagram, YouTube)
- **Products page**: Grid with filtering by category, search, installment badges
- **Product detail**: Full info, image gallery, installment calculator
- **Cart**: Drawer with animations, quantity controls, installment options
- **Checkout**: OTP phone verification, payment methods (Uzcard, Humo, Visa, Click, Payme, Paynet), delivery/pickup
- **Auth**: Login/register modal with JWT tokens
- **Languages**: UZ / RU / EN switcher (localStorage backed)
- **Theme**: Light/dark mode toggle (localStorage backed)
- **Admin panel** at `/admin`: Dashboard stats, users table, orders table, products management

### Backend (artifacts/api-server)
- **Auth**: `/api/auth` - register, login, logout, OTP send/verify, me
- **Categories**: `/api/categories` - CRUD (admin protected)
- **Products**: `/api/products` - CRUD (admin protected for write), paginated listing
- **Cart**: `/api/cart` - user cart (auth required)
- **Orders**: `/api/orders` - create/list orders
- **Admin**: `/api/admin` - users list, stats, online users, order management

### Database Schema (lib/db)
- `users` - user accounts with roles (user/admin)
- `otp_codes` - OTP verification codes
- `categories` - product categories (multilingual)
- `products` - products with installment info (multilingual)
- `cart_items` - user shopping cart
- `orders` + `order_items` - orders and line items

## Payment Methods
Uzcard, Humo, Visa, Click, Payme, Paynet

## Installment Terms
- 6 or 12 months
- 20% markup on installment purchases

## Social Links
Telegram, Instagram, YouTube (in footer and navbar)
