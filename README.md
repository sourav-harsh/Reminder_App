# ReminderApp

A Chrome MV3 extension (React + TypeScript + Tailwind v4) + Spring Boot 3 backend.
Reminders are delivered over **WhatsApp** (via a Baileys sidecar) and **Discord** (incoming webhook).

```
remiderApp/
├── backend/           # Spring Boot 3, Java 21, PostgreSQL, Flyway
├── whatsapp-sidecar/  # Node 20, Baileys (no Chromium)
├── frontend/          # React 18, Vite, Tailwind v4, TanStack Query
└── docker-compose.yml # one command: docker compose up
```

---

## Quick start

```bash
# 1) build & start everything (PostgreSQL + backend + WhatsApp sidecar)
docker compose up --build -d

# 2) verify
curl http://localhost:8080/api/v1/health
# → {"status":"UP","time":"..."}

# 3) load the extension
#    chrome://extensions → Developer mode → Load unpacked
#    select: remiderApp/frontend/dist
```

> The extension expects the API at `http://localhost:8080`.  
> Change it in the popup footer if you run the backend elsewhere.

---

## What it does

| Page | What you get |
|------|--------------|
| **Dashboard** | “＋ New reminder” → title, optional URL / note, date & time, pick WhatsApp and/or Discord. List sorted by date (soonest first). Edit / delete / send-now inline. |
| **Integrations** | **WhatsApp** – “Link WhatsApp” shows a QR; scan with phone → Linked devices → Link a device. **Discord** – paste an Incoming Webhook URL, optional label, “Save webhook” + test message. |

---

## Schedulers (backend)

| Job | Schedule | What it does |
|-----|----------|--------------|
| **Reminder scan** | Every 60 s (`app.schedule.scan-interval-ms`) | Finds `PENDING` reminders whose wall-clock time (in `app.timezone`, default Asia/Kolkata) has arrived, sends them, marks `SENT` / `FAILED`. |
| **Catch-up** | Inside the scan | If the server was down at fire-time and wakes up within `app.schedule.catch-up-window` (default 24 h), the reminder still fires. |
| **Monthly cleanup** | `0 30 3 * * *` (03:30) | `SENT` rows older than `app.schedule.sent-retention-days` (31) → `ARCHIVED`. Keeps the `SENT` partial index small. |

---

## Colour system (Slate + Indigo)

Semantic CSS variables in `frontend/src/styles/tokens.css` – all text/background pairs clear **WCAG 2.2 AA (4.5:1)**.

| Token | Light | Dark |
|-------|-------|------|
| `--bg` | `#f8fafc` (slate-50) | `#020617` (slate-950) |
| `--surface` | `#ffffff` | `#0f172a` (slate-900) |
| `--fg` | `#0f172a` (slate-900) | `#f1f5f9` (slate-100) |
| `--accent` | `#4f46e5` (indigo-600) | `#818cf8` (indigo-400) |
| `--success` | `#047857` (emerald-700) | `#34d399` (emerald-400) |
| `--warning` | `#b45309` (amber-700) | `#fbbf24` (amber-400) |
| `--danger` | `#be123c` (rose-700) | `#fb7185` (rose-400) |

Toggle with the ☀️/🌙 button in the top bar – preference stored in `chrome.storage.local`.

---

## Environment (`.env` or compose)

```bash
# backend
APP_TIMEZONE=Asia/Kolkata          # wall-clock zone for reminders
DB_URL=jdbc:postgresql://db:5432/reminderapp
DB_USERNAME=reminder
DB_PASSWORD=reminder
WHATSAPP_ENABLED=true
WHATSAPP_BASE_URL=http://whatsapp-sidecar:3000

# whatsapp-sidecar
PORT=3000
AUTH_DIR=/app/auth_info            # persisted in Docker volume wa-session
```

---

## Development

### Backend
```bash
cd backend
mvn spring-boot:run
# or import the folder into IntelliJ / VS Code and run ReminderAppApplication
```

### Frontend
```bash
cd frontend
npm install
npm run dev        # Vite dev server (not loadable as an unpacked extension)
npm run build      # emits dist/ with manifest.json + relative assets → load unpacked
npm run typecheck  # tsc --noEmit
```

### Sidecar (local, outside Docker)
```bash
cd whatsapp-sidecar
npm install
npm start          # listens on :3000, stores session in ./auth_info
```

---

## Project layout (important bits)

```
backend/
├── src/main/java/com/reminderapp/
│   ├── entity/            Reminder, Integration, DeliveryAttempt, SchedulerRun
│   ├── repository/        Spring Data JPA + custom queries (partial indexes)
│   ├── service/           ReminderService, IntegrationService, NotificationDispatchService
│   ├── scheduler/         ReminderScanScheduler, SentCleanupScheduler, QrRefreshScheduler
│   ├── integration/       DiscordService, WhatsAppClient (sidecar + disabled impl)
│   └── controller/        ReminderController, IntegrationController, MetaController, AdminController
└── src/main/resources/db/migration/
    ├── V1__init.sql
    └── V2__indexes.sql

whatsapp-sidecar/
└── server.js              Baileys + tiny HTTP surface (GET /status, /qr, POST /refresh, /send, DELETE /session)

frontend/
├── src/
│   ├── hooks/             useReminders, useIntegrations, useTheme
│   ├── components/        TopBar, ReminderCard, ReminderForm, QrPanel, StatusPill, ChannelChip…
│   ├── pages/             DashboardPage, IntegrationsPage
│   ├── lib/               apiClient (fetch + RFC-7807 errors), storage, date helpers
│   └── styles/tokens.css  Slate+Indigo semantic tokens + @theme inline
├── public/manifest.json   MV3, action.default_popup=index.html
└── vite.config.ts         base: './', @tailwindcss/vite
```

---

## Known limitations / TODOs

- **WhatsApp ToS** – Baileys is unofficial; single linked device, low volume.
- The extension is an MV3 **popup** (384 × 580). For a taller UI, register the same build as a `side_panel` instead.
- Only text messages are sent; no media, polls, reactions.
- Timezone logic assumes the server container runs UTC; reminders are converted from `app.timezone` → Instant at scan time.
- No auth on the backend yet (meant for local / single-user).

---

## License

MIT — use at your own discretion. The WhatsApp sidecar is unofficial and not affiliated with WhatsApp/Meta.# Reminder_App
