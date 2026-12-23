# Naman Vedic Astro — Swami Naman Maharaj Ji Jyotish

Self-hosted, mobile-first Vedic astrology, Panchang, Kundali Milan, certified remedies, and Yagya booking website built with React + Vite + Tailwind CSS + Express + SQLite (`sql.js` pure JavaScript — **zero native add-ons**, installs smoothly on Android Termux arm64).

> All calculations (Lahiri ayanamsa, planets, Lagna, Vimshottari Dasha, Panchang, 36-Guna Ashtakoota, Numerology, Vastu) run locally in pure JavaScript using `astronomy-engine`. The site works fully even when all AI keys are left empty.

---

## 1. Run on Android Termux (Step by Step)

```bash
pkg update && pkg upgrade -y
pkg install nodejs-lts git -y
cd naman-vedic-astro
npm install
cp .env.example .env
nano .env
```

Fill in at least `ADMIN_PASSWORD` (minimum 12 characters). Gemini keys are optional.

Build and start:

```bash
npm run test
npm run build
npm start
```

The server listens on **http://localhost:3000** and automatically initializes and seeds `dev.db` (zero fake leads).

### Background Start & Stop Scripts

```bash
chmod +x start.sh stop.sh
./start.sh
# View logs:
tail -f server.log
# Stop server:
./stop.sh
```

> **Note on `prisma/schema.prisma`:** This project includes `prisma/schema.prisma` with JSON values stored as `String` fields so you can switch to PostgreSQL later by changing only the provider. Runtime SQLite persistence uses pure-JS `sql.js` writing to `./dev.db` so Termux arm64 requires zero native compilation.

---

## 2. Push to a PRIVATE GitHub Repository

Never commit `.env`, `dev.db`, `server.log`, or `public/uploads/*` (already excluded in `.gitignore`).

```bash
git init
git add .
git status   # verify .env, dev.db, and uploads are NOT listed
git commit -m "Initial commit: Naman Vedic Astro"
```

1. Open GitHub on your phone and create a new **Private** repository named `naman-vedic-astro`.
2. Create a Personal Access Token (GitHub → Settings → Developer settings → Tokens → Classic → `repo` scope).
3. Link and push:

```bash
git remote add origin https://github.com/YOUR_USERNAME/naman-vedic-astro.git
git branch -M main
git push -u origin main
# When prompted for password, paste your Personal Access Token.
```

---

## 3. Expose via Cloudflare Tunnel (Mobile Steps)

### Option A: Quick Tunnel (Temporary testing URL)

```bash
cloudflared tunnel --url http://localhost:3000
```

Cloudflare prints a public `https://*.trycloudflare.com` URL immediately.

### Option B: Permanent Custom Domain (Zero Trust Token Tunnel)

1. Sign in to **Cloudflare Zero Trust** (`one.dash.cloudflare.com`) on your phone.
2. Go to **Networks → Tunnels → Create a tunnel → Cloudflared**.
3. Name it `naman-vedic-astro` and copy the **tunnel token**.
4. Add a **Public Hostname**:
   - Subdomain / Domain: your domain (e.g. `namanvedicastro.com`)
   - Service: `HTTP` → `localhost:3000`
5. Run the tunnel in a second Termux session:

```bash
cloudflared tunnel run --token YOUR_CLOUDFLARE_TUNNEL_TOKEN
```

---

## 4. Backup Guide

All custom uploaded images and database records live on this device inside:
- `dev.db` (settings, products, yagya services, leads, FAQs, testimonials)
- `public/uploads/` (all admin-uploaded images)

Create a backup zip anytime:

```bash
zip -r "backup-$(date +%F).zip" dev.db public/uploads
```

Store copies safely off-device (cloud drive or another phone).

---

## 5. Final `.env` Checklist

- [ ] `ADMIN_PASSWORD` — strong password (12+ characters, required for `/admin`)
- [ ] `SESSION_SECRET` — long random string (recommended in production)
- [ ] `APP_URL` — your public HTTPS domain (used for `sitemap.xml` and `robots.txt`)
- [ ] `GEMINI_MODEL` — optional (default `gemini-3.5-flash-lite`)
- [ ] Per-feature keys (all optional — falls back to templates if empty):
  - `GEMINI_API_KEY` (shared fallback)
  - `GEMINI_KEY_ASSISTANT`
  - `GEMINI_KEY_KUNDALI`
  - `GEMINI_KEY_MATCHING`
  - `GEMINI_KEY_BRIHAT`
  - `GEMINI_KEY_PANCHANG`
  - `GEMINI_KEY_HOROSCOPE`
  - `GEMINI_KEY_REMEDIES`
  - `GEMINI_KEY_NUMEROLOGY`
  - `GEMINI_KEY_VASTU`
  - `GEMINI_KEY_YAGYA`
