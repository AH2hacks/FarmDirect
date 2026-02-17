<p align="center">
  <img src="https://img.shields.io/badge/FarmDirect-AI%20Marketplace-2E7D32?style=for-the-badge&logo=sprout&logoColor=white" alt="FarmDirect Banner" />
</p>

<h1 align="center">🌾 FarmDirect — AI-Powered Direct Marketplace for Farmers</h1>

<p align="center">
  <em>Bridging the gap between farmers and consumers through AI-driven pricing, smart logistics, and real-time market insights.</em>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Flask-3.0+-black?style=flat-square&logo=flask" />
  <img src="https://img.shields.io/badge/React-18.2-61DAFB?style=flat-square&logo=react" />
  <img src="https://img.shields.io/badge/Vite-5.0-646CFF?style=flat-square&logo=vite" />
  <img src="https://img.shields.io/badge/Firebase-Auth-FFCA28?style=flat-square&logo=firebase" />
  <img src="https://img.shields.io/badge/PostgreSQL-Supabase-336791?style=flat-square&logo=postgresql" />
  <img src="https://img.shields.io/badge/scikit--learn-ML-F7931E?style=flat-square&logo=scikitlearn" />
  <img src="https://img.shields.io/badge/Docker-Ready-2496ED?style=flat-square&logo=docker" />
  <img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" />
