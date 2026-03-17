/**
 * roles.js — Role definitions and demo user accounts
 *
 * Depends on: state.js  (window.SM)
 * Exposes:    window.ROLES, window.DEMO_USERS
 */
'use strict';

// ── Role permission sets ──────────────────────────────────────────────────────
const ROLES = {
  moe: {
    label: 'MOE Super Admin',
    badge: 'rb-moe',
    color: '#7C3AED',
    scope: 'All 15 Counties',
    permissions: new Set([
      'dash','counties','schools','staff','creds','students',
      'enroll','rc','verify','fraud','compliance','messages',
      'notices','analytics','attendance','settings',
    ]),
  },
  ceo: {
    label: 'County CEO',
    badge: 'rb-ceo',
    color: '#059669',
    scope: '{county} County',
    permissions: new Set([
      'dash','counties','schools','staff','creds','students',
      'enroll','rc','verify','fraud','compliance','messages',
      'notices','analytics','attendance','settings',
    ]),
  },
  deo: {
    label: 'District DEO',
    badge: 'rb-deo',
    color: '#2563EB',
    scope: '{district} District',
    permissions: new Set([
      'dash','schools','staff','students','enroll','rc',
      'verify','compliance','messages','notices','attendance','settings',
      'deo-inspect','deo-analytics','deo-notes',
      'deo-schedule','deo-announce','deo-compliance',
    ]),
  },
  principal: {
    label: 'Principal',
    badge: 'rb-principal',
    color: '#D97706',
    scope: '{school} School',
    permissions: new Set([
      'dash','students','rc','verify','messages','notices','attendance','settings',
    ]),
  },
  teacher: {
    label: 'Teacher',
    badge: 'rb-teacher',
    color: '#5A6478',
    scope: '{school} — {subject}',
    permissions: new Set([
      'dash','rc','verify','messages','notices','settings',
    ]),
  },
};

// ── Demo accounts (simulates a user database) ─────────────────────────────────
const DEMO_USERS = [
  {
    email: 'admin@moe.gov.lr',    pw: 'Admin@2025',
    role: 'moe',       name: 'Dr. S. Weah',
    county: 'All Counties', district: '', school: '', subject: '',
    initials: 'SW',
  },
  {
    email: 'j.kollie@moe.gov.lr', pw: 'Kollie@2025',
    role: 'ceo',       name: 'James Kollie',
    county: 'Montserrado', district: '', school: '', subject: '',
    initials: 'JK',
  },
  {
    email: 'r.kamara@moe.gov.lr', pw: 'Kamara@2025',
    role: 'ceo',       name: 'Rose Kamara',
    county: 'Nimba', district: '', school: '', subject: '',
    initials: 'RK',
  },
  {
    email: 'b.togba@deo.gov.lr',  pw: 'Togba@2025',
    role: 'deo',       name: 'Benjamin Togba',
    county: 'Nimba', district: 'Ganta District', school: '', subject: '',
    initials: 'BT',
  },
  {
    email: 'p.flomo@lofa.gov.lr', pw: 'Flomo@2025',
    role: 'principal', name: 'Mr. P. Flomo',
    county: 'Lofa', district: 'Voinjama District',
    school: 'Lofa Central High', subject: '',
    initials: 'PF',
  },
  {
    email: 'a.peabody@cdb.edu.lr', pw: 'Peabody@2025',
    role: 'teacher',   name: 'Ms. A. Peabody',
    county: 'Montserrado', district: 'Monrovia Central',
    school: 'C.D.B. King Elementary', subject: 'Mathematics',
    initials: 'AP',
  },
];

// ── Seed shared state with the demo user list ─────────────────────────────────
window.SM.registeredUsers = [...DEMO_USERS];

// ── Expose to global scope ────────────────────────────────────────────────────
window.ROLES      = ROLES;
window.DEMO_USERS = DEMO_USERS;
