# Kawaii Coffee (full-stack)

React + TypeScript + Vite frontend, Node/Express + SQLite backend.

- Real Google sign-in (ID token verified on the server) and email/password accounts (bcrypt)
- HttpOnly session cookies, rate-limited auth endpoints
- Live counter: users online now (active in the last 90s) and total members
- 24h reward wheel enforced on the **server**: the server checks the 24h rule and picks the prize

## Setup
Requires **Node.js 22.13 or newer** (uses the built-in `node:sqlite`, so no C++/Visual Studio build tools are needed).

```bash
npm install
cp .env.example .env      # Windows: copy .env.example .env
# put your GOOGLE_CLIENT_ID in .env
npm run dev               # web: http://localhost:5173  (API: :3001)
```

### Google Client ID
1. https://console.cloud.google.com → APIs & Services → Credentials → Create OAuth client ID → *Web application*
2. Authorized JavaScript origins: `http://localhost:5173` and your real domain (https)
3. Copy the Client ID into `.env` as `GOOGLE_CLIENT_ID`

## Production
```bash
npm run build
npm start                 # serves dist/ and the API on one port (default 3001)
```
Put it behind HTTPS (Nginx/Caddy/hosting platform). Cookies become `Secure` automatically via the proxy.
Back up `server/kawaii.db` (or set `DB_PATH` to a persistent disk).

## Rules
A user can spin when 24h have passed since they logged in (or since their last spin, whichever is later).
