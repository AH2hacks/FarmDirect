---
description: Clause Opus 4.6 – FarmDirect Backend Development Plan (Flask + Supabase + AI)
---

# 🏗️ CLAUSE OPUS 4.6 — COMPLETE BACKEND DEVELOPMENT PLAN

> **Project:** FarmDirect – AI-Powered Agricultural Marketplace
> **Stack:** Flask · Supabase (PostgreSQL) · SQLAlchemy · JWT · Scikit-learn · Prophet · Razorpay · Docker

---

## 📁 Final Project Structure (Target State)

```
farmdirect/
├── app/
│   ├── __init__.py              # Flask app factory
│   ├── config.py                # Config management (dev/prod/test)
│   ├── extensions.py            # DB, JWT, Babel, Scheduler init
│   ├── models/
│   │   ├── __init__.py
│   │   ├── user.py              # User / Role model
│   │   ├── product.py           # Product / Crop listing model
│   │   ├── order.py             # Order lifecycle model
│   │   ├── transaction.py       # Payment transaction model
│   │   └── logistics.py         # Logistics & delivery model
│   ├── auth/
│   │   ├── __init__.py
│   │   ├── routes.py            # /register, /login, /profile
│   │   ├── decorators.py        # role_required, jwt_required wrappers
│   │   └── utils.py             # Password hashing, token helpers
│   ├── marketplace/
│   │   ├── __init__.py
│   │   ├── routes.py            # Product CRUD, browse, filter
│   │   └── utils.py
│   ├── orders/
│   │   ├── __init__.py
│   │   ├── routes.py            # Order lifecycle endpoints
│   │   └── utils.py
│   ├── ai/
│   │   ├── __init__.py
│   │   ├── routes.py            # /ai/price-suggestion, /ai/forecast, /ai/match
│   │   ├── price_engine.py      # Linear Regression price model
│   │   ├── forecast_engine.py   # Prophet demand forecast
│   │   ├── matching_engine.py   # Smart buyer-seller matching
│   │   └── training.py          # Train / validate / save loop
│   ├── logistics/
│   │   ├── __init__.py
│   │   ├── routes.py            # Route calc, tracking
│   │   └── utils.py
│   ├── payments/
│   │   ├── __init__.py
│   │   ├── routes.py            # Razorpay integration
│   │   └── utils.py
│   ├── admin/
│   │   ├── __init__.py
│   │   └── routes.py            # /admin/users, /admin/transactions, /admin/ai-metrics
│   ├── scheduler/
│   │   ├── __init__.py
│   │   └── jobs.py              # Background tasks
│   └── i18n/
│       ├── __init__.py
│       └── translations/        # Flask-Babel .po files
├── migrations/                  # Alembic migrations
├── tests/
│   ├── test_auth.py
│   ├── test_marketplace.py
│   ├── test_orders.py
│   ├── test_ai.py
│   ├── test_payments.py
│   └── test_logistics.py
├── ai_models/                   # Serialized ML models (.pkl)
├── logs/                        # Structured log files
├── Dockerfile
├── docker-compose.yml
├── requirements.txt
├── .env.example
├── .env
├── run.py                       # Entry point
└── README.md
```

---

## 🟣 CLAUSE 1 — Core Infrastructure Initialization (Week 1, Part A)

### Phase 1.1 — Environment Initialization
| Step | Action | Files Created / Modified |
|------|--------|------------------------|
| 1 | Create project directory structure | All folders above |
| 2 | Initialize `requirements.txt` with core deps | `requirements.txt` |
| 3 | Create `.env.example` with all env vars | `.env.example` |
| 4 | Build `app/config.py` (Dev / Prod / Test) | `app/config.py` |
| 5 | Implement structured logging | `app/__init__.py` |
| 6 | Create Flask app factory (`create_app`) | `app/__init__.py` |
| 7 | Create `run.py` entry point | `run.py` |

**Validation:** `flask run` starts without errors, logs appear in console.

### Phase 1.2 — Database Integration
| Step | Action | Files |
|------|--------|-------|
| 1 | Configure SQLAlchemy with Supabase connection string | `app/extensions.py` |
| 2 | Create `User` model (id, name, email, password_hash, role, region, language, created_at) | `app/models/user.py` |
| 3 | Create `Product` model (id, farmer_id, crop_name, quantity, price, region, status, created_at, updated_at) | `app/models/product.py` |
| 4 | Create `Order` model (id, buyer_id, product_id, quantity, total_price, status, created_at, updated_at) | `app/models/order.py` |
| 5 | Create `Transaction` model (id, order_id, razorpay_order_id, razorpay_payment_id, status, amount) | `app/models/transaction.py` |
| 6 | Create `Logistics` model (id, order_id, origin, destination, distance_km, status, estimated_delivery) | `app/models/logistics.py` |
| 7 | Initialize Alembic, run first migration | `migrations/` |
| 8 | Write CRUD smoke test on Users table | `tests/test_auth.py` |

