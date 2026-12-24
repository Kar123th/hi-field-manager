# HI Field Manager

Personal daily fieldwork monitoring **Progressive Web App (PWA)** for a **Health Inspector in Tamil Nadu, India**.

**Current Stage:** Stage 1 — Foundation & User Interface (navigation shell, dashboard, all 12 screens, local-first IndexedDB schema, PWA manifest & service worker, Capacitor-ready structure).

## Main Menu (12 Modules)
1. **Dashboard** — Today's date, live IndexedDB counters (Due Today, Completed, Pending, Overdue), upcoming reminders, recent activity history, and fieldwork quick access.
2. **Water & Chlorination**
3. **Anti-Larval Activities**
4. **Fogging**
5. **Field Inspections**
6. **Disease Surveillance**
7. **DBC Monitoring**
8. **IEC Activities**
9. **Custom Activities**
10. **Reports** — Live category breakdown and real JSON backup export.
11. **Reminders** — Upcoming reminder list and real browser Notification permission check.
12. **Settings** — Local Inspector Profile (saved in IndexedDB), Android install guidance/prompt, offline storage status, JSON backup export, and clear local data.

## Modular Folder Structure
```text
hi-field-manager/
├── index.html
├── vite.config.js           # Relative base './' for subpath & Capacitor compatibility
├── capacitor.config.json    # Ready for future Android native packaging
├── public/
│   ├── manifest.webmanifest
│   ├── sw.js                # Offline-first app shell caching
│   └── icons/               # 180, 192, 512, and maskable 512 PNG icons
└── src/
    ├── main.js              # Bootstrap, event delegation, SW registration
    ├── config/modules.js    # Single source of truth for all 12 modules
    ├── db/
    │   ├── schema.js        # IndexedDB stores & indexes (v1)
    │   └── database.js      # Async repository layer (zero fake/dummy data)
    ├── state/store.js       # Minimal reactive pub/sub store
    ├── router/router.js     # Hash router (PWA + Capacitor WebView safe)
    ├── utils/               # Indian locale dates, escaping, JSON export
    ├── styles/              # Design tokens, base reset, responsive layout
    ├── components/          # Inline SVG icons, header, drawer, bottom nav, toast
    └── screens/             # Dashboard, module overview, reports, reminders, settings
```

## Local Development & Production Build
```bash
npm install
npm run dev      # Start local dev server
npm run build    # Output Capacitor-ready static bundle to dist/
npm run preview  # Preview the built dist/ bundle
```

## Preview on Android Phone (PWA)
To install as a real PWA on Android Chrome, the built `dist/` folder must be served over **HTTPS**:
1. **Netlify Drop (easiest):** Upload the built `dist/` folder at [app.netlify.com/drop](https://app.netlify.com/drop).
2. **GitHub Pages / Vercel:** Push this folder to a GitHub repo and enable Pages (or import into Vercel).
3. Open the HTTPS link in **Chrome on Android**.
4. Tap the top-right menu (`⋮`) → **Install app** (or **Add to Home screen**).

## Future Native Android APK (Capacitor)
When ready to package as an Android APK:
```bash
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npm run build
npx cap sync android
npx cap open android
```
(Planned native plugin for offline exact alarms: `@capacitor/local-notifications`.)
