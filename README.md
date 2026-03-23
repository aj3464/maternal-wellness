# Maternal Wellness Companion

AI-powered maternal wellness platform — React + Node.js + MongoDB + Google Gemini.

## Features
- ✅ Emotional journal with AI mood analysis + crisis detection
- ✅ Weight tracking with Recharts trend chart
- ✅ AI companion chat (Gemini-powered)
- ✅ Personalised nutrition meal plan generator
- ✅ Prenatal appointment tracker with countdown
- ✅ Trimester-specific guidance + AI recommendations
- ✅ JWT authentication + protected routes

---

## Local Development

### 1. Install dependencies
```bash
cd server && npm install
cd ../client && npm install
```

### 2. Set up environment
```bash
cd server
cp ../.env.example .env
# Fill in MONGO_URI, JWT_SECRET, GEMINI_API_KEY
```

### 3. Run
```bash
# Terminal 1
cd server && npm run dev

# Terminal 2
cd client && npm run dev
```

App: http://localhost:5173
API: http://localhost:5000
Health: http://localhost:5000/health

---

## Deployment

### Backend → Render

1. Push this repo to GitHub
2. Go to [render.com](https://render.com) → New → Web Service
3. Connect your GitHub repo
4. Set:
   - **Root directory:** `server`
   - **Build command:** `npm install`
   - **Start command:** `node server.js`
5. Add environment variables:
   - `MONGO_URI` — your Atlas TLS connection string
   - `JWT_SECRET` — your long random string
   - `GEMINI_API_KEY` — your Gemini key
   - `CLIENT_URL` — your Vercel URL (add after deploying frontend)
   - `NODE_ENV` — `production`
6. Deploy → copy the Render URL (e.g. `https://maternal-wellness-api.onrender.com`)

### Frontend → Vercel

1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Set:
   - **Root directory:** `client`
   - **Build command:** `npm run build`
   - **Output directory:** `dist`
4. Add environment variable:
   - `VITE_API_URL` — your Render URL (e.g. `https://maternal-wellness-api.onrender.com`)
5. Deploy → copy the Vercel URL
6. Go back to Render → update `CLIENT_URL` to your Vercel URL → redeploy

### After deploying
- Test `https://your-render-url.onrender.com/health` → should return `{ status: "ok" }`
- Test register + login on the live Vercel URL
- Note: Render free tier spins down after inactivity — first request after sleep takes ~30 seconds

---

## Project Structure

```
maternal-wellness/
├── client/                  # React + Vite frontend
│   ├── src/
│   │   ├── components/      # Layout, UI components, ErrorBoundary
│   │   ├── context/         # AuthContext (JWT management)
│   │   ├── hooks/           # useWeight, useJournal
│   │   ├── pages/           # All 9 pages
│   │   ├── services/        # Axios instance (api.js)
│   │   └── utils/           # Date/number formatting
│   └── vercel.json          # SPA routing for Vercel
└── server/                  # Node.js + Express backend
    ├── config/              # DB + env validation
    ├── controllers/         # Request handlers
    ├── middleware/          # Auth + error handler
    ├── models/              # Mongoose schemas
    ├── prompts/             # Gemini prompt files
    ├── routes/              # Express routers
    └── services/            # aiService.js (all Gemini calls)
```

---

## Upgrade Roadmap (post-launch)

### AI Companion
- Conversation history persistence across sessions (MongoDB)
- Streaming responses via SSE (tokens appear as generated)
- Richer context injection (recent journal entries + weight trend)

### Nutrition
- Cache generated plans (avoid regenerating same plan)
- Allow user to tweak plan ("swap Day 3 dinner")
- Save and compare plans week over week

---

## Disclaimer

This platform is a wellness companion tool — not a medical device.
Not for diagnosing, treating, or replacing professional medical advice.
Comply with DPDP Act 2023 (India) before onboarding real users.