**Validation:** CRUD test passes · DB connectivity logs verified · Tables visible in Supabase.

### Phase 1.3 — Authentication Layer
| Step | Action | Files |
|------|--------|-------|
| 1 | Setup Flask-JWT-Extended | `app/extensions.py` |
| 2 | Implement `POST /register` (farmer / buyer role selection) | `app/auth/routes.py` |
| 3 | Implement `POST /login` (returns JWT access + refresh token) | `app/auth/routes.py` |
| 4 | Implement `GET /profile` (JWT-protected) | `app/auth/routes.py` |
| 5 | Build `@role_required('farmer')` / `@role_required('buyer')` decorator | `app/auth/decorators.py` |
| 6 | Password hashing with Werkzeug | `app/auth/utils.py` |
| 7 | Write auth integration tests | `tests/test_auth.py` |

**✅ Clause 1 Exit Gate:** Register → Login → Receive JWT → Access protected /profile endpoint. All tests pass.

---

## 🟢 CLAUSE 2 — Marketplace Core Engine (Week 1, Part B)

### Phase 2.1 — Product Management System
| Step | Action | Endpoint |
|------|--------|----------|
| 1 | `POST /products` — Farmer adds product (JWT + role_required('farmer')) | Create |
| 2 | `PUT /products/<id>` — Update product | Update |
| 3 | `DELETE /products/<id>` — Remove listing | Delete |
| 4 | `GET /products` — List all (with pagination) | Read |
| 5 | `GET /products?region=X&crop=Y` — Filter by region/crop | Filter |
| 6 | `GET /products/<id>` — Single product detail | Read |

**Validation:** Farmer can CRUD products; buyer cannot create.

### Phase 2.2 — Buyer Marketplace Access
| Step | Action | Endpoint |
|------|--------|----------|
| 1 | `GET /marketplace` — Browse all active listings | Browse |
| 2 | `GET /marketplace?crop=X&min_price=Y&max_price=Z&location=W` — Advanced filter | Filter |
| 3 | `GET /marketplace/search?q=wheat` — Keyword search | Search |

**Validation:** Buyers can browse & filter, results paginated.

### Phase 2.3 — Order Lifecycle Engine
| Step | Action | Status Transitions |
|------|--------|--------------------|
| 1 | `POST /orders` — Buyer places order → status=`created` | Created |
| 2 | `PATCH /orders/<id>/confirm` — Farmer confirms → `confirmed` | Confirmed |
| 3 | `PATCH /orders/<id>/status` — Update status (payment, transit, delivered) | State Machine |
| 4 | `GET /orders` — List user's orders | Read |
| 5 | `GET /orders/<id>` — Order detail | Read |
| 6 | Order state machine validation (prevent invalid transitions) | Logic |
| 7 | Write order flow integration test | `tests/test_orders.py` |

**Order State Machine:**
```
Created → Pending Payment → Confirmed → In Transit → Delivered
                                                    ↘ Cancelled
```

**✅ Clause 2 Exit Gate:** Complete buying flow works end-to-end without AI. Simulated transaction test passes. Database integrity verified.

---

## 🔵 CLAUSE 3 — AI Intelligence Layer (Week 2)

### Phase 3.1 — AI Price Recommendation Engine
| Step | Action | Details |
|------|--------|---------|
| 1 | Create historical market price dataset (seed data or CSV) | `ai_models/market_data.csv` |
| 2 | Build LinearRegression model (scikit-learn) | `app/ai/price_engine.py` |
| 3 | Features: crop_type, region, season, supply_quantity | Model Input |
| 4 | Train → Validate → Serialize to `.pkl` | `ai_models/price_model.pkl` |
| 5 | `GET /ai/price-suggestion?crop=X&region=Y&quantity=Z` | API Endpoint |
| 6 | Fallback: return last known market price if model fails | Risk Mitigation |

### Phase 3.2 — Demand Forecasting
| Step | Action | Details |
|------|--------|---------|
| 1 | Aggregate order history by crop + date | Data Prep |
| 2 | Build Prophet model per top crop | `app/ai/forecast_engine.py` |
| 3 | 7-day rolling demand prediction | Forecast Window |
| 4 | `GET /ai/forecast?crop=X` | API Endpoint |
| 5 | Cache predictions (refresh daily via scheduler) | Performance |

