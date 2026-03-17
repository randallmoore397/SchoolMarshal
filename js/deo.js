/**
 * deo.js — DEO district tool features
 *
 * Depends on: state.js (window.SM), ui.js (window.showToast, window.openM)
 * Exposes:    window.selectTeacher, window.filterTeacherNotes,
 *             window.buildCalendar
 */
'use strict';

// ── Private note data (would come from an API in production) ──────────────────
const _teacherNotes = {
  'TEA-001284': [
    {
      date: 'Mar 14, 2025', ctx: 'School Visit',
      rating: 'Meets Expectations',
      note: 'Ms. Peabody conducted a well-structured Grade 8 Mathematics lesson. Students were engaged. Recommend monitoring Grade 7 pacing.',
    },
    {
      date: 'Feb 10, 2025', ctx: 'Classroom Observation',
      rating: 'Meets Expectations',
      note: 'Lesson plan was detailed and followed. Homework tracking could be improved.',
    },
    {
      date: 'Jan 15, 2025', ctx: 'Meeting',
      rating: 'Exceeds Expectations',
      note: 'Ms. Peabody proactively raised concerns about classroom overcrowding. Very professional and student-focused.',
    },
  ],
  'TEA-000920': [
    {
      date: 'Mar 10, 2025', ctx: 'School Visit',
      rating: 'Meets Expectations',
      note: 'Mr. Tarpeh\'s Science class was orderly. Labs are adequately stocked. Students participated well in the practical session.',
    },
  ],
  'TEA-000714': [],
  'TEA-001044': [
    {
      date: 'Mar 6, 2025', ctx: 'Classroom Observation',
      rating: 'Needs Improvement',
      note: 'Mr. Konneh arrived 15 minutes late to class. Lesson plan was not prepared in advance. Follow-up conversation scheduled.',
    },
    {
      date: 'Feb 20, 2025', ctx: 'Meeting',
      rating: 'Needs Improvement',
      note: 'Discussed punctuality and lesson planning. Mr. Konneh acknowledged the issues. Will revisit in 30 days.',
    },
  ],
};

const _ratingBadge = {
  'Exceeds Expectations': 'bg',
  'Meets Expectations':   'bb',
  'Needs Improvement':    'ba',
  'Unsatisfactory':       'br',
};

// ── Select a teacher and render their notes ───────────────────────────────────
function selectTeacher(el, name, staffId, school, subject) {
  document.querySelectorAll('.note-teacher-row').forEach(r => r.classList.remove('on'));
  el.classList.add('on');

  const pane  = document.getElementById('notes-detail-pane');
  if (!pane) return;

  const notes = _teacherNotes[staffId] || [];
  const abbr  = staffId.slice(-2);

  pane.innerHTML = `
    <div>
      <div style="display:flex;align-items:center;gap:12px;margin-bottom:16px;
                  padding:14px;background:var(--bg);border-radius:var(--r2);
                  border:1.5px solid var(--border);">
        <div style="width:46px;height:46px;border-radius:11px;background:var(--em-pale);
                    border:1.5px solid rgba(16,185,129,.2);display:flex;align-items:center;
                    justify-content:center;font-size:16px;font-weight:800;
                    color:var(--em-2);">${abbr}</div>
        <div style="flex:1;">
          <div style="font-size:15px;font-weight:800;color:var(--t1);">${name}</div>
          <div style="font-size:12px;color:var(--t3);margin-top:1px;">${subject} · ${school}</div>
          <div style="margin-top:5px;"><span class="chip-id">${staffId}</span></div>
        </div>
        <button class="btn btn-primary btn-sm" onclick="openM('m-add-note')">➕ Add Note</button>
      </div>

      ${notes.length === 0 ? `
        <div style="text-align:center;padding:40px 20px;color:var(--t4);">
          <div style="font-size:36px;margin-bottom:10px;">📭</div>
          <div style="font-size:14px;font-weight:600;color:var(--t3);">No notes yet</div>
          <div style="font-size:12.5px;margin-top:4px;">
            Click "Add Note" to record your first observation.
          </div>
        </div>` :

      notes.map(n => `
        <div style="border:1.5px solid var(--border);border-radius:var(--r2);
                    padding:14px 16px;margin-bottom:10px;background:var(--surface);">
          <div style="display:flex;align-items:center;justify-content:space-between;
                      margin-bottom:8px;flex-wrap:wrap;gap:6px;">
            <div style="display:flex;align-items:center;gap:8px;">
              <span style="font-family:'JetBrains Mono',monospace;font-size:11px;
                           color:var(--t4);">${n.date}</span>
              <span class="badge bn" style="font-size:10.5px;">${n.ctx}</span>
            </div>
            <span class="badge ${_ratingBadge[n.rating] || 'bn'}"
                  style="font-size:10.5px;">${n.rating}</span>
          </div>
          <div style="font-size:13.5px;color:var(--t2);line-height:1.65;">${n.note}</div>
          <div style="margin-top:10px;display:flex;gap:6px;">
            <button class="btn btn-outline btn-xs">✏️ Edit</button>
            <button class="btn btn-red btn-xs">🗑 Delete</button>
          </div>
        </div>`).join('')}
    </div>`;
}

// ── Filter teacher list by name ───────────────────────────────────────────────
function filterTeacherNotes(val) {
  const query = (val || '').toLowerCase();
  document.querySelectorAll('.note-teacher-row').forEach(row => {
    const nameEl = row.querySelector('[style*="font-weight:700"]');
    const name   = nameEl ? nameEl.textContent.toLowerCase() : '';
    row.style.display = name.includes(query) ? '' : 'none';
  });
}

// ── Build the visit schedule calendar ────────────────────────────────────────
function buildCalendar() {
  const wrap = document.getElementById('visit-calendar');
  if (!wrap) return;

  // March 2025 starts on Saturday (index 6), 31 days
  const VISIT_DAYS = new Set([18, 24, 28]);
  const TODAY      = 17;
  const START_DAY  = 6;  // Saturday

  // Empty offset cells
  for (let i = 0; i < START_DAY; i++) {
    const cell = document.createElement('div');
    cell.className = 'cal-day empty';
    wrap.appendChild(cell);
  }

  // Day cells
  for (let d = 1; d <= 31; d++) {
    const cell = document.createElement('div');
    const classes = ['cal-day'];
    if (d < TODAY)          classes.push('past');
    if (d === TODAY)        classes.push('today');
    if (VISIT_DAYS.has(d))  classes.push('has-visit');
    cell.className = classes.join(' ');
    cell.innerHTML = `<span>${d}</span>`;
    if (VISIT_DAYS.has(d))  cell.title = 'School visit scheduled';
    wrap.appendChild(cell);
  }
}

// ── Expose to global scope ────────────────────────────────────────────────────
window.selectTeacher      = selectTeacher;
window.filterTeacherNotes = filterTeacherNotes;
window.buildCalendar      = buildCalendar;
