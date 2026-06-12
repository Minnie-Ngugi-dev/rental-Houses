# 🏠 Nyumba v2.0 — Advanced Kenyan Property Rental Platform

> AI-Powered · Real-Time Chat · M-Pesa Payments · Elasticsearch Search · Scam Detection

---

## 🚀 What's New in v2.0

| Feature | Details |
|---|---|
| ✨ **AI Search** | Natural language queries via GPT-4o-mini |
| 💳 **M-Pesa** | Safaricom Daraja STK Push + escrow |
| 💬 **Real-Time Chat** | Socket.IO messaging between all user types |
| 🔍 **Elasticsearch** | Sub-second geo-aware property search |
| 🛡️ **Scam Detection** | AI-powered listing analysis |
| 📊 **Analytics** | Property views, agent scores, search tracking |
| 🔄 **Refresh Tokens** | Secure 15-min access + 30-day refresh tokens |
| ⚡ **Redis Cache** | Sessions, search cache, rate limiting |
| 🐳 **Docker** | Full stack containerization |
| 🚦 **CI/CD** | GitHub Actions → Render + Vercel |
| 📈 **Price Intelligence** | Market avg, anomaly detection |
| 🎯 **Smart Matching** | Scored property recommendations |

---

## Project Structure

```
nyumba/
├── backend/                  Node.js + Express API v2
│   └── src/
│       ├── config/           db, redis, elasticsearch, logger
│       ├── models/           User, Property, Message, Payment, Analytics...
│       ├── controllers/      auth, property, chat, payment, ai, admin...
│       ├── routes/           11 route modules
│       ├── middleware/        auth (JWT+refresh), rateLimiter, errorHandler
│       ├── services/
│       │   ├── ai/           NLP search, matching, scam detection, price AI
│       │   ├── mpesa/        Daraja STK push, callbacks, escrow
│       │   ├── search/       Elasticsearch indexing + search
│       │   ├── socket/       Socket.IO real-time chat + notifications
│       │   └── email/        Nodemailer + SendGrid templates
│       └── scripts/          DB seed with demo data
│
├── frontend/                 React 18 + Vite + Tailwind SPA v2
│   └── src/
│       ├── components/
│       │   ├── ai/           AISearchBar, PriceInsights, RecommendationStrip
│       │   ├── chat/         ChatWindow with real-time socket
│       │   ├── payment/      MpesaPayment with polling
│       │   └── common/       30+ reusable UI components
│       ├── pages/            26 pages across all roles + chat
│       ├── store/            authStore, uiStore, chatStore (Zustand)
│       └── services/         11 API service modules
│
├── docker/
│   ├── docker-compose.yml    API + Redis + Elasticsearch + Nginx
│   ├── Dockerfile.backend    Multi-stage production build
│   └── nginx.conf            Reverse proxy + SSL + rate limiting
│
└── .github/workflows/
    └── deploy.yml            Test → Build → Deploy CI/CD
```

---

## Quick Start

### Option A: Docker (recommended)

```bash
cp backend/.env.example backend/.env
# Fill in required values

cd docker
docker-compose up -d
```

Services start at:
- API: http://localhost:5000
- Elasticsearch: http://localhost:9200
- Redis: localhost:6379

### Option B: Local development

**Backend**
```bash
cd backend
cp .env.example .env       # Fill in your credentials
npm install
npm run seed               # Creates demo accounts + sample properties
npm run dev                # Starts on :5000 with nodemon
```

**Frontend**
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                # Starts on :5173
```

---

## Demo Accounts

| Role | Email | Password |
|------|-------|----------|
| Tenant | tenant@nyumba.ke | Password123! |
| Landlord | landlord@nyumba.ke | Password123! |
| Agent (Verified) | agent@nyumba.ke | Password123! |
| Admin | admin@nyumba.ke | Password123! |

---

## API Reference

Base URL: `http://localhost:5000/api/v1`

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /auth/register | Create account |
| POST | /auth/login | Login → access + refresh tokens |
| POST | /auth/refresh | Rotate access token |
| POST | /auth/logout | Blacklist token |
| POST | /auth/forgot-password | Send reset email |