### Phase 3.3 — Buyer-Seller Smart Matching
| Step | Action | Details |
|------|--------|---------|
| 1 | Calculate location proximity score (Haversine formula) | `app/ai/matching_engine.py` |
| 2 | Analyze buyer's past purchase patterns | Pattern Score |
| 3 | Combine with current crop demand score | Demand Score |
| 4 | Weighted composite score → ranked results | Algorithm |
| 5 | `GET /ai/match?buyer_id=X` | API Endpoint |

### 🔁 AI Iteration Loop (Clause Opus Feature)
```
1. Train model on latest data
2. Validate accuracy (RMSE / MAE / R²)
3. Log model score to DB / file
4. Compare with previous best
5. Save best model only
6. Expose model metrics via /admin/ai-metrics
```

**Validation Gate:**
- [ ] AI response time < 1.5 seconds
- [ ] Price model R² > 0.70
- [ ] Forecast MAPE < 30%

**✅ Clause 3 Exit Gate:** All three AI services return valid responses within latency budget. Model metrics logged and accessible.

---

## 🟡 CLAUSE 4 — Logistics & Payments Integration (Week 3)

### Phase 4.1 — Logistics Route Engine
| Step | Action | Endpoint |
|------|--------|----------|
| 1 | Implement Haversine distance calculation | `app/logistics/utils.py` |
| 2 | Route optimization (nearest-first greedy or Google Maps API) | `app/logistics/utils.py` |
| 3 | `POST /logistics/calculate` — Distance + ETA | API |
| 4 | `GET /logistics/<order_id>/track` — Delivery status | API |
| 5 | `PATCH /logistics/<order_id>/status` — Update status | API |

### Phase 4.2 — Razorpay Payment Integration
| Step | Action | Endpoint |
|------|--------|----------|
| 1 | `POST /payments/create-order` — Create Razorpay order | API |
| 2 | `POST /payments/verify` — Verify payment signature | API |
| 3 | Signature validation (HMAC SHA256) | Security |
| 4 | Update order status after successful payment | Logic |
| 5 | Handle payment failure / retry logic | Resilience |
| 6 | Webhook endpoint for async payment updates | `POST /payments/webhook` |

**Security Validation:**
- [ ] Payment replay attack protection (idempotency key)
- [ ] Token tampering test
- [ ] Signature mismatch returns 400

**✅ Clause 4 Exit Gate:** End-to-end purchase works — Browse → Order → Pay (Razorpay test mode) → Confirm → Track. All payment security tests pass.

---

## 🟠 CLAUSE 5 — Scalability & Optimization (Week 4)

### Phase 5.1 — Performance Optimization
| Step | Action | Impact |
|------|--------|--------|
| 1 | Add DB indexes on frequently queried columns | Query Speed |
| 2 | Implement Redis caching (optional — in-memory fallback) | Response Time |
| 3 | Enable gzip compression (Flask-Compress) | Bandwidth |
| 4 | Add request rate limiting (Flask-Limiter) | DDoS protection |
| 5 | Connection pooling for Supabase | DB Stability |

### Phase 5.2 — Background Job Scheduling
| Step | Action | Schedule |
|------|--------|----------|
| 1 | Setup APScheduler with Flask | `app/scheduler/` |
| 2 | Job: Refresh market prices (daily) | `cron: 0 6 * * *` |
| 3 | Job: Retrain AI models (weekly) | `cron: 0 0 * * 0` |
| 4 | Job: Expire old listings (daily) | `cron: 0 0 * * *` |
| 5 | Job: Refresh demand forecasts (daily) | `cron: 0 7 * * *` |

### Phase 5.3 — Multilingual API Layer
| Step | Action | Details |
|------|--------|---------|
| 1 | Integrate Flask-Babel | `app/i18n/` |
| 2 | Store preferred language per user | `User.language` |
| 3 | Translate API error messages (en, hi, mr, etc.) | `.po` files |
| 4 | Accept `Accept-Language` header | Middleware |

**Validation Gate:**
- [ ] Stress test: 100+ concurrent users (Locust/wrk)
- [ ] p95 response time < 500ms
- [ ] DB connections stable under load

**✅ Clause 5 Exit Gate:** System handles concurrent load gracefully. Background jobs execute on schedule. Multilingual responses work.

---

## 🔴 CLAUSE 6 — Governance, Monitoring & Deployment (Week 5)

### Phase 6.1 — Logging & Monitoring
| Step | Action | Details |
|------|--------|---------|
| 1 | Structured JSON logging (Python `logging` + custom formatter) | All modules |
| 2 | Request/Response logging middleware | `app/__init__.py` |
| 3 | Error tracking with exception handlers | `app/__init__.py` |
| 4 | API latency metrics (per-endpoint timing) | Middleware |

