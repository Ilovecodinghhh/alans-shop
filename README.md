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

### 1. Clone and install

```bash
git clone https://github.com/Ilovecodinghhh/alans-shop.git
cd alans-shop
npm install
```

### 2. Install EdgeOne CLI

```bash
npm install -g edgeone
```

### 3. Login to EdgeOne

The EdgeOne CLI requires a Tencent Cloud account. This step opens a browser for OAuth login.

```bash
edgeone login
```

> ⚠️ This must be done on a machine with a browser. It cannot be completed on headless servers.

### 4. Create KV namespace

The Auth module stores users, sessions, and rate-limit data in EdgeOne KV.

1. Open the [EdgeOne Pages console](https://console.cloud.tencent.com/edgeone)
2. Go to **Pages** → your project (or create one)
3. Navigate to **KV Storage** → **Create Namespace**
4. Name it anything (e.g. `alans-shop-auth`)
5. **Bind** the namespace to your project with the variable name **`auth_kv`**

### 5. Configure environment variables

```bash
cp .env.example .env.local
```

Generate a JWT secret:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

Then edit `.env.local` and fill in your keys:

| Variable | Required | How to get it |
|----------|----------|--------------|
| `JWT_SECRET` | ✅ | Paste the output from the command above |
| `STRIPE_SECRET_KEY` | ✅ for payments | [Stripe Dashboard → API Keys](https://dashboard.stripe.com/apikeys) (starts with `sk_test_`) |
| `STRIPE_WEBHOOK_SECRET` | ✅ for payments | [Stripe Dashboard → Webhooks](https://dashboard.stripe.com/webhooks) → Add endpoint `https://your-site/api/pay/webhook/stripe` → copy signing secret (starts with `whsec_`) |
| `LLM_API_KEY` | ✅ for AI chat | [OpenAI](https://platform.openai.com/api-keys) or [DeepSeek](https://platform.deepseek.com/api_keys) |
| `LLM_ENDPOINT` | Optional | Defaults to OpenAI. For DeepSeek: `https://api.deepseek.com/v1/chat/completions` |
| `LLM_MODEL` | Optional | Defaults to `gpt-4o-mini`. For DeepSeek: `deepseek-chat` |
| `SITE_URL` | ✅ for deploy | Your deployed URL, e.g. `https://alans-shop.edgeone.cool` (use `http://localhost:8088` for local dev) |

### 6. Run locally

```bash
edgeone pages dev
```

This starts the full-stack dev server at **http://localhost:8088** with:
- Edge Functions (Auth, Middleware)
- Node Cloud Functions (Commerce, Pay, AI, Admin)
- KV Storage bindings
- Vite frontend with hot reload

**Frontend-only preview** (no backend APIs):

```bash
npx vite
# → http://localhost:5173
```

### 7. Verify it works

- [ ] Homepage renders at `http://localhost:8088`
- [ ] Register a new account at `/register`
- [ ] Login at `/login`
- [ ] Browse products at `/shop`
- [ ] Add items to cart and view `/cart`
- [ ] AI chat responds at `/chat` (requires `LLM_API_KEY`)
- [ ] Admin dashboard loads at `/admin` (requires admin role)

### 8. Deploy to EdgeOne Pages

```bash
edgeone pages deploy
```

After deployment, set your environment variables in the EdgeOne Pages console:
1. Open project → **Settings** → **Environment Variables**
2. Add each key-value pair from `.env.local`
3. Update `SITE_URL` to your production URL
4. Set up the Stripe webhook endpoint to point to your deployed URL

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
