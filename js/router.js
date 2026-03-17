/**
 * router.js — Panel navigation and RBAC gate
 *
 * Depends on: state.js (window.SM), roles.js (window.ROLES)
 * Exposes:    window.go, window.TITLES, window.showAccessDenied
 */
'use strict';

// ── Panel title map ───────────────────────────────────────────────────────────
const TITLES = {
  'dash':            'Dashboard',
  'counties':        'Counties & Districts',
  'schools':         'Schools Registry',
  'staff':           'Staff & Teachers',
  'creds':           'Credential Verification',
  'students':        'Student Registry',
  'enroll':          'Enrollment & Transfers',
  'rc':              'Report Cards',
  'verify':          'Verify Record',
  'fraud':           'Fraud Alerts',
  'compliance':      'Compliance Monitor',
  'messages':        'Communications',
  'notices':         'Announcements',
  'analytics':       'Analytics',
  'attendance':      'Attendance Tracking',
  'settings':        'Settings',
  'deo-inspect':     'Inspection Reports',
  'deo-analytics':   'District Analytics',
  'deo-notes':       'Teacher Performance Notes',
  'deo-schedule':    'Visit Schedule',
  'deo-announce':    'District Announcements',
  'deo-compliance':  'Compliance Tracker',
};

// ── Navigate to a panel ───────────────────────────────────────────────────────
function go(id, el) {
  const user = window.SM.currentUser;

  // RBAC gate
  if (user) {
    const roleDef = window.ROLES[user.role];
    if (!roleDef.permissions.has(id)) {
      showAccessDenied(id);
      _setActiveLink(el);
      _setTopbarTitle(id);
      return;
    }
  }

  // Hide all panels, show the target
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('on'));
  const panel = document.getElementById('p-' + id);
  if (panel) panel.classList.add('on');

  _setActiveLink(el);
  _setTopbarTitle(id);

  const content = document.querySelector('.content');
  if (content) content.scrollTop = 0;
}

function _setActiveLink(el) {
  if (!el) return;
  document.querySelectorAll('.sb-link').forEach(l => l.classList.remove('on'));
  el.classList.add('on');
}

function _setTopbarTitle(id) {
  const el = document.getElementById('tb-title');
  if (el) el.textContent = TITLES[id] || id;
}

// ── Access denied screen ──────────────────────────────────────────────────────
function showAccessDenied(panelId) {
  document.querySelectorAll('.panel').forEach(p => p.classList.remove('on'));

  let denied = document.getElementById('p-denied');
  if (!denied) {
    denied = document.createElement('div');
    denied.id        = 'p-denied';
    denied.className = 'panel';
    const content = document.querySelector('.content');
    if (content) content.appendChild(denied);
  }

  const user    = window.SM.currentUser;
  const roleDef = window.ROLES[user.role];
  const feature = TITLES[panelId] || panelId;

  denied.innerHTML = `
    <div style="display:flex;flex-direction:column;align-items:center;
                justify-content:center;padding:80px 20px;text-align:center;">
      <div style="width:72px;height:72px;border-radius:18px;
                  background:var(--red-bg);border:2px solid var(--red-b);
                  display:flex;align-items:center;justify-content:center;
                  font-size:32px;margin-bottom:20px;">🔒</div>
      <div style="font-size:22px;font-weight:800;color:var(--t1);
                  letter-spacing:-.3px;margin-bottom:8px;">Access Restricted</div>
      <div style="font-size:14px;color:var(--t3);max-width:420px;
                  line-height:1.7;margin-bottom:24px;">
        <strong>${feature}</strong> is not available for your role.<br>
        Your role (<strong>${roleDef.label}</strong>) has access only to
        features within your administrative level.
      </div>
      <div style="background:var(--bg);border:1.5px solid var(--border);
                  border-radius:var(--r2);padding:16px 22px;
                  max-width:380px;width:100%;text-align:left;">
        <div style="font-size:11px;font-weight:700;text-transform:uppercase;
                    letter-spacing:1px;color:var(--t4);margin-bottom:10px;">
          Your accessible sections
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:6px;">
          ${[...roleDef.permissions].map(p => `
            <span style="background:var(--em-pale);border:1px solid rgba(16,185,129,.2);
                         color:var(--em-2);border-radius:99px;padding:3px 10px;
                         font-size:11.5px;font-weight:600;">${TITLES[p] || p}</span>
          `).join('')}
        </div>
      </div>
      <div style="margin-top:22px;font-size:13px;color:var(--t4);">
        Need broader access? Contact your County Education Officer or MOE administrator.
      </div>
    </div>`;

  denied.classList.add('on');
}

// ── Expose to global scope ────────────────────────────────────────────────────
window.TITLES           = TITLES;
window.go               = go;
window.showAccessDenied = showAccessDenied;
