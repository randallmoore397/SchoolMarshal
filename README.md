# SchoolMarshal
### Liberia Educational & District Records Management System
> Ministry of Education, Republic of Liberia

---

## 🚀 Quick Start

**You must use a local server.** ES modules cannot load over `file://` URLs.

### Option 1 — VS Code Live Server (Recommended)
1. Open the `SchoolMarshal/` folder in VS Code
2. Install the **Live Server** extension (Ritwick Dey)
3. Right-click `index.html` → **"Open with Live Server"**
4. Browser opens at `http://127.0.0.1:5500`

### Option 2 — Python (no install needed)
```bash
cd SchoolMarshal
python3 -m http.server 5500
# Open http://localhost:5500
```

### Option 3 — Node http-server
```bash
npm install -g http-server
cd SchoolMarshal
http-server -p 5500
# Open http://localhost:5500
```

---

## 📁 Project Structure

```
SchoolMarshal/
│
├── index.html               ← App shell (no content, just wires everything)
│
├── css/
│   ├── base.css             ← CSS variables (:root), body, typography, scrollbar
│   ├── layout.css           ← Sidebar, topbar, main layout, panels, page headers, grids
│   ├── components.css       ← KPI cards, cards, buttons, badges, chips, tables,
│   │                           forms, modals, feed, messages, school cards, toasts
│   ├── auth.css             ← Login screen, register form, role selector cards
│   └── deo.css              ← DEO-specific: teacher note rows, calendar day cells
│
├── js/
│   ├── main.js              ← Bootstrap: fetches all partials, imports modules, inits app
│   ├── roles.js             ← ROLES config (permissions per role) + DEMO_USERS
│   ├── auth.js              ← Login, register, session state, RBAC application, logout
│   ├── router.js            ← Panel navigation (go()), RBAC gate, access-denied screen
│   ├── ui.js                ← Modals, tabs, toast, verify, report card upload, messages
│   └── deo.js               ← DEO features: teacher notes, calendar, filtering
│
└── pages/
    │
    ├── ── Layout Partials ──
    ├── auth-screen.html     ← Login + Register screens
    ├── sidebar.html         ← Navigation sidebar
    ├── topbar.html          ← Top header bar
    ├── modals.html          ← All overlay dialogs (add student, compose, etc.)
    │
    ├── ── Core Panels ──
    ├── dashboard.html       ← Overview: KPIs, activity feed, quick actions
    ├── counties.html        ← Counties & Districts admin hierarchy
    ├── schools.html         ← Schools registry grid
    ├── staff.html           ← Teachers & staff table
    ├── credentials.html     ← Teacher credential verification
    ├── students.html        ← Student registry with search/filters
    ├── enrollment.html      ← New enrollment form + transfer management
    ├── report-cards.html    ← Upload (front/back), statistics, recent uploads
    ├── verify.html          ← Official student verification portal
    ├── fraud.html           ← Fraud detection & flagged records
    ├── compliance.html      ← County-level compliance monitor
    ├── messages.html        ← Communications inbox
    ├── announcements.html   ← County/national announcements
    ├── analytics.html       ← Performance analytics & downloadable reports
    ├── attendance.html      ← County attendance tracking
    ├── settings.html        ← Account settings + system info
    │
    └── ── DEO District Tools ──
        ├── deo-inspections.html    ← Log & track school inspection visits
        ├── deo-analytics.html      ← District-scoped analytics
        ├── deo-teacher-notes.html  ← Private teacher performance notes
        ├── deo-visit-schedule.html ← Schedule & calendar of school visits
        ├── deo-announcements.html  ← District-only announcements
        └── deo-compliance.html     ← Per-school submission matrix
```

---

## 🔐 Role-Based Access Control

Registration is open **only** to County CEO and District DEO roles.
Principal and Teacher accounts must be created by an authorised officer.

| Role              | Access Level                          |
|-------------------|---------------------------------------|
| MOE Super Admin   | Full system — all 15 counties         |
| County CEO        | Full access scoped to their county    |
| District DEO      | District tools + student/school data  |
| Principal         | Their school: students, report cards  |
| Teacher           | Report cards, verify, messages only   |

### Demo Accounts

| Email                    | Password      | Role            |
|--------------------------|---------------|-----------------|
| admin@moe.gov.lr         | Admin@2025    | MOE Super Admin |
| j.kollie@moe.gov.lr      | Kollie@2025   | County CEO      |
| r.kamara@moe.gov.lr      | Kamara@2025   | County CEO      |
| b.togba@deo.gov.lr       | Togba@2025    | District DEO    |
| p.flomo@lofa.gov.lr      | Flomo@2025    | Principal       |
| a.peabody@cdb.edu.lr     | Peabody@2025  | Teacher         |

---

## 🛠 How It Works

### Partial Loading (main.js)
`main.js` uses `fetch()` to load every HTML partial file, then injects them
into placeholder `div` elements in `index.html`. This is why a local server
is required — browsers block `fetch()` on `file://` URLs for security.

```
index.html  →  main.js  →  fetch(pages/*.html)  →  inject into DOM
                        →  import(js/*.js)       →  expose to window
                        →  SM_init()             →  renderDemoAccounts + buildCalendar
```

### Module System
All JS files use `'use strict'` and expose their public functions via
`window.*` so that HTML `onclick` attributes continue to work without
requiring a full component framework.

### Adding a New Page
1. Create `pages/my-page.html` with `<div id="p-my-page" class="panel">`
2. Add `'my-page'` to the `PAGES` array in `js/main.js`
3. Add a sidebar link in `pages/sidebar.html`: `onclick="go('my-page',this)"`
4. Add the panel ID to the relevant role's `permissions` Set in `js/roles.js`
5. Add a title entry in `TITLES` in `js/router.js`

---

## 🌐 Production Notes

This is a **frontend-only prototype**. For a real production deployment:

- Replace `DEMO_USERS` in `roles.js` with API calls to a real auth server
- Move RBAC enforcement to the **server side** — never trust client-side only
- Add a backend (Node/Express or Python/FastAPI) with JWT authentication
- Store data in a real database (PostgreSQL recommended for government systems)
- Add HTTPS — never deploy government systems over plain HTTP
- Implement audit logging for all verification and fraud review actions

---

*SchoolMarshal v2.1 · Ministry of Education, Republic of Liberia*
