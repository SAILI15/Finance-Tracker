# Finance Tracker — MERN Stack

A secure, full-stack personal finance tracker: bank accounts, loans/EMIs, credit &
debit cards, income/expense transactions, dashboard analytics, and a finance
health score. Rebuilt from a localStorage HTML/CSS/JS prototype into a
production-shaped MERN app.

**Stack:** React (Vite) · Node.js · Express · MongoDB · Mongoose · JWT · Zod

---

## 1. Folder Structure

```
mern-finance-tracker/
├── backend/
│   ├── server.js                 # entry point, connects DB, starts server
│   ├── .env.example
│   └── src/
│       ├── app.js                # express app + all security middleware
│       ├── config/db.js
│       ├── models/                # User, BankAccount, Loan, CreditCard, DebitCard, Transaction
│       ├── controllers/           # business logic, one file per resource
│       ├── routes/                # thin route definitions -> controllers
│       ├── middleware/            # auth, error handling, validation, rate limiting
│       ├── validators/index.js    # all Zod schemas
│       └── utils/                 # asyncHandler, ApiError, JWT, AES encryption, health score
│
└── frontend/
    ├── index.html
    ├── .env.example
    └── src/
        ├── main.jsx / App.jsx     # router + layout
        ├── context/AuthContext.jsx
        ├── api/                   # axios client + grouped endpoint calls
        ├── components/
        │   ├── layout/            # Sidebar, ProtectedRoute, AdminRoute
        │   ├── common/            # Modal, StatCard, EmptyState
        │   └── forms/             # one form component per entity
        ├── pages/                 # one page per route
        ├── utils/format.js
        └── styles/index.css
```

## 2. Features

- Email/password auth, JWT in an httpOnly cookie, bcrypt-style hashing
- Role-based access: `user` and `admin`
- Bank accounts (encrypted account number, masked display)
- Loans/EMIs with due date, missed-EMI count, overdue/due-soon status
- Credit cards (limit, used, available, utilization, statement/due date)
- Debit cards (linked to a bank account, daily limit)
- Income/expense transactions with filters (type, category, date range)
- Dashboard: balance, monthly income/expense, savings, upcoming EMIs, overdue count, finance health score
- Reports: monthly summary + category breakdown + savings rate
- Admin panel: list users, promote/demote, activate/deactivate

**Dropped from the original app:** Investments/SIPs and Groups — they weren't
in your "Core requirement" list, so they were left out rather than guessed at.
Straightforward to add later following the same model/controller/route pattern.

## 3. Local Setup

### Backend
```bash
cd backend
npm install
cp .env.example .env        # fill in real values, see below
npm run dev                 # nodemon, http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:5000/api
npm run dev                 # http://localhost:5173
```

### Backend environment variables
| Variable | Purpose |
|---|---|
| `PORT` | API port (default 5000) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `JWT_SECRET` | Signs auth tokens — long random string |
| `JWT_EXPIRES_IN` | Token lifetime, e.g. `7d` |
| `ENCRYPTION_KEY` | AES-256 key for encrypting bank account numbers |
| `CLIENT_URL` | Exact frontend origin, for CORS |

Generate strong secrets:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## 4. API Routes

All routes below (except register/login/logout/health) require the `token`
cookie set by login. Admin routes additionally require `role: admin`.

| Method | Route | Description |
|---|---|---|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login, sets cookie |
| POST | `/api/auth/logout` | Clear cookie |
| GET | `/api/auth/me` | Current user |
| PATCH | `/api/users/profile` | Update name/phone/creditScore |
| PATCH | `/api/users/password` | Change password |
| GET/POST | `/api/banks` | List / create bank account |
| PATCH/DELETE | `/api/banks/:id` | Update / delete |
| GET/POST | `/api/loans` | List / create loan |
| PATCH/DELETE | `/api/loans/:id` | Update / delete |
| PATCH | `/api/loans/:id/mark-paid` | Advance EMI to next cycle |
| GET/POST | `/api/credit-cards` | List / create |
| PATCH/DELETE | `/api/credit-cards/:id` | Update / delete |
| GET/POST | `/api/debit-cards` | List / create |
| PATCH/DELETE | `/api/debit-cards/:id` | Update / delete |
| GET/POST | `/api/transactions` | List (filters: type, category, startDate, endDate) / create |
| PATCH/DELETE | `/api/transactions/:id` | Update / delete |
| GET | `/api/dashboard/summary` | All dashboard stats + health score |
| GET | `/api/reports/monthly?month=YYYY-MM` | Income/expense/savings + category breakdown |
| GET | `/api/reports/trend?months=6` | Income vs expense trend |
| GET | `/api/admin/users` | List all users (admin) |
| GET | `/api/admin/stats` | Platform counts (admin) |
| PATCH | `/api/admin/users/:id/role` | Change role (admin) |
| PATCH | `/api/admin/users/:id/status` | Activate/deactivate (admin) |

## 5. Security Checklist

