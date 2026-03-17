/**
 * main.js — SchoolMarshal Application Bootstrap
 *
 * This is the single entry point loaded by index.html.
 *
 * Boot sequence:
 *  1. Fetch and inject all HTML partials into the DOM
 *  2. Dynamically import JS modules in dependency order
 *  3. Attach global DOM event listeners (overlays, keyboard, drag-drop)
 *  4. Render demo account buttons
 *  5. Build the DEO visit calendar
 *  6. Fade in the app
 *
 * Why this order matters:
 *  - Partials must be in the DOM before any JS queries the DOM
 *  - Modules must be imported before any window.* functions are called
 *  - Event listeners must attach after overlays exist in the DOM
 */
'use strict';

// ── Page panels to load, in sidebar display order ─────────────────────────────
const PAGES = [
  'dashboard',
  'counties',
  'schools',
  'staff',
  'credentials',
  'students',
  'enrollment',
  'report-cards',
  'verify',
  'fraud',
  'compliance',
  'messages',
  'announcements',
  'analytics',
  'attendance',
  'settings',
  'deo-inspections',
  'deo-analytics',
  'deo-teacher-notes',
  'deo-visit-schedule',
  'deo-announcements',
  'deo-compliance',
];

// ── Layout partials ───────────────────────────────────────────────────────────
const LAYOUT = [
  { file: 'pages/auth-screen.html', targetId: 'auth-root'    },
  { file: 'pages/sidebar.html',     targetId: 'sidebar-root' },
  { file: 'pages/topbar.html',      targetId: 'topbar-root'  },
  { file: 'pages/modals.html',      targetId: 'modals-root'  },
];

// ── Utility: fetch a file and return its text ─────────────────────────────────
async function loadFile(path) {
  const res = await fetch(path);
  if (!res.ok) throw new Error(`HTTP ${res.status} loading: ${path}`);
  return res.text();
}

// ── Step 1: inject layout partials (auth, sidebar, topbar, modals) ───────────
async function injectLayout() {
  // Run in parallel — order doesn't matter for layout partials
  await Promise.all(LAYOUT.map(async ({ file, targetId }) => {
    const html   = await loadFile(file);
    const target = document.getElementById(targetId);
    if (!target) throw new Error(`Target #${targetId} not found in index.html`);
    target.innerHTML = html;
  }));
}

// ── Step 2: inject page panels sequentially into #content-root ───────────────
async function injectPages() {
  const root = document.getElementById('content-root');
  if (!root) throw new Error('#content-root not found in index.html');

  // Sequential to preserve DOM order (panels must appear in sidebar order)
  for (const page of PAGES) {
    const html = await loadFile(`pages/${page}.html`);
    const temp = document.createElement('div');
    temp.innerHTML = html;
    // Move children out of temp so we don't get an extra wrapper div
    while (temp.firstChild) root.appendChild(temp.firstChild);
  }
}

// ── Step 3: import JS modules in dependency order ─────────────────────────────
async function importModules() {
  // state.js first — creates window.SM before anything else touches it
  await import('./state.js');
  // roles.js — seeds window.ROLES, window.DEMO_USERS, window.SM.registeredUsers
  await import('./roles.js');
  // auth.js — needs window.SM + window.ROLES
  await import('./auth.js');
  // router.js — needs window.SM + window.ROLES
  await import('./router.js');
  // ui.js — needs window.SM + window.ROLES + window.go + window.doLogin
  await import('./ui.js');
  // deo.js — needs window.openM + window.showToast
  await import('./deo.js');
}

// ── Step 4: boot the app after everything is in the DOM ──────────────────────
function boot() {
  // Attach global event listeners now that the DOM is fully assembled
  if (typeof window.attachGlobalListeners === 'function') {
    window.attachGlobalListeners();
  }

  // Render demo account quick-fill buttons in the login form
  if (typeof window.renderDemoAccounts === 'function') {
    window.renderDemoAccounts();
  }

  // Build the DEO visit schedule calendar
  if (typeof window.buildCalendar === 'function') {
    window.buildCalendar();
  }
}

// ── Entry point ───────────────────────────────────────────────────────────────
async function init() {
  try {
    // Start invisible to avoid flash of unstyled content
    document.body.style.opacity = '0';

    // 1. Inject all HTML into the DOM
    await injectLayout();
    await injectPages();

    // 2. Import all JS modules (now the DOM exists so they can query it safely)
    await importModules();

    // 3. Boot: attach listeners, render dynamic content
    boot();

    // 4. Fade in
    document.body.style.transition = 'opacity 0.18s ease';
    document.body.style.opacity    = '1';

  } catch (err) {
    console.error('[SchoolMarshal] Boot failed:', err);
    document.body.style.opacity = '1';
    document.body.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;
                  min-height:100vh;flex-direction:column;gap:14px;padding:24px;
                  text-align:center;font-family:sans-serif;">
        <div style="font-size:48px;">⚠️</div>
        <div style="font-size:20px;font-weight:700;color:#DC2626;">
          SchoolMarshal failed to start
        </div>
        <div style="font-size:14px;color:#555;max-width:500px;line-height:1.7;">
          <strong>Error:</strong> ${err.message}<br><br>
          You must open this app through a <strong>local web server</strong>,
          not by double-clicking the HTML file.<br><br>
          <strong>Quick fix:</strong> In VS Code, right-click
          <code>index.html</code> and choose
          <em>"Open with Live Server"</em>.
        </div>
      </div>`;
  }
}

// Run once the HTML document is parsed
document.addEventListener('DOMContentLoaded', init);
