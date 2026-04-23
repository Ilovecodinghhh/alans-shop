# 🌿 Alan's Shop

A full-stack e-commerce site built on **EdgeOne Pages** with Auth, Shopping Cart, Payments, AI Customer Service, and an Admin Dashboard.

![Tech Stack](https://img.shields.io/badge/React_18-TypeScript-blue) ![Tailwind](https://img.shields.io/badge/Tailwind_CSS-pastel_green-green) ![EdgeOne](https://img.shields.io/badge/EdgeOne_Pages-Edge_Functions-orange)

## Features

| Module | Description | Runtime |
|--------|-------------|---------|
| 🔐 **Auth** | JWT login/register, OAuth stubs, rate limiting | Edge Functions + KV |
| 🛒 **Commerce** | Product catalog, cart, inventory, order state machine | Node Cloud Functions |
| 💳 **Payment** | Stripe checkout + Alipay/WechatPay stubs | Node Cloud Functions |
| 🤖 **AI Assistant** | LLM-powered chat, intent detection, product recommendations | Node Cloud Functions |
| 📊 **Admin** | Dashboard stats, user management, config hot-reload | Node Cloud Functions |

## Architecture

```
Frontend (React + Vite + Tailwind)
        │
        ▼ fetch /api/*
  middleware.js (Edge V8 — CORS + Auth guard)
        │
  ┌─────┼─────────┬──────────┐
  ▼     ▼         ▼          ▼
Edge Fn  Node Fn   Node Fn   Node Fn
KV Store (Commerce) (Payment) (AI + Admin)
```

## Tech Stack

- **Frontend:** React 18 · TypeScript · Vite · Tailwind CSS · React Router
- **Auth:** Edge Functions · KV Storage · Web Crypto (PBKDF2 + HMAC-SHA256 JWT)
- **Backend:** Node.js Cloud Functions · Express
- **Payment:** Stripe (full) · Alipay / WechatPay (stubs)
- **AI:** Any OpenAI-compatible API (GPT-4o, DeepSeek, Claude, etc.)
- **Theme:** Muted pastel green (`#a8d5ba`) with cream background

## Quick Start

### 1. Install dependencies

```bash
cd alans-shop
npm install
```

### 2. Configure environment

```bash
cp .env.example .env.local
```

Fill in your keys:

| Variable | How to get it |
|----------|--------------|
| `JWT_SECRET` | `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"` |
| `STRIPE_SECRET_KEY` | [Stripe Dashboard → API Keys](https://dashboard.stripe.com/apikeys) |
| `STRIPE_WEBHOOK_SECRET` | [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks) |
| `LLM_API_KEY` | [OpenAI](https://platform.openai.com/api-keys) or [DeepSeek](https://platform.deepseek.com/api_keys) |

### 3. Create KV namespace

Enable KV in the [EdgeOne Pages console](https://console.cloud.tencent.com/edgeone) → Create namespace → Bind as `auth_kv`.

### 4. Run locally

```bash
edgeone pages dev
# → http://localhost:8088
```

### 5. Deploy

```bash
edgeone pages deploy
```

## Project Structure

```
alans-shop/
├── index.html                          # Vite entry
├── middleware.js                        # Edge V8 — CORS + Auth guard
├── edgeone.json                        # EdgeOne Pages config
├── edge-functions/api/auth/            # Auth (Edge Functions, no npm)
│   ├── login.js
│   ├── register.js
│   ├── verify.js
│   └── oauth/[provider].js
├── cloud-functions/api/
│   ├── commerce/[[default]].js         # Cart, products, orders (Express)
│   ├── pay/[[default]].js              # Stripe checkout + webhooks (Express)
│   ├── ai/[[default]].js              # AI chat, recommendations (Express)
│   └── admin/[[default]].js           # Dashboard, config, users (Express)
└── src/
    ├── App.tsx                         # Router
    ├── components/
    │   ├── Layout.tsx                  # Navbar + footer
    │   ├── ChatWidget.tsx              # Floating AI assistant
    │   └── ui/                         # Button, Input, Card, Modal
    ├── lib/
    │   ├── api.ts                      # Fetch wrapper with auth
    │   ├── auth.ts                     # Login/register helpers
    │   └── types.ts                    # Shared TypeScript types
    └── pages/
        ├── Home.tsx, Shop.tsx, Cart.tsx, Checkout.tsx, ...
        ├── ai/Chat.tsx
        └── admin/Dashboard.tsx, Users.tsx, Settings.tsx, ...
```

## Pages

| Route | Page |
|-------|------|
| `/` | Landing page |
| `/shop` | Product catalog |
| `/product/:id` | Product detail |
| `/cart` | Shopping cart |
| `/checkout` | Stripe checkout |
| `/login` · `/register` | Authentication |
| `/chat` | Full-page AI assistant |
| `/admin` | Dashboard |
| `/admin/products` · `/orders` · `/users` · `/settings` | Admin panels |

## License

MIT
