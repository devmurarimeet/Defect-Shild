# Deployment Guide — Defect Shield

**Prepared by:** Agent 08 — DevOps, Integration & Documentation Engineer

## 1. Database (MongoDB Atlas)
1. Create a MongoDB Atlas cluster and database user with `readWrite` permissions.
2. Restrict network access or configure VPC peering / Render outbound IPs.
3. Copy the connection string into `MONGODB_URI`.

## 2. Backend API (Render / Node.js Host)
- **Root Directory:** `server`
- **Build Command:** `npm install`
- **Start Command:** `npm start`
- **Environment Variables:**
  - `NODE_ENV=production`
  - `PORT=5000`
  - `MONGODB_URI=<Atlas URI>`
  - `JWT_SECRET=<64-char random hex>`
  - `JWT_EXPIRES_IN=7d`
  - `CLIENT_URL=https://your-vercel-domain.vercel.app`
  - `GEMINI_API_KEY=<Gemini API Key>`
  - `GEMINI_MODEL=gemini-2.5-flash`
- **Health Check Path:** `/api/v1/health`

## 3. Frontend SPA (Vercel)
- **Root Directory:** `client`
- **Framework Preset:** Vite
- **Build Command:** `npm run build`
- **Output Directory:** `dist`
- **Environment Variable:** `VITE_API_URL=https://your-render-api.onrender.com/api/v1`
