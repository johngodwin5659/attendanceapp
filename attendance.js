(function () {
  const STORAGE_KEY = 'attendance_roster_v1';
  const DATE_KEY = 'attendance_date_v1';

  const todayStr = new Date().toDateString(); // e.g. "Wed Aug 26 2026" -> used as the "session key"
  const todayDisplay = new Date().toLocaleDateString(undefined, {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  document.getElementById('todayDate').textContent = todayDisplay;

  const nameInput = document.getElementById('nameInput');
  const matricInput = document.getElementById('matricInput');
  const addForm = document.getElementById('addForm');
  const formError = document.getElementById('formError');
  const rosterList = document.getElementById('rosterList');
  const emptyState = document.getElementById('emptyState');

  const statTotal = document.getElementById('statTotal');
  const statPresent = document.getElementById('statPresent');
  const statAbsent = document.getElementById('statAbsent');
  const statPercent = document.getElementById('statPercent');

  /** Load roster from localStorage, resetting attendance if it's a new day. */
  function loadRoster() {
    let roster = [];
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) roster = JSON.parse(raw);
    } catch (e) {
      roster = [];
    }
    const storedDate = localStorage.getItem(DATE_KEY);
    if (storedDate !== todayStr) {
      // New session/day: everyone starts unmarked (absent) by default.
      roster = roster.map(s => ({ ...s, present: false }));
      localStorage.setItem(DATE_KEY, todayStr);
      persist(roster);
    }
    return roster;
  }

  function persist(roster) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(roster));
  }

  let roster = loadRoster();

  function showError(msg) {
    formError.textContent = msg;
    formError.classList.remove('hidden');
  }

  function clearError() {
    formError.textContent = '';
    formError.classList.add('hidden');
  }

  function uid() {
    return 's_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function addStudent(name, matric) {
    roster.push({ id: uid(), name, matric, present: false });
    persist(roster);
    render();
  }

  function removeStudent(id) {
    roster = roster.filter(s => s.id !== id);
    persist(roster);
    render();
  }

  function toggleStudent(id) {
    roster = roster.map(s => s.id === id ? { ...s, present: !s.present } : s);
    persist(roster);
    render();
  }

  function renderStats() {
    const total = roster.length;
    const present = roster.filter(s => s.present).length;
    const absent = total - present;
    const pct = total === 0 ? 0 : Math.round((present / total) * 100);

    statTotal.textContent = total;
    statPresent.textContent = present;
    statAbsent.textContent = absent;
    statPercent.textContent = pct + '%';
  }

  function studentRow(s) {
    const li = document.createElement('li');
    li.className = 'flex items-center justify-between gap-4 px-6 py-4';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-4 min-w-0';

    const badge = document.createElement('span');
    badge.className = 'shrink-0 w-9 h-9 rounded-full flex items-center justify-center font-display font-semibold text-sm ' +
      (s.present ? 'bg-emerald-600 text-white' : 'bg-ink-900/10 text-ink-700/50');
    badge.textContent = s.name.trim().charAt(0).toUpperCase() || '?';

    const info = document.createElement('div');
    info.className = 'min-w-0';
    const nameEl = document.createElement('p');
    nameEl.className = 'font-medium text-ink-950 truncate';
    nameEl.textContent = s.name;
    const matricEl = document.createElement('p');
    matricEl.className = 'text-xs font-mono text-ink-700/50';
    matricEl.textContent = s.matric;
    info.appendChild(nameEl);
    info.appendChild(matricEl);

    left.appendChild(badge);
    left.appendChild(info);

    const right = document.createElement('div');
    right.className = 'flex items-center gap-2 shrink-0';

    const toggleBtn = document.createElement('button');
    toggleBtn.type = 'button';
    toggleBtn.className = 'px-4 py-1.5 rounded-full text-sm font-semibold transition-colors border ' +
      (s.present
        ? 'bg-emerald-600 border-emerald-600 text-white hover:bg-emerald-700'
        : 'bg-clay-600/10 border-clay-600/30 text-clay-600 hover:bg-clay-600/20');
    toggleBtn.textContent = s.present ? 'Present' : 'Absent';
    toggleBtn.setAttribute('aria-pressed', String(s.present));
    toggleBtn.addEventListener('click', () => toggleStudent(s.id));

    const delBtn = document.createElement('button');
    delBtn.type = 'button';
    delBtn.className = 'w-8 h-8 flex items-center justify-center rounded-sm text-ink-700/40 hover:text-clay-600 hover:bg-clay-600/10 transition-colors';
    delBtn.setAttribute('aria-label', 'Remove ' + s.name);
    delBtn.title = 'Remove student';
    delBtn.innerHTML = '&#10005;';
    delBtn.addEventListener('click', () => removeStudent(s.id));

    right.appendChild(toggleBtn);
    right.appendChild(delBtn);

    li.appendChild(left);
    li.appendChild(right);
    return li;
  }

  function render() {
    rosterList.innerHTML = '';
    if (roster.length === 0) {
      emptyState.classList.remove('hidden');
    } else {
      emptyState.classList.add('hidden');
      roster.forEach(s => rosterList.appendChild(studentRow(s)));
    }
    renderStats();
  }

  addForm.addEventListener('submit', function (e) {
    e.preventDefault();
    const name = nameInput.value.trim();
    const matric = matricInput.value.trim();

    if (!name || !matric) {
      showError('Please enter both a student name and a matric number before adding.');
      return;
    }

    clearError();
    addStudent(name, matric);
    nameInput.value = '';
    matricInput.value = '';
    nameInput.focus();
  });

  [nameInput, matricInput].forEach(el => {
    el.addEventListener('input', clearError);
  });

  render();
})();
