## Deploy client on Netlify + server on Render (recommended free setup)

This project uses **Socket.IO (WebSockets)** for realtime gameplay. Netlify can host the **Next.js client**, but the Socket.IO server must run on a WebSocket-capable host (Render works well).

### 1) Deploy server (Socket.IO) to Render (no Blueprint needed)

1. Push this repo to GitHub.
2. In Render: **New → Web Service** → connect your repo.
3. Set:
   - **Root Directory**: `server`
   - **Build Command**: `npm install && npm run build`
   - **Start Command**: `npm run start`
4. Environment variables in Render:
   - `DATABASE_URL` = your Postgres connection string
   - `CLIENT_URL` = your Netlify site URL, e.g. `https://YOUR_NETLIFY_SITE.netlify.app`

(`render.yaml` is included as a reference for these settings.)

### 2) Deploy client (Next.js) to Netlify

1. In Netlify: **New site from Git** → select your repo.
2. Netlify uses `netlify.toml` and builds from `client/`.
3. Set this env var in Netlify:
   - `NEXT_PUBLIC_SERVER_URL` = `https://YOUR_RENDER_SERVER.onrender.com`

### After deploy

- Users open your Netlify URL.
- The client connects to your Render server over Socket.IO.

