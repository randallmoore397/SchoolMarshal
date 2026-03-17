/**
 * auth.js — Authentication and session management
 *
 * Depends on: state.js (window.SM), roles.js (window.ROLES, window.DEMO_USERS)
 * Exposes:    window.doLogin, window.doRegister, window.loginAs,
 *             window.doLogout, window.switchAuthTab, window.selectRole,
 *             window.togglePw, window.applyNavRBAC
 */
'use strict';

// ── Auth tab switcher ─────────────────────────────────────────────────────────
function switchAuthTab(tab) {
  document.getElementById('auth-login').style.display    = tab === 'login'    ? 'block' : 'none';
  document.getElementById('auth-register').style.display = tab === 'register' ? 'block' : 'none';
  document.getElementById('atab-login').classList.toggle('on',    tab === 'login');
  document.getElementById('atab-register').classList.toggle('on', tab === 'register');
}

// ── Role card selector (register form) ───────────────────────────────────────
function selectRole(role, el) {
  document.querySelectorAll('#role-grid .role-card:not(.disabled)')
    .forEach(c => c.classList.remove('sel'));
  el.classList.add('sel');
  window.SM.selectedRegRole = role;
  const labels = { ceo: 'County Education Officer', deo: 'District Education Officer' };
  document.getElementById('selected-role-label').textContent = labels[role] || role;
  document.getElementById('reg-district-wrap').style.display = role === 'deo' ? 'block' : 'none';
}

// ── Password show/hide toggle ─────────────────────────────────────────────────
function togglePw(inputId, icon) {
  const inp = document.getElementById(inputId);
  if (!inp) return;
  if (inp.type === 'password') { inp.type = 'text';     icon.textContent = '🙈'; }
  else                         { inp.type = 'password'; icon.textContent = '👁'; }
}

// ── Login ─────────────────────────────────────────────────────────────────────
function doLogin() {
  const email  = (document.getElementById('login-email').value || '').trim().toLowerCase();
  const pw     = document.getElementById('login-pw').value || '';
  const errEl  = document.getElementById('login-err');
  const errMsg = document.getElementById('login-err-msg');

  errEl.classList.remove('show');

  if (!email || !pw) {
    errMsg.textContent = 'Please enter your email and password.';
    errEl.classList.add('show');
    return;
  }

  const user = window.SM.registeredUsers.find(
    u => u.email.toLowerCase() === email && u.pw === pw
  );

  if (!user) {
    errMsg.textContent = 'Incorrect email or password. Please try again.';
    errEl.classList.add('show');
    return;
  }

  loginAs(user);
}

// ── Register ──────────────────────────────────────────────────────────────────
function doRegister() {
  const fname    = (document.getElementById('reg-fname').value    || '').trim();
  const lname    = (document.getElementById('reg-lname').value    || '').trim();
  const email    = (document.getElementById('reg-email').value    || '').trim().toLowerCase();
  const phone    = (document.getElementById('reg-phone').value    || '').trim();
  const county   = document.getElementById('reg-county').value    || '';
  const district = (document.getElementById('reg-district').value || '').trim();
  const staffId  = (document.getElementById('reg-staffid').value  || '').trim();
  const pw       = document.getElementById('reg-pw').value  || '';
  const pw2      = document.getElementById('reg-pw2').value || '';
  const errEl    = document.getElementById('reg-err');
  const errMsg   = document.getElementById('reg-err-msg');
  const role     = window.SM.selectedRegRole;

  errEl.classList.remove('show');

  const fail = (msg) => { errMsg.textContent = msg; errEl.classList.add('show'); };

  if (!fname || !lname || !email || !county || !staffId || !pw)
    return fail('Please fill in all required fields.');
  if (!email.includes('@'))
    return fail('Please enter a valid email address.');
  if (window.SM.registeredUsers.find(u => u.email.toLowerCase() === email))
    return fail('An account with this email already exists.');
  if (pw.length < 8)
    return fail('Password must be at least 8 characters.');
  if (pw !== pw2)
    return fail('Passwords do not match.');
  if (role === 'deo' && !district)
    return fail('Please enter your assigned district.');

  const newUser = {
    email, pw, role,
    name: `${fname} ${lname}`,
    county, district, school: '', subject: '',
    initials: (fname[0] + lname[0]).toUpperCase(),
    staffId, phone,
  };

  window.SM.registeredUsers = [...window.SM.registeredUsers, newUser];
  window.showToast(`Account created for ${newUser.name}. You can now sign in.`, 'ok');

  document.getElementById('login-email').value = email;
  document.getElementById('login-pw').value    = pw;
  switchAuthTab('login');
}

