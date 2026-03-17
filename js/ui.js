/**
 * ui.js — UI helpers, modals, toasts, tabs, event listeners
 *
 * Depends on: state.js (window.SM), roles.js (window.ROLES),
 *             router.js (window.go)
 * Exposes:    window.openM, window.closeM, window.stab,
 *             window.doVerify, window.rcPrev, window.showMsg,
 *             window.showToast, window.renderDemoAccounts
 *
 * NOTE: All DOM event listeners that reference document-level
 * elements are attached here via attachGlobalListeners(), which
 * is called by main.js AFTER all partials have been injected.
 */
'use strict';

// ── Modal open/close ──────────────────────────────────────────────────────────
function openM(id) {
  // RBAC gate for write-action modals
  const writeMap = {
    'm-add-stu':  ['students', 'enroll'],
    'm-compose':  ['messages'],
    'm-announce': ['notices'],
    'm-district': ['counties'],
  };
  const user = window.SM.currentUser;
  if (user && writeMap[id]) {
    const perms   = window.ROLES[user.role].permissions;
    const allowed = writeMap[id].some(p => perms.has(p));
    if (!allowed) {
      showToast('You do not have permission to perform this action.', 'err');
      return;
    }
  }
  const el = document.getElementById(id);
  if (el) el.classList.add('on');
}

function closeM(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('on');
}

// ── Tabs ──────────────────────────────────────────────────────────────────────
function stab(btn, paneId) {
  const scope = btn.closest('.card, .modal, .panel');
  if (!scope) return;
  scope.querySelectorAll('.tab').forEach(t  => t.classList.remove('on'));
  scope.querySelectorAll('.tabp').forEach(p => p.classList.remove('on'));
  btn.classList.add('on');
  const p = document.getElementById(paneId);
  if (p) p.classList.add('on');
}

