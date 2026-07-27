# Saasz Sales CRM — Demo PWA

A very simple, working sales-lead tracker built with **Next.js** (frontend + backend API routes) as a **Progressive Web App (PWA)**, including working **push notifications**. Meant as a demo to show your client, and to be packaged into an installable APK.

## What it does
- Add a lead (name, phone, company)
- View leads in a list, sorted newest first
- Change status: New → Contacted → Closed
- Delete a lead
- Enable push notifications on the device, then get notified automatically whenever a new lead is added (or send a manual test notification)

Data is stored **in-memory on the server** (resets when the server restarts). This is intentional to keep the demo dead-simple — swap in Supabase/Postgres later using the same API route structure.

---

## 1. Run it locally

```bash
cd crm-demo
npm install
npm run dev
```

Open http://localhost:3000 — you'll see the app. To test push notifications and "Add to Home Screen" properly, you need HTTPS (see step 2), because browsers block push subscriptions and service workers on plain HTTP (localhost is an exception for testing in Chrome, but your phone won't accept it).

### Environment variables
Already included in `.env.local` for you (VAPID keys for push notifications):
```
VAPID_PUBLIC_KEY=...
VAPID_PRIVATE_KEY=...
```
If you ever need fresh keys:
```bash
npx web-push generate-vapid-keys
```

---

## 2. Deploy it (needed for HTTPS + APK)

Easiest option: **Vercel** (free).

```bash
npm install -g vercel
vercel
```
Follow the prompts. When it asks about environment variables, add `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` (copy from `.env.local`) in the Vercel dashboard under Project → Settings → Environment Variables, then redeploy.

You'll get a live URL like `https://saasz-crm.vercel.app`.

**Note on data persistence:** Vercel runs serverless functions, so the in-memory store may reset between requests in production. For a live demo this is usually fine (it stays alive during active use), but if you see leads disappearing, it's this — worth mentioning to the client as "demo only, real version uses a persistent database (Supabase)."

Alternative if you want the in-memory data to reliably persist for the whole demo session: deploy to **Railway** or **Render** instead of Vercel — they run a long-lived Node process rather than serverless functions.

---

## 3. Test the PWA on your phone

1. Open the deployed HTTPS URL on your Android or iPhone in Chrome/Safari.
2. **Android (Chrome)**: tap the ⋮ menu → "Add to Home Screen" / "Install app".
3. **iPhone (Safari)**: tap Share → "Add to Home Screen".
4. Open the app icon from your home screen — it should launch full-screen, no browser bar.
5. Tap "Enable Notifications" inside the app, allow the permission prompt.
6. Tap "Send Test Notification" — you should get a real push notification.
7. Add a new lead from a second device/browser tab — everyone subscribed gets notified automatically.

---

## 4. Package it as an APK (Android)

Since this is a PWA, the standard way to wrap it as an installable APK is a **TWA (Trusted Web Activity)** — Chrome renders your live site full-screen inside a native Android app shell. This is the same technique Twitter/Starbucks-style PWA-to-app conversions use.

**Easiest method — PWABuilder (no local Android setup needed):**

1. Go to https://www.pwabuilder.com
2. Paste your deployed HTTPS URL (e.g. `https://saasz-crm.vercel.app`)
3. It scans your manifest + service worker (you already have both) and shows a readiness score
4. Click **Package for Stores** → **Android**
5. Download the generated `.apk` (and `.aab` if you want Play Store later)
6. Share the `.apk` file directly with your client — they enable "Install unknown apps" on Android once, then install it like any APK. No Play Store review needed.

**Note:** PWABuilder needs your app to already be live at a public HTTPS URL (step 2) — that's why deploying first matters.

For iOS, there's no equivalent "sideload APK" — the client would use "Add to Home Screen" in Safari (step 3), or you'd need TestFlight down the line.

---

## Project structure
```
app/
  page.js              — main UI (client component)
  layout.js            — root layout, manifest link
  api/leads/route.js   — GET (list) / POST (create) leads
  api/leads/[id]/route.js — PATCH (update status) / DELETE
  api/subscribe/route.js  — save push subscriptions, expose VAPID public key
  api/notify/route.js     — send a manual test push
lib/
  db.js   — in-memory data store
  push.js — web-push (VAPID) server setup
public/
  manifest.json — PWA manifest
  sw.js         — service worker (installability + push handling)
  icons/        — app icons
```

## Next steps for the real client build
- Replace `lib/db.js` with real Supabase queries (you already have the schema)
- Add auth (Supabase Auth) so leads are per-user/per-org
- Move push subscriptions into a Supabase table so they survive restarts
- Add pagination/search once lead volume grows