### Phase 6.2 — Admin Analytics Engine
| Step | Endpoint | Returns |
|------|----------|---------|
| 1 | `GET /admin/users` | User stats, registrations over time |
| 2 | `GET /admin/transactions` | Revenue, payment success rate |
| 3 | `GET /admin/ai-metrics` | Model accuracy, retraining history |
| 4 | `GET /admin/system-health` | Uptime, DB connections, scheduler status |

### Phase 6.3 — Deployment Pipeline
| Step | Action | Details |
|------|--------|---------|
| 1 | Create `Dockerfile` (Python 3.11 slim) | Container |
| 2 | Create `docker-compose.yml` (app + redis) | Orchestration |
| 3 | Configure Gunicorn as WSGI server | Production Server |
| 4 | Deploy to Render (Web Service) | Hosting |
| 5 | Connect Supabase production DB | Database |
| 6 | Set environment variables in Render dashboard | Config |
| 7 | Setup health check endpoint `GET /health` | Monitoring |

### Phase 6.4 — Final Validation Matrix
| Test Type | Method | Status |
|-----------|--------|--------|
| Auth Security | JWT tampering, expired token, wrong role | ☐ |
| AI Accuracy | R² > 0.70, response < 1.5s | ☐ |
| Payment Flow | Razorpay test mode end-to-end | ☐ |
| Logistics Flow | Distance calc, status updates | ☐ |
| Role Access Control | Farmer vs Buyer vs Admin endpoints | ☐ |
| API Latency | p95 < 500ms under load | ☐ |
| Data Integrity | Foreign key constraints, cascades | ☐ |
| Error Handling | 4xx / 5xx responses correct | ☐ |

**✅ Clause 6 Exit Gate:** App deployed, health check green, all validation matrix items pass.

---

## 📊 Complete API Endpoint Summary

### Auth
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | `/register` | ✗ | — |
| POST | `/login` | ✗ | — |
| GET | `/profile` | ✓ | Any |

### Marketplace
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | `/products` | ✓ | Farmer |
| PUT | `/products/<id>` | ✓ | Farmer (owner) |
| DELETE | `/products/<id>` | ✓ | Farmer (owner) |
| GET | `/products` | ✓ | Any |
| GET | `/products/<id>` | ✓ | Any |
| GET | `/marketplace` | ✓ | Buyer |
| GET | `/marketplace/search` | ✓ | Buyer |

### Orders
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | `/orders` | ✓ | Buyer |
| GET | `/orders` | ✓ | Any |
| GET | `/orders/<id>` | ✓ | Owner |
| PATCH | `/orders/<id>/confirm` | ✓ | Farmer |
| PATCH | `/orders/<id>/status` | ✓ | Farmer/Admin |

### AI
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| GET | `/ai/price-suggestion` | ✓ | Any |
| GET | `/ai/forecast` | ✓ | Any |
| GET | `/ai/match` | ✓ | Buyer |

### Logistics
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | `/logistics/calculate` | ✓ | Any |
| GET | `/logistics/<order_id>/track` | ✓ | Owner |
| PATCH | `/logistics/<order_id>/status` | ✓ | Admin |

### Payments
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| POST | `/payments/create-order` | ✓ | Buyer |
| POST | `/payments/verify` | ✓ | Buyer |
| POST | `/payments/webhook` | ✗ (sig) | — |

### Admin
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| GET | `/admin/users` | ✓ | Admin |
| GET | `/admin/transactions` | ✓ | Admin |
| GET | `/admin/ai-metrics` | ✓ | Admin |
| GET | `/admin/system-health` | ✓ | Admin |

### System
| Method | Endpoint | Auth | Role |
|--------|----------|------|------|
| GET | `/health` | ✗ | — |

---

## 🧩 Risk Containment Strategy

| Risk | Mitigation | Fallback |
|------|-----------|----------|
| AI Inaccuracy | Continuous validation loop, R² threshold | Return real-time market price |
| Payment Failure | Idempotency keys, retry logic | Manual verification + webhook reconciliation |
| Logistics API Failure | Timeout + circuit breaker | Manual override option, Haversine fallback |
| DB Overload | Connection pooling, indexes, query optimization | Read replicas (Supabase Pro) |
| JWT Compromise | Short expiry, refresh tokens, token revocation list | Force re-login |
| High Latency | Caching, compression, CDN | Graceful degradation |

---

## 🚀 Getting Started

```bash
# 1. Clone & setup
cd farmdirect
python -m venv venv
venv\Scripts\activate       # Windows
pip install -r requirements.txt

# 2. Configure environment
copy .env.example .env
# Edit .env with your Supabase URL, JWT secret, Razorpay keys

# 3. Initialize database
flask db init
flask db migrate -m "initial"
flask db upgrade

# 4. Run dev server
python run.py
```