// ── Verification ──────────────────────────────────────────────────────────────
function doVerify() {
  const r = document.getElementById('v-res');
  if (!r) return;
  r.classList.add('on');
  r.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ── Report card image preview ─────────────────────────────────────────────────
function rcPrev(input, side) {
  if (!input.files || !input.files[0]) return;
  const reader = new FileReader();
  reader.onload = e => {
    const prev = document.getElementById('rc-prev');
    const img  = document.getElementById('rci-' + side);
    if (prev) prev.style.display = 'grid';
    if (img)  img.src = e.target.result;

    const zone = document.getElementById(side === 'front' ? 'rcf' : 'rcb');
    if (zone) {
      const ic    = zone.querySelector('.upz-ic');
      const title = zone.querySelector('.upz-title');
      const sub   = zone.querySelector('.upz-sub');
      if (ic)    ic.textContent    = '✅';
      if (title) title.textContent = side === 'front' ? 'Front Uploaded' : 'Back Uploaded';
      if (sub)   sub.textContent   = input.files[0].name;
    }
  };
  reader.readAsDataURL(input.files[0]);
}

// ── Message detail ────────────────────────────────────────────────────────────
function showMsg() {
  const user     = window.SM.currentUser;
  const canReply = user && window.ROLES[user.role].permissions.has('messages');
  const pane     = document.getElementById('msg-detail');
  if (!pane) return;

  pane.innerHTML = `
    <div>
      <div style="display:flex;justify-content:space-between;align-items:flex-start;
                  gap:12px;flex-wrap:wrap;margin-bottom:14px;">
        <div>
          <div style="font-size:16px;font-weight:800;color:var(--t1);letter-spacing:-.2px;">
            Term 2 Compliance Deadline — Extension Request
          </div>
          <div style="font-size:12px;color:var(--t3);margin-top:3px;">
            From: <strong style="color:var(--em-2)">Principals Association (LPA)</strong>
            &nbsp;·&nbsp; Mar 17, 2025 · 10:32 AM
          </div>
        </div>
        <span class="badge ba">High Priority</span>
      </div>
      <div class="div" style="margin:10px 0;"></div>
      <div style="font-size:13.5px;line-height:1.85;color:var(--t2);">
        Dear ${user ? user.name : 'Officer'},<br><br>
        We are writing on behalf of all member principals in Montserrado County
        to respectfully request a <strong>two-week extension</strong> on the
        Term 2 report card submission deadline.<br><br>
        Many schools have been impacted by recent flooding in Paynesville,
        resulting in delayed examinations and temporary school closures.
        An extension to <strong>April 15, 2025</strong> would allow all
        schools to complete submissions accurately.<br><br>
        Respectfully,<br>
        <strong>Liberia Principals Association — Montserrado Chapter</strong>
      </div>
      ${canReply ? `
        <div class="div" style="margin:14px 0;"></div>
        <div style="font-size:11px;text-transform:uppercase;letter-spacing:1px;
                    color:var(--t4);font-weight:700;margin-bottom:8px;">Quick Reply</div>
        <textarea placeholder="Type your reply…" style="min-height:80px;width:100%;"></textarea>
        <div style="margin-top:10px;display:flex;gap:8px;">
          <button class="btn btn-primary btn-sm"
            onclick="showToast('Reply sent.','ok')">📤 Send Reply</button>
          <button class="btn btn-outline btn-sm">📋 Forward</button>
          <button class="btn btn-red btn-sm">🗑 Delete</button>
        </div>` : `
        <div class="div" style="margin:14px 0;"></div>
        <div style="background:var(--bg);border-radius:var(--r);padding:12px;
                    font-size:12.5px;color:var(--t3);text-align:center;">
          🔒 Read-only access — your role does not have reply permissions.
        </div>`}
    </div>`;
}

// ── Toast notifications ───────────────────────────────────────────────────────
function showToast(msg, type = 'ok') {
  const icons = { ok: '✅', err: '❌', warn: '⚠️', info: 'ℹ️' };
  const container = document.getElementById('toasts');
  if (!container) return;

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span class="toast-ic">${icons[type] || 'ℹ️'}</span><span>${msg}</span>`;
  container.appendChild(toast);

  setTimeout(() => {
    toast.style.transition = 'opacity .25s, transform .25s';
    toast.style.opacity    = '0';
    toast.style.transform  = 'translateX(110%)';
    setTimeout(() => toast.remove(), 280);
  }, 3800);
}

// ── Demo account buttons ──────────────────────────────────────────────────────
function renderDemoAccounts() {
  const wrap = document.getElementById('demo-accounts');
  if (!wrap) return;

  const roleColors = {
    moe: '#7C3AED', ceo: '#059669', deo: '#2563EB',
    principal: '#D97706', teacher: '#5A6478',
  };
  const roleLabels = {
    moe: 'MOE Admin', ceo: 'County CEO', deo: 'District DEO',
    principal: 'Principal', teacher: 'Teacher',
  };

  window.DEMO_USERS.forEach(u => {
    const c   = roleColors[u.role];
    const btn = document.createElement('button');
    btn.className  = 'btn btn-outline btn-sm';
    btn.style.cssText = 'width:100%;justify-content:flex-start;gap:10px;padding:8px 12px;border-color:var(--border);text-align:left;';
    btn.innerHTML = `
      <div style="width:28px;height:28px;border-radius:7px;background:${c}22;
                  border:1px solid ${c}44;display:flex;align-items:center;
                  justify-content:center;font-size:11px;font-weight:800;
                  color:${c};flex-shrink:0;">${u.initials}</div>
      <div style="flex:1;overflow:hidden;">
        <div style="font-size:12.5px;font-weight:700;color:var(--t1);">${u.name}</div>
        <div style="font-size:10.5px;color:var(--t3);">${roleLabels[u.role]} · ${u.county}</div>
      </div>
      <span style="font-size:10px;font-weight:700;padding:2px 7px;border-radius:99px;
                   background:${c}18;color:${c};">${roleLabels[u.role]}</span>`;
    btn.onclick = () => {
      const emailEl = document.getElementById('login-email');
      const pwEl    = document.getElementById('login-pw');
      if (emailEl) emailEl.value = u.email;
      if (pwEl)    pwEl.value    = u.pw;
    };
    wrap.appendChild(btn);
  });
}

// ── Global event listeners (called by main.js after DOM is ready) ─────────────
function attachGlobalListeners() {
  // Close overlays on backdrop click
  document.querySelectorAll('.overlay').forEach(o => {
    o.addEventListener('click', e => {
      if (e.target === o) o.classList.remove('on');
    });
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      document.querySelectorAll('.overlay.on').forEach(o => o.classList.remove('on'));
    }
    // Enter to submit login form
    if (e.key === 'Enter') {
      const authScreen = document.getElementById('auth-screen');
      if (authScreen && authScreen.style.display !== 'none') {
        const loginPane = document.getElementById('auth-login');
        if (loginPane && loginPane.style.display !== 'none') {
          window.doLogin();
        }
      }
    }
  });

  // Drag-and-drop on upload zones
  document.querySelectorAll('.upz').forEach(z => {
    z.addEventListener('dragover', e => { e.preventDefault(); z.classList.add('over'); });
    z.addEventListener('dragleave', () => z.classList.remove('over'));
    z.addEventListener('drop', e => {
      e.preventDefault();
      z.classList.remove('over');
      const f = e.dataTransfer.files[0];
      if (!f) return;
      const inp = z.querySelector('input[type=file]');
      if (inp) {
        const dt = new DataTransfer();
        dt.items.add(f);
        inp.files = dt.files;
        inp.dispatchEvent(new Event('change'));
      }
    });
  });
}

// ── Expose to global scope ────────────────────────────────────────────────────
window.openM               = openM;
window.closeM              = closeM;
window.stab                = stab;
window.doVerify            = doVerify;
window.rcPrev              = rcPrev;
window.showMsg             = showMsg;
window.showToast           = showToast;
window.renderDemoAccounts  = renderDemoAccounts;
window.attachGlobalListeners = attachGlobalListeners;