</p>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
- [Environment Variables](#-environment-variables)
- [API Reference](#-api-reference)
- [AI / Machine Learning](#-ai--machine-learning)
- [Frontend Pages](#-frontend-pages)
- [Deployment](#-deployment)
- [Screenshots](#-screenshots)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

**FarmDirect** is a full-stack AI-powered marketplace that directly connects **farmers** with **consumers**, eliminating middlemen and ensuring fair pricing. The platform leverages machine learning for dynamic price recommendations, demand forecasting, and smart buyer-seller matching — all wrapped in a modern, multilingual, mobile-friendly interface.

### 🎯 Problem Statement

Indian farmers often lose **20–40%** of their revenue to intermediaries. FarmDirect solves this by providing:

- A **direct marketplace** where farmers list produce and consumers buy at fair prices.
- **AI-driven pricing** that suggests optimal prices based on crop type, region, season, and quantity.
- **Real-time logistics** with route calculation, cost estimation, and delivery tracking.
- **Government scheme discovery** so farmers never miss beneficial subsidies.

---

## ✨ Key Features

### 👨‍🌾 For Farmers
| Feature | Description |
|---------|-------------|
| **Product Management** | Add, edit, delete produce listings with pricing, quantity, and category |
| **AI Price Suggestions** | ML-powered optimal pricing based on crop, region, season, and volume |
| **Market Insights** | 7-day demand forecasts, price trends, and regional analytics |
| **Weather Dashboard** | Real-time weather data with farming advisories (OpenWeatherMap API) |
| **Government Schemes** | Curated database of 32+ government schemes (PM-KISAN, PMFBY, etc.) |
| **Export Guidance** | International trade regulations, documentation, and compliance info |
| **Logistics & Transportation** | Route calculator with real driving distances (LocationIQ), cost estimates, and delivery tracking |
| **UPI Payments** | Receive payments directly via UPI with transaction tracking |
| **Tutorials** | Embedded video tutorials for modern farming techniques |

### 🛒 For Consumers (Buyers)
| Feature | Description |
|---------|-------------|
| **Marketplace Browsing** | Search, filter, and sort fresh produce by category, price, and region |
| **Shopping Cart** | Add items, update quantities, and checkout seamlessly |
| **Smart Matching** | AI recommends products based on purchase history and preferences |
| **Order Management** | Track orders from placement to delivery in real time |
| **UPI Payments** | Pay directly via UPI deep links |

### 🔐 For Admins
| Feature | Description |
|---------|-------------|
| **Analytics Dashboard** | Platform-wide stats — users, revenue, orders, and growth metrics |
| **User Management** | View and manage farmer/consumer accounts |
| **Transaction Monitoring** | Track all payment transactions with status filtering |
| **AI Model Metrics** | Monitor ML model performance (R² score, MAE, RMSE) |
| **System Health** | Real-time system health checks (DB, uptime, memory) |

### 🌐 Platform-Wide
- 🌍 **Multilingual Support** — English, Hindi, Tamil, Malayalam, Kannada, Telugu
- 🎙️ **Voice Assistant** — Accessibility-first voice navigation
- 🔒 **Firebase Authentication** — Secure email/password & Google sign-in
- 📱 **Fully Responsive** — Mobile-first design across all pages
- 🐳 **Docker Ready** — One-command containerized deployment

---

## 🛠️ Tech Stack

### Backend
| Technology | Purpose |
|------------|---------|
| **Python 3.11+** | Core backend language |
| **Flask 3.0+** | Lightweight REST API framework |
| **SQLAlchemy** | ORM for database operations |
| **PostgreSQL (Supabase)** | Production database |
| **SQLite** | Local development database |
| **Firebase Admin SDK** | JWT token verification & authentication |
| **scikit-learn** | Machine learning models (RandomForest) |
| **Gunicorn** | Production WSGI server |

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18.2** | UI library with hooks & context API |
| **Vite 5.0** | Lightning-fast dev server & bundler |
| **React Router 6** | Client-side routing with protected routes |
| **Axios** | HTTP client for API calls |
| **Firebase SDK** | Client-side authentication |
| **Vanilla CSS** | Custom styling with CSS variables & animations |

### External APIs
| API | Purpose |
|-----|---------|
| **Firebase Auth** | User authentication (email/password, Google) |
| **LocationIQ** | Geocoding, reverse geocoding, driving routes |
| **OpenWeatherMap** | Real-time weather data & farming advisories |

### DevOps
| Tool | Purpose |
|------|---------|
| **Docker** | Containerized deployment |
| **Gunicorn** | Multi-worker production server |
| **GitHub Actions** | CI/CD (optional) |

---

## 🏗️ Architecture

```
┌─────────────────┐       ┌──────────────────────┐       ┌──────────────────┐
│                 │       │                      │       │                  │
│  React Frontend │◄─────►│  Flask REST API       │◄─────►│  PostgreSQL DB   │
│  (Vite + React) │  HTTP │  (Blueprints)        │  ORM  │  (Supabase)      │
│                 │       │                      │       │                  │
└─────────────────┘       └──────────┬───────────┘       └──────────────────┘
                                     │
                          ┌──────────┴───────────┐
                          │                      │
                    ┌─────┴─────┐          ┌─────┴─────┐
                    │ Firebase  │          │ AI/ML     │
                    │ Auth SDK  │          │ Engine    │
                    │           │          │ (sklearn) │
                    └───────────┘          └───────────┘
```

### Backend Blueprint Architecture

```
/api/auth/*          → auth_bp         (register, login, profile, language)
/api/products/*      → marketplace_bp  (CRUD products, cart, schemes, transport)
/api/orders/*        → orders_bp       (order lifecycle & state machine)
/api/ai/*            → ai_bp           (price suggestion, forecast, matching, weather)
/api/logistics/*     → logistics_bp    (geocoding, routing, tracking)
/api/payments/*      → payments_bp     (UPI payment initiation & verification)
/api/admin/*         → admin_bp        (dashboard analytics, user mgmt, health)
```

---

## 📁 Project Structure

```
farmdirect/
├── app/                              # Flask backend application
│   ├── __init__.py                   # Application factory (create_app)
│   ├── config.py                     # Configuration classes (Dev/Prod/Test)
│   ├── extensions.py                 # Flask extensions (SQLAlchemy, CORS, etc.)
│   ├── schemes_data.py              # 32+ curated government schemes database
│   ├── auth/                         # Authentication module
│   │   ├── routes.py                 # Register, login, profile, language endpoints
│   │   └── decorators.py            # @firebase_token_required, @role_required
│   ├── marketplace/                  # Marketplace module
│   │   └── routes.py                 # Products CRUD, cart, schemes, transport
│   ├── orders/                       # Order management module
│   │   └── routes.py                 # Order lifecycle with state machine
│   ├── ai/                           # AI/ML module
│   │   ├── routes.py                 # AI API endpoints
│   │   ├── price_engine.py           # ML price recommendation engine
│   │   ├── forecast_engine.py        # 7-day demand forecasting
│   │   └── matching_engine.py        # Smart buyer-seller matching
│   ├── logistics/                    # Logistics module
│   │   ├── routes.py                 # Route calculation, tracking, geocoding
│   │   └── utils.py                  # Haversine, cost estimation, providers
│   ├── payments/                     # Payments module
│   │   ├── routes.py                 # UPI payment endpoints
│   │   └── utils.py                  # UPI deep link & transaction ID generation
│   ├── admin/                        # Admin module
│   │   └── routes.py                 # Analytics, user mgmt, system health
│   └── models/                       # SQLAlchemy models
│       ├── user.py                   # User model (farmer/consumer/admin)
│       ├── product.py                # Product listings
│       ├── order.py                  # Orders with state machine
│       ├── cart.py                   # Shopping cart items
│       ├── transaction.py           # Payment transactions
│       ├── logistics.py             # Delivery tracking
│       └── scheme.py                # Government schemes
│
├── farmdirect_frontend/             # React frontend
│   └── farmdirect_frontend/
│       ├── src/
│       │   ├── App.jsx               # Main app with routing
│       │   ├── main.jsx              # React entry point
│       │   ├── index.css             # Global styles & CSS variables
│       │   ├── components/           # Reusable UI components
│       │   │   ├── Navbar/           # Navigation bar with language selector
│       │   │   ├── Sidebar/          # Dashboard sidebar navigation
│       │   │   ├── Footer/           # App footer
│       │   │   ├── Button/           # Reusable button component
│       │   │   ├── Card/             # Reusable card component
│       │   │   ├── ProtectedRoute/   # Auth guard for protected pages
│       │   │   └── VoiceAssistant/   # Accessibility voice assistant
│       │   ├── pages/                # Application pages
│       │   │   ├── Landing/          # Public landing page
│       │   │   ├── Login/            # Firebase authentication
│       │   │   ├── FarmerRegister/   # Farmer registration
│       │   │   ├── BuyerRegister/    # Consumer registration
│       │   │   ├── FarmerDashboard/  # Farmer main dashboard
│       │   │   ├── ConsumerDashboard/# Consumer marketplace & cart
│       │   │   ├── ProductListing/   # Farmer product management
│       │   │   ├── MarketInsights/   # AI market analytics
│       │   │   ├── Logistics/        # Route calculator & tracking
│       │   │   ├── Payments/         # UPI payment interface
│       │   │   ├── Tutorials/        # Video tutorial library
│       │   │   ├── Schemes/          # Government schemes browser
│       │   │   ├── ExportGuidance/   # Export trade guidance
│       │   │   ├── AdminPanel/       # Admin analytics dashboard
│       │   │   ├── Profile/          # User profile management
│       │   │   └── NotFound/         # 404 error page
│       │   ├── context/              # React context providers
│       │   ├── services/             # API service layer (Axios)
│       │   ├── config/               # Firebase config
│       │   └── i18n/                 # Internationalization strings
│       ├── package.json              # Frontend dependencies
│       └── vite.config.js            # Vite configuration
│
├── ai_models/                        # Trained ML model artifacts
│   ├── price_model.pkl               # Trained price recommendation model
│   └── metrics_log.json              # Model performance history
│
├── train_models.py                   # AI model training script
├── seed_data.py                      # Database seeding script
├── run.py                            # Flask application entry point
├── requirements.txt                  # Python dependencies
├── Dockerfile                        # Docker container definition
├── .env                              # Environment variables (not committed)
└── .gitignore                        # Git ignore rules
```

---

## 🚀 Getting Started

### Prerequisites

- **Python 3.11+** — [Download](https://www.python.org/downloads/)
- **Node.js 18+** — [Download](https://nodejs.org/)
- **Git** — [Download](https://git-scm.com/)
- **Firebase Project** — [Firebase Console](https://console.firebase.google.com/)

### 1. Clone the Repository

```bash
git clone https://github.com/AH2hacks/FarmDirect.git
cd FarmDirect
```

### 2. Backend Setup

```bash
# Create virtual environment
python -m venv venv

# Activate (Windows)
venv\Scripts\activate

# Activate (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Configure Environment Variables

Create a `.env` file in the root directory:

```env
# Flask
FLASK_ENV=development
SECRET_KEY=your-secret-key

# Database (use SQLite for local, PostgreSQL for production)
DATABASE_URL=sqlite:///farmdirect.db
# DATABASE_URL=postgresql://user:password@host:port/dbname

# Firebase
FIREBASE_SERVICE_ACCOUNT_KEY=firebase-service-account.json
# FIREBASE_CREDENTIALS_JSON=<json-string-for-production>

# External APIs
LOCATIONIQ_API_KEY=your-locationiq-key
OPENWEATHERMAP_API_KEY=your-openweathermap-key

# UPI
UPI_VPA=your-upi-id@bank
MERCHANT_NAME=FarmDirect

# CORS
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### 4. Train AI Models

```bash
python train_models.py
```

### 5. Start the Backend Server

```bash
python run.py
# Server runs at http://localhost:5000
```

### 6. Frontend Setup

```bash
cd farmdirect_frontend/farmdirect_frontend

# Install dependencies
npm install

# Start development server
npm run dev
# Frontend runs at http://localhost:5173
```

### 7. Open in Browser

Navigate to `http://localhost:5173` and register as a **Farmer** or **Consumer** to explore the platform!

---

## 🔑 Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `FLASK_ENV` | No | `development` | `development`, `production`, or `testing` |
| `SECRET_KEY` | Yes | `fallback-secret-key` | Flask secret key for sessions |
| `DATABASE_URL` | Yes | `sqlite:///farmdirect.db` | Database connection URI |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Yes | — | Path to Firebase service account JSON |
| `FIREBASE_CREDENTIALS_JSON` | No | — | Firebase creds as JSON string (production) |
| `LOCATIONIQ_API_KEY` | No | — | LocationIQ API key for geocoding/routing |
| `OPENWEATHERMAP_API_KEY` | No | — | OpenWeatherMap API key for weather data |
| `UPI_VPA` | No | `farmdirect@upi` | Merchant UPI VPA for payments |
| `MERCHANT_NAME` | No | `FarmDirect` | UPI merchant display name |
| `CORS_ORIGINS` | No | `http://localhost:3000` | Allowed CORS origins (comma-separated) |
| `AI_MODELS_DIR` | No | `ai_models` | Directory for trained ML model files |
| `DEFAULT_LANGUAGE` | No | `en` | Default language code |

---

## 📡 API Reference

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/auth/register` | 🔑 Firebase | Complete registration with role & profile |
| `POST` | `/api/auth/login` | 🔑 Firebase | Verify token & get user profile |
| `GET` | `/api/auth/profile` | 🔑 Firebase | Get current user profile |
| `PUT` | `/api/auth/profile` | 🔑 Firebase | Update profile info |
| `PUT` | `/api/auth/language` | 🔑 Firebase | Update preferred language |

### Marketplace (`/api`)

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `POST` | `/api/products` | 🔑 | Farmer | Add new product |
| `PUT` | `/api/products/:id` | 🔑 | Farmer | Update product |
| `DELETE` | `/api/products/:id` | 🔑 | Farmer | Delete product |
| `GET` | `/api/products/mine` | 🔑 | Farmer | List farmer's products |
| `GET` | `/api/marketplace` | 🔑 | — | Browse all products |
| `GET` | `/api/marketplace/search` | 🔑 | — | Search products |
| `GET` | `/api/products/:id` | 🔑 | — | Get product details |
| `GET` | `/api/cart` | 🔑 | Consumer | Get cart items |
| `POST` | `/api/cart` | 🔑 | Consumer | Add to cart |
| `PUT` | `/api/cart/:id` | 🔑 | Consumer | Update cart quantity |
| `DELETE` | `/api/cart/:id` | 🔑 | Consumer | Remove from cart |
| `DELETE` | `/api/cart` | 🔑 | Consumer | Clear cart |
| `GET` | `/api/schemes` | 🔑 | — | Get government schemes |
| `GET` | `/api/transport-partners` | 🔑 | — | Get logistics partners |

### Orders (`/api/orders`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/orders` | 🔑 | Place an order |
| `POST` | `/api/orders/from-cart` | 🔑 | Convert cart to orders |
| `GET` | `/api/orders` | 🔑 | List user's orders |
| `GET` | `/api/orders/:id` | 🔑 | Get order details |
| `PATCH` | `/api/orders/:id/confirm` | 🔑 | Farmer confirms order |
| `PATCH` | `/api/orders/:id/status` | 🔑 | Update order status |

### AI Engine (`/api/ai`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `GET` | `/api/ai/price-suggestion` | 🔑 | AI price recommendation |
| `GET` | `/api/ai/forecast` | 🔑 | 7-day demand forecast |
| `GET` | `/api/ai/match` | 🔑 | Smart buyer-seller matching |
| `GET` | `/api/ai/weather` | 🔑 | Weather with farming advisory |

### Logistics (`/api/logistics`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/logistics/calculate` | 🔑 | Calculate route, cost & ETA |
| `POST` | `/api/logistics/geocode` | 🔑 | Geocode address to coordinates |
| `POST` | `/api/logistics/assign` | 🔑 | Assign logistics to an order |
| `GET` | `/api/logistics/track/:id` | 🔑 | Track delivery status |
| `PATCH` | `/api/logistics/track/:id` | 🔑 | Update delivery status |
| `GET` | `/api/logistics/providers` | 🔑 | List logistics providers |
| `GET` | `/api/logistics/map-config` | — | Get map tile config |

### Payments (`/api/payments`)

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| `POST` | `/api/payments/create-order` | 🔑 | Initiate UPI payment |
| `POST` | `/api/payments/verify` | 🔑 | Verify UPI payment |
| `GET` | `/api/payments/:order_id` | 🔑 | Get payment status |

### Admin (`/api/admin`)

| Method | Endpoint | Auth | Role | Description |
|--------|----------|------|------|-------------|
| `GET` | `/api/admin/dashboard` | 🔑 | Admin | Overview stats |
| `GET` | `/api/admin/users` | 🔑 | Admin | User management |
| `GET` | `/api/admin/transactions` | 🔑 | Admin | Transaction analytics |
| `GET` | `/api/admin/ai-metrics` | 🔑 | Admin | AI model performance |
| `GET` | `/api/admin/health` | 🔑 | Admin | System health check |

---

## 🤖 AI / Machine Learning

### Price Recommendation Engine

FarmDirect uses a **RandomForest Regressor** pipeline to suggest optimal crop prices:

```
Input Features → OneHotEncoder → RandomForestRegressor → Predicted Price (₹/kg)
```

| Feature | Description |
|---------|-------------|
| `crop_index` | Encoded crop type (16 categories) |
| `region_index` | Encoded region (12 regions) |
| `season` | Season of the year (5 seasons) |
| `quantity` | Volume in kg (affects bulk pricing) |

**Training:**
```bash
python train_models.py
```

**Performance Gate:** Model is saved only if **R² ≥ 0.70** (accuracy threshold). Historical metrics are logged in `ai_models/metrics_log.json`.

### Demand Forecasting

Generates 7-day (up to 30-day) demand forecasts for any crop, using trend analysis with seasonal factors and random market variation.

### Smart Matching

Matches consumers with relevant products based on:
- Purchase history
- Regional preferences
- Category affinity
- Product freshness and availability

---

## 🖥️ Frontend Pages

| Route | Page | Access |
|-------|------|--------|
| `/` | Landing Page | Public |
| `/login` | Login (Firebase Auth) | Public |
| `/farmer/register` | Farmer Registration | Public |
| `/buyer/register` | Consumer Registration | Public |
| `/farmer/dashboard` | Farmer Dashboard | 🔒 Farmer |
| `/farmer/products` | Product Management | 🔒 Farmer |
| `/farmer/market-insights` | AI Market Analytics | 🔒 Farmer |
| `/farmer/logistics` | Logistics & Routing | 🔒 Farmer |
| `/farmer/payments` | Payment History | 🔒 Farmer |
| `/farmer/tutorials` | Video Tutorials | 🔒 Farmer |
| `/farmer/schemes` | Government Schemes | 🔒 Farmer |
| `/farmer/export-guidance` | Export Trade Guidance | 🔒 Farmer |
| `/buyer/dashboard` | Consumer Marketplace | 🔒 Consumer |
| `/profile` | User Profile | 🔒 All Roles |
| `/admin` | Admin Analytics | 🔒 Admin |

---

## 🐳 Deployment

### Docker

```bash
# Build the image
docker build -t farmdirect .

# Run the container
docker run -p 5000:5000 \
  -e DATABASE_URL=postgresql://user:pass@host/db \
  -e FIREBASE_CREDENTIALS_JSON='<json-string>' \
  -e LOCATIONIQ_API_KEY=your-key \
  -e OPENWEATHERMAP_API_KEY=your-key \
  farmdirect
```

### Production Deployment (Render / Railway / Fly.io)

1. Push code to GitHub
2. Connect your repo to [Render](https://render.com) / [Railway](https://railway.app)
3. Set environment variables in the dashboard
4. Deploy — the `Dockerfile` and `gunicorn` config handle the rest

### Frontend Deployment (Vercel / Netlify)

```bash
cd farmdirect_frontend/farmdirect_frontend
npm run build
# Deploy the `dist/` folder to Vercel/Netlify
```

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create** a feature branch: `git checkout -b feature/amazing-feature`
3. **Commit** your changes: `git commit -m 'Add amazing feature'`
4. **Push** to the branch: `git push origin feature/amazing-feature`
5. **Open** a Pull Request

### Code Style

- **Backend:** Follow PEP 8, use type hints where possible
- **Frontend:** Use functional components with hooks, keep components modular

---

## 📄 License

This project is licensed under the **MIT License**. See the [LICENSE](LICENSE) file for details.

---

## 👥 Team

Built with ❤️ by **Team AH2 Hacks**

---

<p align="center">
  <strong>⭐ Star this repository if you found it useful!</strong>
</p>
