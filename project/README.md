# AI Placement Coach

A full-stack AI-powered placement training and interview preparation platform.

## Architecture

```
/
├── src/                    # Frontend (React + TypeScript + Vite + Tailwind)
│   ├── components/         # Reusable UI components (Layout, PracticeEngine, etc.)
│   ├── pages/              # Page components (Dashboard, DSA, Assessments, etc.)
│   ├── data/               # Curated question banks, DSA problems, resources, roadmap
│   └── lib/                # Supabase client, auth, readiness engine, ML engine, recommendations
├── backend/                # Node.js + Express backend
│   └── server.js           # API server (port 5001)
├── ml_service/             # Python + Flask + scikit-learn ML service
│   ├── app.py              # ML API server (port 5000)
│   └── requirements.txt    # Python dependencies
├── extension/              # Chrome Extension (Manifest V3)
│   ├── manifest.json
│   ├── popup.html/js       # Extension popup UI
│   ├── background.js       # Service worker
│   └── content.js          # LeetCode content script
├── supabase/               # Supabase migrations and edge functions
│   ├── migrations/         # Database schema migrations
│   └── functions/          # Edge functions (AI Coach with Gemini)
└── package.json            # Frontend dependencies
```

## Features

### Frontend
- **Authentication**: Sign up, login, session management via Supabase Auth
- **Onboarding**: Collect experience level, DSA/CS knowledge, programming language, target role
- **Dashboard**: Real readiness score with transparent breakdown, ML predictions, AI recommendations
- **10-Level Roadmap**: All levels visible and accessible (no artificial locks)
- **Practice Engine**: Reusable engine supporting aptitude, programming, DSA, core CS, system design
- **DSA Practice**: 80+ problems with real LeetCode URLs, topic/difficulty/status filters
- **Core CS**: DBMS, OS, CN, CO, OOP question banks (75 questions)
- **Aptitude**: 50 questions across 21 topics
- **Resource Library**: 60+ verified resources (Striver, AlgoMaster, GeeksforGeeks, IndiaBIX, etc.)
- **Assessments**: Pre-assessment with AI-evaluated proficiency classification
- **Mock Interviews**: Round 1 (Aptitude + Technical) and Round 2 (DSA + Technical)
- **AI Coach Chatbot**: Context-aware chatbot powered by Gemini with fallback responses
- **Profile**: Edit profile, view stats, Random Forest skill classification

### Backend (Node.js + Express)
- Health endpoint
- ML service proxy (/api/ml/predict, /api/ml/train)
- Extension sync endpoint (/api/sync/submission)
- User stats aggregation (/api/stats/:userId)

### ML Service (Python + Flask + scikit-learn)
- **Logistic Regression**: Placement readiness prediction
- **Decision Tree**: Adaptive learning routing
- **Random Forest**: Skill classification (Beginner/Intermediate/Advanced)
- **K-Means**: Learning profile clustering
- Endpoints: /health, /predict, /train
- Uses synthetic training data (clearly labeled) for initial development

### Chrome Extension (Manifest V3)
- Popup UI with connection status, login, sync history
- Background service worker for submission detection
- Content script for LeetCode page monitoring
- Syncs submissions directly to Supabase backend

### AI Integration (Gemini)
- Edge function deployed to Supabase
- Used for: AI Coach chatbot, personalized recommendations, explanations
- Fallback mode when API unavailable
- API key stored securely as Supabase secret (never exposed in frontend)

### Readiness Calculation
- **Deterministic** scoring engine (no hardcoded/fake values)
- Formula: `weight × coverage × performance` per module
- Coverage prevents full credit from few questions
- Data confidence factor: `min(attempted/required, 1)`
- Difficulty-aware: Easy=1, Medium=1.5, Hard=2
- Recent performance weighted 70%, historical 30%
- Interview readiness shows "Not Assessed" when no interviews completed
- Transparent breakdown panel showing all component contributions

## Database Schema (Supabase)

| Table | Purpose |
|-------|---------|
| profiles | User profile (language, role, level, streak) |
| practice_results | Practice session results with topic performance |
| submissions | LeetCode submission sync data |
| assessments | Pre-assessment and placement assessment results |
| interviews | Mock interview results with feedback |
| progress | Granular progress tracking |
| chat_messages | AI Coach conversation history |
| recommendations | Cached AI recommendations |

All tables have RLS enabled with owner-scoped policies (`auth.uid() = user_id`).

## Setup

### Frontend
```bash
npm install
npm run dev      # Development server (port 5173)
npm run build    # Production build
npm run typecheck # Type checking
```

### Backend
```bash
cd backend
npm install
npm run dev      # Server on port 5001
```

### ML Service
```bash
cd ml_service
pip install -r requirements.txt
python app.py    # Service on port 5000
```

### Chrome Extension
1. Open `chrome://extensions`
2. Enable Developer mode
3. Load unpacked from the `extension/` directory

## Environment Variables

All Supabase variables are pre-configured:
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `GEMINI_API_KEY` (configured as Supabase edge function secret)

## Question/Resource Counts

| Category | Count |
|----------|-------|
| Aptitude Questions | 50 |
| DSA Problems | 80 |
| Core CS Questions | 75 |
| Total Resources | 60+ |
| Verified Resources | 60+ |
| Roadmap Levels | 10 |