- [x] Passwords hashed (bcrypt-compatible, salt rounds 12) — see note below
- [x] JWT in httpOnly cookie (`secure` + `sameSite:none` in production)
- [x] No CVV, OTP, PIN, net-banking password, or UPI PIN fields anywhere in the schema
- [x] Only last-4 digits stored for credit/debit cards
- [x] Bank account numbers AES-256-GCM encrypted at rest, never returned by the API — only the masked last 4
- [x] Helmet security headers
- [x] CORS locked to a single explicit origin, `credentials: true`
- [x] express-rate-limit: 300 req/15min general, 20 req/15min on login/register
- [x] express-mongo-sanitize against NoSQL injection
- [x] hpp against HTTP parameter pollution
- [x] Body size capped at 10kb
- [x] Centralized error handler — no stack traces leak in production
- [x] Every document has a `user` field; every query filters by `req.user._id`
- [x] `trust proxy` set for correct secure-cookie/rate-limit behavior behind Render/Vercel

**Honest deviation:** the spec said "bcrypt" — this uses `bcryptjs` (same
algorithm, pure JS) instead of native `bcrypt`, specifically to avoid
node-gyp/native-build failures on Render/Vercel's ephemeral build images. Drop-in
swap if you specifically need the native package.

## 6. Finance Health Score — how it works

`backend/src/utils/financeHealthScore.js` combines four inputs into a 0–100
score: self-reported credit score (40 pts), missed EMIs (-5 pts each, up to 25),
overdue loan amount (up to 20 pts), average credit utilization (up to 15 pts).

**This is an illustrative heuristic, not a real credit-bureau formula.** It's
transparent and tunable, but don't present it to end users as authoritative
financial advice — the code comments say the same thing.

## 7. Deployment

**Database — MongoDB Atlas**
1. Create a free cluster → Database Access: add a user → Network Access: allow `0.0.0.0/0` (or your host's IP)
2. Copy the connection string into `MONGO_URI`

**Backend — Render** (Railway is nearly identical)
1. New Web Service → connect your repo → root directory `backend`
2. Build command: `npm install` · Start command: `npm start`
3. Add env vars: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, `ENCRYPTION_KEY`, `CLIENT_URL`, `NODE_ENV=production`
4. Deploy, note the URL (e.g. `https://finance-api.onrender.com`)

**Frontend — Vercel** (Netlify is nearly identical)
1. Import repo → root directory `frontend` → framework preset: Vite
2. Build command: `npm run build` · Output directory: `dist`
3. Env var: `VITE_API_URL=https://finance-api.onrender.com/api`
4. Deploy, note the URL (e.g. `https://finance-tracker.vercel.app`)

**Wire them together**
1. Update the backend's `CLIENT_URL` to the deployed frontend URL → redeploy backend
2. Cross-site cookies need `secure: true` + `sameSite: none`, already handled by `NODE_ENV=production` in `authController.js`
3. Render free tier cold-starts after inactivity — first request after idle will be slow, that's normal

## 8. What Changed from the localStorage Version, and Why

| Old (localStorage) | New (MERN) | Why |
|---|---|---|
| Data in browser `localStorage` | MongoDB via Mongoose | Persists across devices/browsers; queryable; survives cache clears |
| No login | JWT + bcrypt, httpOnly cookie | Real auth instead of "click login to enter" |
| No ownership model | Every doc has `user`, every query filtered | Multi-user support; one user can't see another's data |
| `innerHTML` template strings for every list | React JSX | JSX escapes values by default, closing off a stored-XSS path the old template-string rendering left open for fields like description/category |
| Only `required` HTML attributes | Zod schemas validated server-side | Client-side validation is cosmetic; server-side is enforced |
| Full account number sat in plain text | AES-256-GCM encrypted, last-4 only ever returned | Matches your "encrypt server-side" requirement |
| No rate limiting / headers | Helmet, rate limiting, sanitization, HPP | Baseline hardening for a public-facing app |
| Separate Income and Expense pages/arrays | One `Transaction` model with a `type` field | Simpler queries, one aggregation pipeline covers both for reports |
| No roles | `user` / `admin` with route-level and UI-level guards | You asked for RBAC |
| — | Debit cards, finance health score | New features from your spec, not in the original app |
| Investments (SIPs) & Groups pages | Removed | Not in your "Core requirement" list — flagging this rather than silently dropping it |

## 9. Known Limitations (be aware, not hidden)

- Single JWT cookie (7-day expiry), no refresh-token rotation/revocation list
- No email verification or "forgot password" flow
- No account lockout after N failed logins (rate limiting slows brute force, doesn't stop it outright)
- Credit card "overdue" status is a day-of-month heuristic, not real billing-cycle payment tracking
- Loan payoff on "Mark Paid" reduces outstanding by a flat EMI amount (no real amortization schedule split between principal/interest)
- No automated test suite, CI/CD, or structured logging/monitoring (e.g. Sentry)
- `ENCRYPTION_KEY` lives in an env var, not a KMS/secrets manager — fine for a portfolio project, not what you'd do at a bank
- Manual entry only — no real Open Banking / Account Aggregator integration with actual banks

None of these block using or demoing the app; they're the honest list of what
a production version would need next.
