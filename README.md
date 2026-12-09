# ScamGuard AI · Social Media Fake Profile Detector

Upload a profile photo (plus optional details) and get a risk percentage showing how likely the account is fake or a scam.

**Stack:** React (Vite) frontend on port 5173 · Node + Express backend on port 3000 · Google Gemini API

## Features
- **Profile scan**: upload, drag-and-drop or paste (Ctrl/Cmd+V) a profile photo and get a 0–100% risk score with a verdict
- **Optional details**: platform, username, followers, following, posts, account age, verified badge, bio, caption, and how the account contacted you
- **Fetch from profile link**: reads a public profile's link-preview data (name, photo, counts, bio) and fills the form for you
- **Reverse image search**: when the backend is deployed (for example on Render), the photo is hosted for 15 minutes and opens in Google Lens, Bing, Yandex and TinEye in one click. On localhost the app copies the image and opens Google Lens, where you press Ctrl/Cmd+V. Also offers Google searches for the name or username
- **Score breakdown**: profile photo, account behaviour, bio language and file metadata
- **Metadata forensics**: reads EXIF, XMP and C2PA data for camera details or AI generator signatures (Stable Diffusion, Midjourney, DALL-E, Firefly and others)
- **Rule-based account signals**: transparent rules for follower ratio, post count, username pattern and scam keywords
- **Message checker**: paste a DM, SMS or email to check its scam risk, manipulation tactics and links, and get a safe reply
- **History**: past scans are saved in the browser
- **Download report**: print the report as a PDF, or copy a summary
- **Safety guide**: AI-face tells, the 1930 helpline, cybercrime.gov.in, and report links for each platform

## How the score is calculated
| Part | Weight |
|---|---|
| Gemini assessment (photo + bio + caption + notes) | 70% |
| Rule check (followers, following, posts, age, username, keywords) | 30% |
| AI or C2PA markers found in the file metadata | score never goes below 80 |

Limitation: Instagram, WhatsApp and similar apps strip metadata when you upload, so missing metadata proves nothing. AI-image detection gives a probability, not proof.

## Run locally
```bash
# 1. Backend
cd backend
npm install
# put your key in backend/.env  ->  GEMINI_API_KEY=...
npm run dev          # http://localhost:3000

# 2. Frontend (new terminal)
cd frontend
npm install
npm run dev          # http://localhost:5173
```
Get a Gemini key at https://aistudio.google.com/apikey.

### Environment variables
`backend/.env`
```
PORT=3000
FRONTEND_URL=http://localhost:5173          # comma separated, CORS allow-list
GEMINI_API_KEY=...
GEMINI_MODEL=gemini-3.5-flash-lite
```
`frontend/.env`
```
VITE_API_URL=http://localhost:3000
```

## Deploy on Vercel (two projects)
1. **Backend**: import the repo in Vercel and set Root Directory to `backend`. Add `GEMINI_API_KEY`, `GEMINI_MODEL` and `FRONTEND_URL` as environment variables. `backend/vercel.json` runs Express as a serverless function.
2. **Frontend**: import the repo again and set Root Directory to `frontend` (framework: Vite). Set `VITE_API_URL` to the backend URL. `frontend/vercel.json` handles SPA routing.
3. Add the frontend URL to the backend's `FRONTEND_URL`, for example `http://localhost:5173,https://scamguard-ai.vercel.app`, then redeploy the backend.

Vercel limits a request body to about 4.5 MB, so the frontend automatically compresses images larger than 4 MB.

## API
| Method | Route | Body |
|---|---|---|
| GET | `/api/health` | none |
| POST | `/api/analyze/profile` | multipart: `image` + optional detail fields |
| POST | `/api/analyze/message` | JSON `{ text, platform?, sender? }` |
| GET | `/api/profile/fetch?url=` | none |
| GET | `/api/profile/image?url=` | none (image proxy) |

## Folder structure
```
backend/src
  index.js            server entry (exported for Vercel)
  app.js              express app, CORS, rate limit, errors
  routes/analyze.js   profile + message analysis
  routes/profile.js   profile link fetch + image proxy
  services/gemini.js  Gemini REST client + JSON schemas
  services/metadata.js EXIF / C2PA / AI marker scan
  services/heuristics.js rule-based signals + link checks
  utils/safeFetch.js  blocks private/internal URLs (SSRF safe)
frontend/src
  pages/              Home, Scan, Message, History, Guide
  components/         Dropzone, RiskGauge, ProfileResult, ReverseSearch, ...
  lib/                api, google lens, history, image helpers
  styles/global.css   design system
```
