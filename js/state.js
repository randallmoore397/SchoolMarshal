/**
 * state.js — Shared application state
 *
 * Single source of truth for session data.
 * All modules read/write through these exported accessors.
 * Exposed on window.SM so every module can access it
 * without circular imports.
 */
'use strict';

const _state = {
  currentUser:      null,
  registeredUsers:  [],   // populated after roles.js loads
  selectedRegRole:  'ceo',
};

window.SM = {
  // ── Getters ──
  get currentUser()     { return _state.currentUser; },
  get registeredUsers() { return _state.registeredUsers; },
  get selectedRegRole() { return _state.selectedRegRole; },

  // ── Setters ──
  set currentUser(u)     { _state.currentUser = u; },
  set registeredUsers(a) { _state.registeredUsers = a; },
  set selectedRegRole(r) { _state.selectedRegRole = r; },
};
