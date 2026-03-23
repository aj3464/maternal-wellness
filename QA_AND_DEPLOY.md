# Day 6 — QA Checklist

Run every check before deploying. Report pass / fail / partial.

---

## Local QA

### Build check
- [ ] `cd client && npm run build` completes with 0 errors
- [ ] No TypeScript or ESLint errors in terminal output
- [ ] Built files appear in `client/dist/`

### Console errors
- [ ] Open DevTools → Console on every page — zero red errors during normal use
- [ ] No "undefined is not a function" or missing import errors

### Auth flow
- [ ] Register new user → lands on dashboard
- [ ] Log out → redirected to /login
- [ ] Log in → lands on dashboard
- [ ] Refresh any protected page → stays logged in (token persists)
- [ ] Clear localStorage → visit /dashboard → redirected to /login
- [ ] Wrong password → error message shown, no crash

### Dashboard
- [ ] Latest weight card shows real value
- [ ] Last mood card shows real emotion
- [ ] Next appointment card shows real appointment + countdown
- [ ] All 6 quick link cards navigate correctly

### Weight
- [ ] Log entry → appears instantly
- [ ] Chart renders with 2+ entries
- [ ] kg/lb toggle converts correctly
- [ ] Delete works
- [ ] Pagination appears with 11+ entries
- [ ] Empty state shows on first visit

### Journal
- [ ] Submit entry → AI response within 10s
- [ ] Emotion label + disclaimer shown
- [ ] Distress entry → helpline card appears BEFORE AI response
- [ ] Mood chart renders with 2+ entries
- [ ] Delete works
- [ ] Empty state shows on first visit

### AI Companion
- [ ] Welcome message shown on load
- [ ] Send message → response in 3–8s
- [ ] Conversation history maintained across messages
- [ ] No diagnosis or medication language in responses
- [ ] Disclaimer shown above chat

### Nutrition
- [ ] Profile complete → Generate button works
- [ ] Meal plan renders with Indian ingredients
- [ ] Dietary restrictions respected
- [ ] Regenerate produces a different plan
- [ ] Profile incomplete → warning shown

### Appointments
- [ ] Create appointment → appears in list
- [ ] Edit → changes saved
- [ ] Delete → removed from list
- [ ] Countdown badge correct (Today / Tomorrow / In X days)
- [ ] Upcoming filter works
- [ ] Dashboard card updated

### Guidance
- [ ] Static trimester overview loads immediately
- [ ] AI recommendations load on page open
- [ ] Refresh button generates new content
- [ ] Content is trimester-specific

### Empty states
- [ ] Weight — empty state on first visit
- [ ] Journal — empty state on first visit
- [ ] Appointments — empty state on first visit

### Loading states
- [ ] Weight list shows spinner while loading
- [ ] Journal list shows spinner while loading
- [ ] Guidance shows skeleton while AI loads
- [ ] Nutrition shows skeleton while AI generates

---

## Deployment — Backend (Render)

### Step 1 — Push to GitHub
```bash
cd maternal-wellness
git init
git add .
git commit -m "Initial commit — maternal wellness MVP"
git remote add origin https://github.com/YOUR_USERNAME/maternal-wellness.git
git push -u origin main
```

### Step 2 — Create Render service
1. Go to render.com → New → Web Service
2. Connect GitHub repo
3. Settings:
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `node server.js`
   - Instance type: Free

### Step 3 — Add environment variables in Render dashboard
```
NODE_ENV        = production
PORT            = 10000
MONGO_URI       = <your TLS Atlas connection string>
JWT_SECRET      = <your long random string>
JWT_EXPIRES_IN  = 1d
GEMINI_API_KEY  = <your Gemini key>
CLIENT_URL      = https://your-app.vercel.app  ← add after Vercel deploy
```

### Step 4 — Verify backend is live
```
GET https://your-render-url.onrender.com/health
→ should return { status: "ok" }
```

---

## Deployment — Frontend (Vercel)

### Step 1 — Deploy to Vercel
1. Go to vercel.com → New Project
2. Import GitHub repo
3. Settings:
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Framework preset: Vite

### Step 2 — Add environment variable
```
VITE_API_URL = https://your-render-url.onrender.com
```

### Step 3 — Deploy
Click Deploy → wait ~2 minutes → copy your Vercel URL

### Step 4 — Update Render CLIENT_URL
Go to Render → your service → Environment → update CLIENT_URL to your Vercel URL → Save (triggers redeploy)

---

## Post-deployment smoke test

- [ ] `GET https://your-render-url.onrender.com/health` returns ok
- [ ] Open Vercel URL → login page loads
- [ ] Register a new account → dashboard loads
- [ ] Log a weight entry → appears in list
- [ ] Submit a journal entry → AI response appears
- [ ] Send an AI companion message → response appears
- [ ] Create an appointment → appears in list
- [ ] Refresh page → still logged in

---

## Known limitations (free tier)

- Render free tier **spins down** after 15 minutes of inactivity
  → First request after sleep takes ~30 seconds (normal, not a bug)
  → Upgrade to Render Starter ($7/mo) to avoid this
- MongoDB Atlas M0 free tier has 512MB storage limit
  → Sufficient for hundreds of users in early testing
- Gemini free tier: 15 requests/min, 1M tokens/day
  → Sufficient for development and light production use

---

## Upgrade roadmap (post-launch)

### AI Companion
- Persist conversation history to MongoDB
- Streaming responses via SSE
- Richer context: include last 3 journal entries + weight trend

### Nutrition
- Cache generated plans (24h TTL)
- Let user tweak specific days
- Save and compare plans week over week