### AI
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /ai/search | Natural language property search |
| POST | /ai/generate-description | AI listing description |
| POST | /ai/match-properties | Smart tenant-request matching |
| GET  | /ai/price-insights/:town/:type | Market price data |
| GET  | /ai/recommendations | Personalized picks |

### Payments
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /payments/mpesa/stk-push | Initiate M-Pesa payment |
| POST | /payments/mpesa/callback | Safaricom webhook |
| GET  | /payments/mpesa/status/:id | Poll payment status |
| POST | /payments/subscriptions | Subscribe to agent plan |

### Chat
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | /conversations | List user's conversations |
| POST | /conversations | Start/get conversation |
| GET  | /conversations/:id/messages | Load messages |
| POST | /conversations/:id/messages | Send message (REST fallback) |

### Properties
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | /properties | ES-powered search + filters |
| GET  | /properties/:id | Full details + similar |
| POST | /properties | Create listing (landlord/agent) |
| PATCH| /properties/:id/status | Toggle vacancy |
| GET  | /properties/:id/analytics | View/save stats (owner) |

---

## Environment Variables

### Required for core functionality
```
MONGODB_URI          MongoDB Atlas connection string
JWT_SECRET           Min 64 chars, random
JWT_REFRESH_SECRET   Min 64 chars, different from above
CLOUDINARY_*         For image uploads
```

### Required for AI features
```
OPENAI_API_KEY       GPT-4o-mini for NLP search + description generation
```

### Required for M-Pesa
```
MPESA_CONSUMER_KEY
MPESA_CONSUMER_SECRET
MPESA_PASSKEY
MPESA_SHORTCODE      174379 for sandbox
MPESA_CALLBACK_URL   Must be publicly accessible (use ngrok for dev)
```

### Optional but recommended
```
REDIS_URL            For caching, rate limiting, sessions
ELASTICSEARCH_URL    For advanced search (falls back to MongoDB)
SENDGRID_API_KEY     For email notifications
```

---

## Architecture Highlights

### Token Flow
```
Login → { accessToken (15m), refreshToken (30d) }
Request → Bearer accessToken
401 → POST /auth/refresh → new accessToken
Logout → blacklist token in Redis
```

### Search Flow
```
Query → Elasticsearch (geo + fuzzy + boosted) → MongoDB hydration → Response
Fallback: Elasticsearch down → MongoDB text search
Cache: 2-minute Redis cache per query signature
```

### M-Pesa Flow
```
User clicks Pay → POST /payments/mpesa/stk-push
→ Daraja API → STK Push to user's phone
→ User enters PIN
→ Safaricom POST /payments/mpesa/callback
→ Update payment status → notify user via Socket.IO
```

### Real-Time Chat Flow
```
User opens Messages → Socket.IO connects with JWT
→ join_conversation event → server validates
→ send_message event → saved to MongoDB
→ broadcast to conv room → all participants receive
→ typing_start/stop events → real-time indicator
```

---

## Deployment

### Backend → Render
1. New Web Service → connect GitHub
2. Build: `cd backend && npm install`
3. Start: `node server.js`
4. Set all env vars from `.env.example`
5. Add Redis (Render Redis or Redis Cloud)

### Frontend → Vercel
1. Import repo → set root to `frontend`
2. `VITE_API_URL=https://your-render-url.onrender.com/api/v1`
3. Deploy

### Elasticsearch (production)
- Elastic Cloud: https://cloud.elastic.co (free tier available)
- Or Bonsai.io for managed Elasticsearch on Heroku/Render

---

## Scaling Notes

| Load | Strategy |
|------|----------|
| 1K users | Single Render instance + Redis Cloud |
| 10K users | Redis cache aggressive, ES cluster |
| 100K users | Horizontal scaling, CDN images, read replicas |
| 1M users | Microservices split, Kafka events, K8s |

See `BLUEPRINT.md` for full architecture documentation.
