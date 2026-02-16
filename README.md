<p align="center">
  <img src="https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white" />
  <img src="https://img.shields.io/badge/Flask-3.0+-000000?style=for-the-badge&logo=flask&logoColor=white" />
  <img src="https://img.shields.io/badge/React-18.2-61DAFB?style=for-the-badge&logo=react&logoColor=black" />
  <img src="https://img.shields.io/badge/Vite-5.0-646CFF?style=for-the-badge&logo=vite&logoColor=white" />
  <img src="https://img.shields.io/badge/Firebase-Auth-FFCA28?style=for-the-badge&logo=firebase&logoColor=black" />
  <img src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" />
</p>

# 🌾 FarmDirect — AI-Based Direct Marketplace for Farmers

**FarmDirect** is a full-stack web application that connects farmers directly with consumers, eliminating middlemen through an AI-powered marketplace. It features smart price recommendations, demand forecasting, real-time logistics tracking, integrated payments, and a multilingual AI chatbot assistant.

---

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Prerequisites](#-prerequisites)
- [Getting Started](#-getting-started)
  - [1. Clone the Repository](#1-clone-the-repository)
  - [2. Backend Setup (Flask)](#2-backend-setup-flask)
  - [3. Frontend Setup (React + Vite)](#3-frontend-setup-react--vite)
  - [4. Run the Application](#4-run-the-application)
  - [Quick Start (TL;DR)](#quick-start-tldr)
- [Environment Variables](#-environment-variables)
- [API Endpoints](#-api-endpoints)
- [Docker Deployment](#-docker-deployment)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

### For Farmers 👨‍🌾
- **Product Management** — List, edit, and manage crop listings with images
- **AI Price Recommendations** — ML-powered optimal pricing suggestions
- **Market Insights** — Real-time market trends, demand forecasting, and weather data
- **Logistics Tracking** — Track shipments from farm to buyer in real-time
- **Payment Dashboard** — View earnings, pending payments, and transaction history
- **Government Schemes** — Browse and apply for agricultural subsidies and schemes
- **Export Guidance** — Step-by-step export documentation and compliance help
- **Video Tutorials** — Farming best practices and platform usage guides

### For Consumers 🛒
- **Marketplace** — Browse fresh produce directly from verified farmers
- **Smart Search & Filters** — Search by crop, region, price, organic certification
- **Shopping Cart & Orders** — Add to cart, checkout, and track orders
- **Order History** — View past orders and reorder

### Platform-Wide 🌐
- **AI Voice Assistant** — Chat and voice-based assistant for help and navigation
- **Multilingual Support** — English, Hindi, Marathi, Tamil, Telugu, Kannada, Bengali
- **Firebase Authentication** — Secure login/signup with email/password
- **Role-Based Access** — Separate dashboards for Farmer, Consumer, and Admin
- **Admin Panel** — User management, platform analytics, system monitoring
- **Responsive Design** — Works on desktop, tablet, and mobile devices

---

## 🛠 Tech Stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 5, React Router 6, Axios |
| **Styling** | Vanilla CSS with custom design system (CSS variables) |
| **Backend** | Flask 3, Flask-SQLAlchemy, Flask-Migrate, Flask-CORS |
| **Database** | PostgreSQL (Supabase) / SQLite (local dev) |
| **Authentication** | Firebase Auth + Firebase Admin SDK |
| **AI/ML** | scikit-learn, NumPy, joblib |
| **Payments** | Razorpay API |
| **Deployment** | Docker, Gunicorn |

---

## 📁 Project Structure

```
farmdirect/
├── app/                          # Flask backend
│   ├── __init__.py               # App factory
│   ├── config.py                 # Configuration
│   ├── extensions.py             # Flask extensions
│   ├── auth/                     # Authentication routes & utils
│   ├── marketplace/              # Product listing routes
│   ├── orders/                   # Order management
│   ├── ai/                       # AI engines (price, forecast, matching)
│   ├── logistics/                # Logistics & delivery tracking
│   ├── payments/                 # Razorpay payment integration
│   ├── admin/                    # Admin panel routes
│   └── models/                   # SQLAlchemy models
│       ├── user.py
│       ├── product.py
│       ├── order.py
│       ├── cart.py
│       ├── transaction.py
│       ├── logistics.py
│       └── scheme.py
│
├── ai_models/                    # Pre-trained AI models (included)
│   ├── price_model.pkl           # Price recommendation model
│   └── metrics_log.json          # Training metrics
│
├── farmdirect_frontend/
│   └── farmdirect_frontend/      # React + Vite frontend
│       ├── src/
│       │   ├── components/       # Reusable UI components
│       │   │   ├── Navbar/
│       │   │   ├── Footer/
│       │   │   ├── Sidebar/
│       │   │   ├── Button/
│       │   │   ├── Card/
│       │   │   └── VoiceAssistant/
│       │   ├── pages/            # Route pages
│       │   │   ├── Landing/
│       │   │   ├── Login/
│       │   │   ├── FarmerDashboard/
│       │   │   ├── ConsumerDashboard/
│       │   │   ├── ProductListing/
│       │   │   ├── MarketInsights/
│       │   │   ├── Logistics/
│       │   │   ├── Payments/
│       │   │   ├── AdminPanel/
│       │   │   └── ... (more pages)
│       │   ├── context/          # React contexts (Auth, Language)
│       │   ├── config/           # Firebase config
│       │   ├── services/         # API service layer
│       │   ├── i18n/             # Translations
│       │   ├── index.css         # Global design system
│       │   ├── main.jsx          # App entry point
│       │   └── App.jsx           # Routes & layout
│       ├── .env                  # Firebase config (included)
│       ├── index.html
│       ├── vite.config.js
│       └── package.json
│
├── .env                          # Backend config (included)
├── firebase-service-account.json # ⬅ Add manually (see setup step 2c)
├── run.py                        # Backend entry point
├── seed_data.py                  # Database seed script
├── train_models.py               # AI model training script
├── requirements.txt              # Python dependencies
├── Dockerfile                    # Docker configuration
└── .gitignore
```

> **Note:** All config files are included. You only need to add `firebase-service-account.json` and your Firebase API key (see setup steps).

---

## 📋 Prerequisites

Before you begin, make sure you have the following installed:

| Requirement | Version | Download |
|---|---|---|
| **Python** | 3.11 or higher | [python.org](https://www.python.org/downloads/) |
| **Node.js** | 18 or higher | [nodejs.org](https://nodejs.org/) |
| **npm** | 9 or higher | Comes with Node.js |
| **Git** | Latest | [git-scm.com](https://git-scm.com/) |

**Optional:**
- **PostgreSQL** — If using a local database instead of Supabase
- **Docker** — For containerized deployment

---

## 🚀 Getting Started

Almost everything is pre-configured. You just need to install dependencies and add two Firebase credentials.

### 1. Clone the Repository

```bash
git clone https://github.com/AH2hacks/Farm-Direct.git
cd Farm-Direct
```

---

### 2. Backend Setup (Flask)

#### a) Create a Python virtual environment

**Windows:**
```bash
python -m venv venv
venv\Scripts\activate
```

**macOS / Linux:**
```bash
python3 -m venv venv
source venv/bin/activate
```

#### b) Install Python dependencies

```bash
pip install -r requirements.txt
```

#### c) Setup Firebase (only manual step)

The backend `.env` is already included with all config values. You just need to add the Firebase service account file:

1. Go to the [Firebase Console](https://console.firebase.google.com/) → Select the project **farm-direct-f2c3a**
2. Go to **Project Settings** → **Service Accounts** → **Generate New Private Key**
3. Save the downloaded JSON file as `firebase-service-account.json` in the project root folder

> **Note:** The `.env` file with database URL, Razorpay keys, and all other config is already included — no changes needed.

#### d) Seed the database (optional)

The database tables are automatically created when the Flask app starts. To populate it with sample data:

```bash
python seed_data.py
```

---

### 3. Frontend Setup (React + Vite)

#### a) Navigate to the frontend directory

```bash
cd farmdirect_frontend/farmdirect_frontend
```

#### b) Install Node.js dependencies

```bash
npm install
```

#### c) Add your Firebase API Key

The frontend `.env` is included with all Firebase config **except** the API key (removed for security). Open `farmdirect_frontend/farmdirect_frontend/.env` and replace the placeholder:

```
VITE_FIREBASE_API_KEY=your-actual-firebase-api-key
```

Get it from [Firebase Console](https://console.firebase.google.com/) → **Project Settings** → **General** → **Your Apps** → **Web App**.

---

### 4. Run the Application

You need **two terminal windows** — one for the backend and one for the frontend.

#### Terminal 1 — Start the Backend

```bash
# From the project root (farmdirect/)
# Activate virtual environment first if not already active

# Windows:
venv\Scripts\activate

# macOS/Linux:
source venv/bin/activate

# Start the Flask server
python run.py
```

The backend will start at: **http://localhost:5000**

#### Terminal 2 — Start the Frontend

```bash
# From the frontend directory
cd farmdirect_frontend/farmdirect_frontend

# Start the Vite dev server
npm run dev
```

The frontend will start at: **http://localhost:3000**

#### ✅ Open the App

Open your browser and go to **http://localhost:3000** — the app should be running!

> **Note:** The Vite dev server automatically proxies `/api` requests to the Flask backend (configured in `vite.config.js`), so both servers work seamlessly together during development.

---

### Quick Start (TL;DR)

```bash
# Clone
git clone https://github.com/AH2hacks/Farm-Direct.git
cd Farm-Direct

# Backend
python -m venv venv
venv\Scripts\activate          # Windows (use source venv/bin/activate on Mac/Linux)
pip install -r requirements.txt
# Add firebase-service-account.json (see step 2c above)
python run.py                   # Terminal 1 → http://localhost:5000

# Frontend (new terminal)
cd farmdirect_frontend/farmdirect_frontend
npm install
# Edit .env → add your VITE_FIREBASE_API_KEY
npm run dev                     # Terminal 2 → http://localhost:3000
```

---

## 🔐 Environment Variables

> **All `.env` files are included in the repo** with real values. You only need to add two things manually:
> 1. `firebase-service-account.json` in project root
> 2. `VITE_FIREBASE_API_KEY` in the frontend `.env`

### Backend (`.env` in project root) — ✅ Included

| Variable | Description | Included |
|---|---|---|
| `SECRET_KEY` | Flask secret key for session security | ✅ |
| `DATABASE_URL` | PostgreSQL connection string (Supabase) | ✅ |
| `FIREBASE_SERVICE_ACCOUNT_KEY` | Path to Firebase service account JSON | ✅ |
| `RAZORPAY_KEY_ID` | Razorpay API key ID | ✅ |
| `RAZORPAY_KEY_SECRET` | Razorpay API secret | ✅ |
| `OPENWEATHERMAP_API_KEY` | OpenWeatherMap API key for weather data | ✅ |
| `AI_MODELS_DIR` | Directory for AI model files | ✅ |
| `CORS_ORIGINS` | Allowed CORS origins | ✅ |

### Frontend (`.env` in `farmdirect_frontend/farmdirect_frontend/`) — ✅ Mostly Included

| Variable | Description | Included |
|---|---|---|
| `VITE_FIREBASE_API_KEY` | Firebase Web API Key | ⬅ **Add manually** |
| `VITE_FIREBASE_AUTH_DOMAIN` | Firebase Auth Domain | ✅ |
| `VITE_FIREBASE_PROJECT_ID` | Firebase Project ID | ✅ |
| `VITE_FIREBASE_STORAGE_BUCKET` | Firebase Storage Bucket | ✅ |
| `VITE_FIREBASE_MESSAGING_SENDER_ID` | Firebase Messaging Sender ID | ✅ |
| `VITE_FIREBASE_APP_ID` | Firebase App ID | ✅ |
| `VITE_API_BASE_URL` | Backend API URL | ✅ |

---

## 📡 API Endpoints

### Authentication
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login and get user profile |
| `GET` | `/api/auth/profile` | Get current user profile |
| `PUT` | `/api/auth/profile` | Update user profile |

### Marketplace
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/products` | List all products |
| `POST` | `/api/products` | Create a new product (Farmer) |
| `PUT` | `/api/products/:id` | Update a product |
| `DELETE` | `/api/products/:id` | Delete a product |

### Orders
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/orders` | Place a new order |
| `GET` | `/api/orders` | Get user's orders |

### AI Services
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/ai/price-suggestion` | Get AI price recommendation |
| `POST` | `/api/ai/chatbot` | Chat with AI assistant |
| `GET` | `/api/ai/forecast` | Get demand forecast |

### Logistics
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/logistics/providers` | List transport providers |
| `GET` | `/api/logistics/track/:id` | Track a delivery |

### Payments
| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/payments/create-order` | Create Razorpay order |
| `POST` | `/api/payments/verify` | Verify payment |
| `GET` | `/api/payments/history` | Payment history |

### Admin
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/admin/stats` | Platform statistics |
| `GET` | `/api/admin/users` | List all users |
| `PUT` | `/api/admin/users/:id/verify` | Verify a farmer |

### Health Check
| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | API health status |

---

## 🐳 Docker Deployment

### Build and run with Docker

```bash
# Build the Docker image
docker build -t farmdirect-api .

# Run the container
docker run -d \
  --name farmdirect \
  -p 5000:5000 \
  --env-file .env \
  farmdirect-api
```

### Build the frontend for production

```bash
cd farmdirect_frontend/farmdirect_frontend
npm run build
```

The production-ready files will be in the `dist/` directory, ready to be served by any static hosting service (Netlify, Vercel, Nginx, etc.).

---

## 🤝 Contributing

Contributions are welcome! Here's how to get started:

1. **Fork** the repository
2. **Create a branch** for your feature: `git checkout -b feature/my-feature`
3. **Commit** your changes: `git commit -m "Add my feature"`
4. **Push** to the branch: `git push origin feature/my-feature`
5. **Open a Pull Request**

---

## 📄 License

This project is developed as an academic project. All rights reserved.

---

<p align="center">
  Made with ❤️ for Indian Farmers
</p>
