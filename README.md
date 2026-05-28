<div align="center">

# 🏥 HealthAI Hub

### *Your AI-Powered Healthcare Companion*

[![Python](https://img.shields.io/badge/Python-3.10+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://www.python.org/)
[![Flask](https://img.shields.io/badge/Flask-3.0-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-7.0-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-4.1-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-6.0+-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![Google Gemini](https://img.shields.io/badge/Gemini_AI-2.5-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)
[![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)](LICENSE)

<br/>

**HealthAI Hub** is a full-stack, AI-powered healthcare platform that combines **Google Gemini AI** with a modular microservice architecture to deliver intelligent symptom analysis, personalized diet planning, digital health simulations, and an interactive medical chatbot — all within a beautifully crafted modern UI.

<br/>

[🚀 Getting Started](#-getting-started) •
[✨ Features](#-features) •
[🏗️ Architecture](#%EF%B8%8F-architecture) •
[📖 API Reference](#-api-reference) •
[🤝 Contributing](#-contributing)

</div>

---


## ✨ Features

### 🔬 Aura Health Analyzer
AI-powered **early disease risk prediction** engine. Input your symptoms in natural language and receive:
- **Risk Level Assessment** — Low / Moderate / High classification
- **Possible Conditions** — Up to 3 plausible medical conditions with reasoning
- **Actionable Tips** — Personalized health management recommendations
- **Detailed Reasoning** — Clinical-style explanation of symptom-condition correlation

### 🧬 Digital Health Clone
A **"what-if" health simulation** engine that creates a virtual twin of your health profile:
- **Lifestyle Change Simulation** — See how dietary, exercise, or habit changes could affect your health
- **Multi-Scenario Analysis** — Compare outcomes across different intervention strategies
- **Risk Scoring & Refinement** — Multi-pass AI analysis with progressive risk refinement
- **Forecast Projections** — Configurable 7-day to 30-day health trajectory forecasts
- **Session Memory** — Persistent session history for iterative "what-if" exploration

### 🥗 AI Dietitian
A comprehensive, **personalized meal plan generator** powered by Gemini AI:
- **Multi-Day Meal Plans** — Structured breakfast, lunch, dinner, and snack schedules
- **Macro & Calorie Tracking** — Per-meal nutritional breakdown (protein, carbs, fats, fiber)
- **Shopping List Generation** — Auto-generated, deduplicated ingredient shopping lists
- **Weekly Summary & Insights** — Aggregated calorie and macro analytics
- **Workout-Aware Adjustments** — Dynamic dietary suggestions based on exercise activity
- **Cooking Instructions** — Step-by-step prep with time estimates and skill level tags

### 💬 Medical Chatbot
An intelligent, **conversational medical assistant** built on Gemini 2.5 Flash:
- **Context-Aware Conversations** — Multi-turn dialogue with full conversation history
- **System Prompt Customization** — Configurable medical expertise personality
- **Markdown-Rendered Responses** — Rich text formatting in chat output
- **Conversation History** — Persistent chat sessions with browsable history

### 🧠 Mental Health Analysis
- **Image-Based Emotion Detection** — Upload facial images for AI-driven emotion classification
- **Text-Based Risk Assessment** — Describe symptoms for mental health risk scoring
- **Confidence Metrics** — Probability-based analysis with risk levels and recommended actions

### 📊 User Dashboard
A centralized command center for managing your healthcare data:
- **Profile Management** — Complete health profile with medical history tracking
- **Appointment Scheduler** — Create, view, and manage doctor appointments
- **Health Records** — Upload, edit, download, and organize medical records (text & image)
- **Feedback & Ratings** — Submit and view doctor/service feedback with summary analytics
- **Activity Statistics** — At-a-glance health engagement metrics

### 🔐 Authentication & Security
- **JWT Token Authentication** — Secure access and refresh token management
- **Password Hashing** — Industry-standard Werkzeug password security
- **Protected Routes** — Client-side and server-side route guarding
- **CORS Configuration** — Fine-grained cross-origin resource sharing

---

## 🏗️ Architecture

```
HealthAI Hub/
├── 📂 Backend/                    # Flask API Server (Python)
│   ├── app.py                     # Application factory & blueprint registration
│   ├── config.py                  # Environment configuration manager
│   ├── requirements.txt           # Python dependencies
│   ├── .env                       # Environment variables (secrets)
│   │
│   ├── 📂 auth/                   # 🔐 Authentication Module
│   │   ├── auth_routes.py         #    Login, Register, Token Refresh
│   │   ├── models.py              #    User model (MongoDB)
│   │   └── utils.py               #    JWT generation & verification
│   │
│   ├── 📂 aura/                   # 🔬 Symptom Analysis Engine
│   │   ├── aura_routes.py         #    API endpoints
│   │   ├── predictor.py           #    Gemini 2.5 Pro disease predictor
│   │   ├── reasoner.py            #    Clinical reasoning pipeline
│   │   ├── recommender.py         #    Health recommendation engine
│   │   ├── context.py             #    Patient context builder
│   │   ├── graph.py               #    Symptom knowledge graph
│   │   └── helpers.py             #    Utility functions
│   │
│   ├── 📂 chatbot/                # 💬 Medical Chatbot
│   │   ├── chatbot_routes.py      #    Chat API endpoints
│   │   ├── chatbot_service.py     #    Gemini 2.5 Flash integration
│   │   └── utils.py               #    Response formatting
│   │
│   ├── 📂 clone/                  # 🧬 Digital Health Clone
│   │   ├── clone_routes.py        #    Simulation API endpoints
│   │   ├── clone_simulator.py     #    Core simulation logic
│   │   ├── 📂 services/           #    LLM client & advanced simulation
│   │   └── 📂 utils/              #    Auth decorators & helpers
│   │
│   ├── 📂 dietitian/              # 🥗 AI Dietitian
│   │   ├── dietitian_routes.py    #    Diet plan API endpoints
│   │   ├── dietitian_service.py   #    Multi-day meal plan generator
│   │   ├── prompt_builder.py      #    Structured prompt engineering
│   │   └── 📂 utils/              #    Schema normalization
│   │
│   ├── 📂 appointments/           # 📅 Appointment Management
│   ├── 📂 records/                # 📋 Health Records (text & image)
│   ├── 📂 feedback/               # ⭐ Feedback & Ratings
│   ├── 📂 history/                # 📜 Activity History
│   ├── 📂 user_profile/           # 👤 User Profile Management
│   └── 📂 common/                 # 🔧 Shared utilities & DB connector
│
└── 📂 frontend/                   # React SPA (Vite + TailwindCSS 4)
    ├── index.html                 # Entry HTML
    ├── package.json               # Node.js dependencies
    ├── vite.config.js             # Vite build configuration
    │
    ├── 📂 components/             # Shared UI Components
    │   └── Navbar.jsx             #    Navigation bar
    │
    └── 📂 src/
        ├── App.jsx                # Router & layout orchestrator
        ├── main.jsx               # React entry point
        ├── index.css              # Global styles
        │
        ├── 📂 components/         # Reusable components
        │   └── PrivateRoute.jsx   #    Auth route guard
        │
        ├── 📂 context/            # React Context
        │   └── AuthContext.jsx    #    Authentication state provider
        │
        ├── 📂 pages/              # Page components
        │   ├── Home.jsx           #    Landing page with hero & services
        │   ├── WelcomePage.jsx    #    Post-login welcome experience
        │   ├── DashboardPage.jsx  #    User dashboard & profile
        │   ├── SymptomDetection.jsx  # Aura Health Analyzer
        │   ├── MedicalChatbot.jsx #    AI chatbot interface
        │   ├── Diet.jsx           #    AI Dietitian meal planner
        │   ├── clone.jsx          #    Digital Health Clone simulator
        │   ├── MentalHealth.jsx   #    Mental health analysis
        │   ├── AppointmentManager.jsx # Appointment scheduling
        │   ├── RecordsManager.jsx #    Health records CRUD
        │   ├── FeedbackManager.jsx#    Feedback submission
        │   ├── History.jsx        #    Activity history viewer
        │   ├── ShoppingPage.jsx   #    Diet shopping list
        │   ├── LoginPage.jsx      #    Authentication - Login
        │   └── RegisterPage.jsx   #    Authentication - Register
        │
        └── 📂 utils/              # API helpers & utilities
            └── api.js             #    Axios instance with auth headers
```

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **Frontend** | React 19, Vite 7 | UI framework & build tooling |
| **Styling** | TailwindCSS 4, Framer Motion, GSAP | Responsive design & animations |
| **Icons** | Lucide React, React Icons | Iconography |
| **HTTP Client** | Axios | API communication |
| **Routing** | React Router DOM v7 | Client-side navigation |
| **Backend** | Flask 3.0, Flask-CORS | REST API server |
| **AI/ML** | Google Gemini 2.5 Pro & Flash | LLM-powered analysis & chat |
| **Database** | MongoDB (PyMongo) | NoSQL data persistence |
| **Auth** | PyJWT, Werkzeug | JWT tokens & password hashing |
| **Environment** | python-dotenv | Configuration management |

---

## 🚀 Getting Started

### Prerequisites

- **Python** 3.10+
- **Node.js** 18+ and **npm**
- **MongoDB** running locally or a cloud URI (e.g., MongoDB Atlas)
- **Google Gemini API Key** — [Get one here](https://aistudio.google.com/app/apikey)

### 1. Clone the Repository

```bash
git clone https://github.com/premwizard/HealthAI-Hub
cd HealthAI-Hub
```

### 2. Backend Setup

```bash
cd Backend

# Create and activate virtual environment
python -m venv venv
# Windows
venv\Scripts\activate
# macOS/Linux
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt
```

**Configure environment variables** — Create a `.env` file in the `Backend/` directory:

```env
GOOGLE_API_KEY=your_gemini_api_key_here
SECRET_KEY=your_jwt_secret_key
REFRESH_SECRET_KEY=your_refresh_secret_key
MONGO_URI=mongodb://localhost:27017/health_ai
DEBUG=True
```

**Start the backend server:**

```bash
python app.py
```

> The API server will start at **http://localhost:5003**

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start the development server
npm run dev
```

> The frontend will be available at **http://localhost:5173**

### 4. Verify Setup

1. Open **http://localhost:5173** in your browser
2. Register a new account
3. Explore the AI-powered healthcare features!

---

## 📖 API Reference

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/register` | Register a new user |
| `POST` | `/api/auth/login` | Login & receive JWT tokens |
| `POST` | `/api/auth/refresh` | Refresh access token |

### Aura Health Analyzer

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/aura/predict` | Predict disease risk from symptoms |

### Medical Chatbot

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/chatbot/chat` | Send a message & receive AI response |

### Digital Health Clone

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/clone/simulate-clone` | Run health simulation with profile & change |

### AI Dietitian

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/diet/generate` | Generate personalized meal plan |

### Appointments

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/appointments/list` | List appointments |
| `POST` | `/api/appointments/create` | Schedule new appointment |
| `PUT` | `/api/appointments/update/:id` | Update appointment |
| `DELETE` | `/api/appointments/delete/:id` | Cancel appointment |

### Health Records

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/records/list` | List all records |
| `POST` | `/api/records/upload` | Upload a new record |
| `PUT` | `/api/records/update/:id` | Update existing record |
| `DELETE` | `/api/records/delete/:id` | Delete a record |

### Feedback

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/feedback/submit` | Submit feedback |
| `GET` | `/api/feedback/summary/:id` | Get feedback summary |

### User Profile

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/profile/get` | Get user profile |
| `POST` | `/api/profile/update` | Update profile data |

### History

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/history/list` | Get activity history |

---

## ⚙️ Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_API_KEY` | Google Gemini API key for AI features | ✅ |
| `SECRET_KEY` | JWT signing secret for access tokens | ✅ |
| `REFRESH_SECRET_KEY` | JWT signing secret for refresh tokens | ✅ |
| `MONGO_URI` | MongoDB connection URI | ✅ |
| `DEBUG` | Enable Flask debug mode (`True`/`False`) | ❌ |

---

## 🧪 Development

### Running in Development Mode

**Backend** (with auto-reload):
```bash
cd Backend
python app.py  # DEBUG=True enables auto-reload
```

**Frontend** (with HMR):
```bash
cd frontend
npm run dev
```

### Building for Production

```bash
cd frontend
npm run build    # Output in dist/
npm run preview  # Preview production build
```

### Linting

```bash
cd frontend
npm run lint
```

---

## 📂 Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| **Modular Blueprint Architecture** | Each feature (auth, chatbot, aura, clone, dietitian, etc.) is an isolated Flask Blueprint for clean separation of concerns and independent scalability |
| **Dual Gemini Model Strategy** | Gemini 2.5 Pro for complex medical reasoning (Aura), Gemini 2.5 Flash for fast conversational responses (Chatbot) |
| **Per-Day Diet Generation** | Individual day-by-day LLM calls instead of single bulk request to prevent token truncation and improve reliability |
| **Multi-Pass Clone Simulation** | Initial simulation → Risk refinement → Scenario analysis pipeline for progressive confidence building |
| **JWT with Refresh Tokens** | Dual-token strategy for secure session management without frequent re-authentication |
| **Client-Side Route Guards** | `PrivateRoute` component + `AuthContext` for seamless protected page navigation |

---

## 🤝 Contributing

Contributions are welcome! Please follow these steps:

1. **Fork** the repository
2. **Create** a feature branch
   ```bash
   git checkout -b feature/amazing-feature
   ```
3. **Commit** your changes
   ```bash
   git commit -m "feat: add amazing feature"
   ```
4. **Push** to the branch
   ```bash
   git push origin feature/amazing-feature
   ```
5. **Open** a Pull Request

### Commit Convention

| Prefix | Usage |
|--------|-------|
| `feat:` | New feature |
| `fix:` | Bug fix |
| `docs:` | Documentation changes |
| `style:` | Code style / formatting |
| `refactor:` | Code refactoring |
| `test:` | Adding or modifying tests |
| `chore:` | Maintenance tasks |

---

## 📜 License

This project is licensed under the **MIT License** — see the [LICENSE](LICENSE) file for details.

---

## ⚠️ Disclaimer

> **HealthAI Hub is intended for educational and informational purposes only.** It is **not** a substitute for professional medical advice, diagnosis, or treatment. Always consult a qualified healthcare provider for medical concerns. AI-generated predictions and recommendations should be used as supplementary information only.

---

<div align="center">

**Built with ❤️ by the HealthAI Hub Team**

⭐ **Star this repo** if you find it helpful!

[⬆ Back to Top](#-healthai-hub)

</div>