// ── Login as user (applies session and RBAC) ──────────────────────────────────
function loginAs(user) {
  window.SM.currentUser = user;
  const roleDef = window.ROLES[user.role];

  const scope = roleDef.scope
    .replace('{county}',   user.county   || '')
    .replace('{district}', user.district || '')
    .replace('{school}',   user.school   || '')
    .replace('{subject}',  user.subject  || '');

  // Update sidebar user card
  const sbName = document.querySelector('.sb-uname');
  const sbRole = document.querySelector('.sb-urole');
  const sbAv   = document.querySelector('.sb-uav');
  if (sbName) sbName.textContent = user.name;
  if (sbRole) sbRole.textContent = roleDef.label;
  if (sbAv)   sbAv.textContent   = user.initials;

  // Update topbar
  const tbInitials = document.getElementById('tb-av-initials');
  const tbName     = document.getElementById('tb-av-name');
  const tbScope    = document.getElementById('tb-av-scope');
  const tbBadge    = document.getElementById('tb-role-badge');
  if (tbInitials) tbInitials.textContent = user.initials;
  if (tbName)     tbName.textContent     = user.name;
  if (tbScope)    tbScope.textContent    = scope + ' · Sign out';
  if (tbBadge)  { tbBadge.className = `role-badge ${roleDef.badge}`; tbBadge.textContent = roleDef.label; }

  // Apply sidebar nav RBAC
  applyNavRBAC(roleDef);

  // Hide auth screen, show app
  const authScreen = document.getElementById('auth-screen');
  if (authScreen) authScreen.style.display = 'none';

  // Navigate to dashboard
  window.go('dash', document.querySelector('.sb-link'));

  // Personalise greeting
  const greetEl = document.querySelector('#p-dash [data-greeting]');
  if (greetEl) {
    const hour   = new Date().getHours();
    const greet  = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
    greetEl.textContent = `${greet}, ${user.name.split(' ')[0]} 👋`;
  }
  const subEl = document.querySelector('#p-dash [data-dash-sub]');
  if (subEl) subEl.textContent = `${scope} · ${new Date().toLocaleDateString('en-US', { weekday:'long', month:'long', day:'numeric', year:'numeric' })}`;

  setTimeout(() => window.showToast(`Signed in as ${user.name} — ${roleDef.label}`, 'ok'), 400);
}

// ── Apply nav RBAC ────────────────────────────────────────────────────────────
function applyNavRBAC(roleDef) {
  document.querySelectorAll('.sb-link').forEach(link => {
    const match = (link.getAttribute('onclick') || '').match(/go\('([\w-]+)'/);
    if (!match) return;
    link.style.display = roleDef.permissions.has(match[1]) ? '' : 'none';
  });

  // Hide section group labels if all their links are hidden
  document.querySelectorAll('.sb-group').forEach(label => {
    let next = label.nextElementSibling;
    let anyVisible = false;
    while (next && !next.classList.contains('sb-group')) {
      if (next.classList.contains('sb-link') && next.style.display !== 'none') {
        anyVisible = true;
        break;
      }
      next = next.nextElementSibling;
    }
    label.style.display = anyVisible ? '' : 'none';
  });
}

// ── Logout ────────────────────────────────────────────────────────────────────
function doLogout() {
  if (!confirm('Sign out of SchoolMarshal?')) return;
  window.SM.currentUser = null;

  const authScreen = document.getElementById('auth-screen');
  if (authScreen) authScreen.style.display = 'flex';

  const loginEmail = document.getElementById('login-email');
  const loginPw    = document.getElementById('login-pw');
  const loginErr   = document.getElementById('login-err');
  if (loginEmail) loginEmail.value = '';
  if (loginPw)    loginPw.value    = '';
  if (loginErr)   loginErr.classList.remove('show');

  switchAuthTab('login');
  window.showToast('Signed out successfully.', 'info');
}

// ── Expose to global scope ────────────────────────────────────────────────────
window.switchAuthTab = switchAuthTab;
window.selectRole    = selectRole;
window.togglePw      = togglePw;
window.doLogin       = doLogin;
window.doRegister    = doRegister;
window.loginAs       = loginAs;
window.doLogout      = doLogout;
window.applyNavRBAC  = applyNavRBAC;
