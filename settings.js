const $ = (id) => document.getElementById(id);

const ALL_DAYS = [0, 1, 2, 3, 4, 5, 6];
const DAY_LABELS = { 0: 'Min', 1: 'Sen', 2: 'Sel', 3: 'Rab', 4: 'Kam', 5: 'Jum', 6: 'Sab' };
const STATUS_LABELS = {
  auto: 'Otomatis',
  doing: 'Mengerjakan',
  other_choice: 'Salah Satu Hari',
  undone: 'Tidak Mengerjakan',
  no_activity: 'Tidak Ada Kegiatan'
};
const WITNESS_LABELS = {
  PARENT: 'Orang Tua',
  FRIEND: 'Teman',
  TEACHER: 'Guru',
  OTHER: 'Lainnya'
};

const tahajudSelect = $('tahajudRakaat');
const dhuhaSelect = $('dhuhaRakaat');
const shalatHarianSelect = $('shalatHarianStatus');
const religionModeSelect = $('religionMode');
const dailyIslamSection = $('dailyIslamSection');
const dailyChristianSection = $('dailyChristianSection');
const christianDailyForm = $('christianDailyForm');
const tahajudDaysHint = $('tahajudDaysHint');
const btnSave = $('btnSaveSettings');
const btnBack = $('btnBack');
const btnBackBottom = $('btnBackBottom');
const toast = $('toast');
const toastMsg = $('toastMsg');
const tabsBar = $('settingsTabs');
const tabs = Array.from(document.querySelectorAll('.tab'));
const panels = Array.from(document.querySelectorAll('.tab-panel'));
const dayRows = Array.from(document.querySelectorAll('#panel-daily .day-row'));

const weeklyNote = $('weeklyNote');
const weeklyHabitList = $('weeklyHabitList');
const weeklyEmpty = $('weeklyEmpty');
const btnReloadHabits = $('btnReloadHabits');
const manualJournalName = $('manualJournalName');
const manualJournalFrequency = $('manualJournalFrequency');
const manualJournalAnswer = $('manualJournalAnswer');
const manualJournalFields = $('manualJournalFields');
const manualJournalList = $('manualJournalList');
const manualJournalEmpty = $('manualJournalEmpty');
const btnAddManualJournal = $('btnAddManualJournal');

const rows = {
  tahajudDays: document.querySelector('[data-days="tahajudDays"]'),
  dhuhaDays: document.querySelector('[data-days="dhuhaDays"]'),
  shalatHarianDays: document.querySelector('[data-days="shalatHarianDays"]'),
  mengajiDays: document.querySelector('[data-days="mengajiDays"]'),
  dailyDays: document.querySelector('[data-days="dailyDays"]')
};

let toastTimer = null;
let weeklyHabits = [];
let weeklyRulesState = {};
let savedWeeklyRulesCache = {};
let manualJournals = [];
let settingsLoaded = false;
let autosaveTimer = null;

function showToast(message, type = 'success') {
  const icons = { success: '✅', error: '⚠️', warning: '🔔' };
  toast.className = `toast ${type}`;
  toast.querySelector('.t-ico').textContent = icons[type] || icons.success;
  toastMsg.textContent = message;
  requestAnimationFrame(() => toast.classList.add('show'));

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeName(name) {
  return (name || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function isPuasaHabit(name) {
  const lower = (name || '').toLowerCase();
  return lower.includes('puasa') || lower.includes('sunnah');
}

function getStatusLabel(rule) {
  if (getCurrentReligionMode() === 'kristen') {
    if (rule.status === 'doing') return 'Melaksanakan';
    if (rule.status === 'undone') return 'Tidak melaksanakan';
    if (rule.status === 'no_activity') return 'Tidak ada kegiatan';
    return 'Belum dipilih';
  }
  if (rule.status === 'doing') {
    return isPuasaHabit(rule.name) ? '2 Hari (Senin Kamis)' : 'Mengerjakan';
  }
  return STATUS_LABELS[rule.status] || 'Otomatis';
}

function initOptionGroup(group, onChange) {
  const select = $(group.dataset.select);
  const options = Array.from(group.querySelectorAll('.option'));

  const sync = (value, animate) => {
    select.value = value;
    options.forEach((option) => {
      const selected = option.dataset.value === value;
      option.classList.toggle('is-selected', selected);
      if (selected && animate) {
        option.classList.remove('pop');
        void option.offsetWidth;
        option.classList.add('pop');
      }
    });
  };

  options.forEach((option) => {
    option.addEventListener('click', () => {
      if (select.value === option.dataset.value) return;
      sync(option.dataset.value, true);
      if (onChange) onChange(option.dataset.value);
    });
  });

  return { select, sync };
}

function setDayRow(row, values) {
  if (!row) return;
  const mode = row.dataset.mode;
  const nums = values.map(Number);
  row.querySelectorAll('.day-toggle').forEach((btn) => {
    const day = Number(btn.dataset.day);
    const active = mode === 'single' ? day === nums[0] : nums.includes(day);
    btn.classList.toggle('is-active', active);
  });
}

function getDayRow(row) {
  if (!row) return [];
  const active = Array.from(row.querySelectorAll('.day-toggle.is-active'))
    .map((btn) => Number(btn.dataset.day));
  return row.dataset.mode === 'single' ? active.slice(0, 1) : active;
}

function syncAllDaysButton(row) {
  if (!row) return;
  const btn = document.querySelector(`[data-all-days="${row.dataset.days}"]`);
  if (!btn) return;

  const total = row.querySelectorAll('.day-toggle').length;
  const active = row.querySelectorAll('.day-toggle.is-active').length;
  const allActive = total > 0 && active === total;

  btn.textContent = allActive ? 'Kosongkan' : 'Pilih Semua';
  btn.classList.toggle('is-all', allActive);
}

function updateTahajudDaysState(value) {
  const disabled = (value || '').toLowerCase().includes('tidak');
  if (rows.tahajudDays) {
    rows.tahajudDays.classList.toggle('is-disabled', disabled);
    rows.tahajudDays.querySelectorAll('.day-toggle').forEach((btn) => {
      btn.disabled = disabled;
    });
  }
  tahajudDaysHint.classList.toggle('hide', !disabled);
}

function switchTab(name) {
  tabsBar.dataset.active = name;

  tabs.forEach((tab) => {
    const active = tab.dataset.tab === name;
    tab.classList.toggle('is-active', active);
    tab.setAttribute('aria-selected', String(active));
  });

  panels.forEach((panel) => {
    const active = panel.id === `panel-${name}`;
    panel.classList.toggle('hide', !active);
    if (active) {
      panel.style.animation = 'none';
      void panel.offsetWidth;
      panel.style.animation = '';
    }
  });
}

function renderManualJournals() {
  manualJournalList.innerHTML = '';
  manualJournalEmpty.classList.toggle('hide', manualJournals.length > 0);

  manualJournals.forEach((journal) => {
    const item = document.createElement('div');
    item.className = 'manual-journal';
    const details = document.createElement('div');
    const title = document.createElement('strong');
    const summary = document.createElement('span');
    const remove = document.createElement('button');
    title.textContent = journal.name;
    summary.textContent = `${journal.frequency === 'weekly' ? 'Mingguan' : 'Harian'} · ${journal.answer || 'Tanpa jawaban utama'}`;
    remove.type = 'button';
    remove.className = 'manual-remove';
    remove.dataset.removeJournal = journal.id;
    remove.textContent = 'Hapus';
    details.append(title, summary);
    item.append(details, remove);
    manualJournalList.appendChild(item);
  });
}

const CHRISTIAN_WEEKLY_DEFAULTS = [
  { id: 'ibadahGereja', name: 'Ibadah di Gereja', defaultDay: 0 },
  { id: 'catatanKhotbah', name: 'Catatan Khotbah', defaultDay: 0 },
  { id: 'aktivitasFisik', name: 'Aktivitas Fisik', defaultDay: 6 },
  { id: 'kukuTelingaBercukur', name: 'Kuku/Telinga/Bercukur', defaultDay: 6 },
  { id: 'mencuciBaju', name: 'Mencuci Baju', defaultDay: 6 },
  { id: 'membantuMemasak', name: 'Membantu Memasak', defaultDay: 6 },
  { id: 'membersihkanRumah', name: 'Membersihkan Rumah', defaultDay: 6 }
];

let christianSettingsState = {
  daily: {},
  weekly: {}
};

function getCurrentReligionMode() {
  return religionModeSelect && religionModeSelect.value === 'kristen' ? 'kristen' : 'islam';
}

function applyReligionModeUI(mode) {
  const isChristian = mode === 'kristen';
  if (dailyIslamSection) dailyIslamSection.classList.toggle('hide', isChristian);
  if (dailyChristianSection) dailyChristianSection.classList.toggle('hide', !isChristian);
}

function syncChristianDailyFromState() {
  if (!christianDailyForm) return;
  christianDailyForm.querySelectorAll('select[data-christian-daily]').forEach((select) => {
    const key = select.dataset.christianDaily;
    select.value = (christianSettingsState.daily && christianSettingsState.daily[key]) || '';
  });
}

function readChristianDailyToState() {
  const daily = {};
  if (christianDailyForm) {
    christianDailyForm.querySelectorAll('select[data-christian-daily]').forEach((select) => {
      daily[select.dataset.christianDaily] = select.value || '';
    });
  }
  christianSettingsState = {
    daily,
    weekly: christianSettingsState.weekly || {}
  };
  return christianSettingsState;
}

if (christianDailyForm) {
  christianDailyForm.addEventListener('change', () => {
    readChristianDailyToState();
    scheduleAutosave();
  });
}

function getSettingsToSave() {
  const mode = getCurrentReligionMode();
  readChristianDailyToState();
  if (mode === 'kristen' && weeklyHabits.length > 0) {
    christianSettingsState.weekly = { ...weeklyRulesState };
  } else if (mode === 'islam' && (weeklyHabits.length > 0 || Object.keys(savedWeeklyRulesCache).length > 0)) {
    savedWeeklyRulesCache = { ...weeklyRulesState };
  }

  const settings = {
    religionMode: mode,
    christianSettings: christianSettingsState,
    ruleTahajud: tahajudSelect.value,
    ruleDhuha: dhuhaSelect.value,
    ruleTahajudDays: getDayRow(rows.tahajudDays),
    ruleDhuhaDays: getDayRow(rows.dhuhaDays),
    ruleShalatHarian: shalatHarianSelect.value,
    ruleShalatHarianDays: getDayRow(rows.shalatHarianDays),
    ruleMengajiDays: getDayRow(rows.mengajiDays),
    ruleDailyDays: getDayRow(rows.dailyDays),
    manualJournals
  };

  if (Object.keys(savedWeeklyRulesCache).length > 0) {
    settings.weeklyHabitRules = savedWeeklyRulesCache;
  }
  return settings;
}

function saveSettingsSilently() {
  if (!settingsLoaded) return;
  chrome.storage.local.set(getSettingsToSave());
}

function scheduleAutosave() {
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(saveSettingsSilently, 250);
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
});

const religionModeGroup = document.querySelector('[data-select="religionMode"]')
  ? initOptionGroup(document.querySelector('[data-select="religionMode"]'), (val) => {
      // Simpan cache mode sebelumnya sebelum mengganti tampilan
      if (val === 'kristen') {
        if (weeklyHabits.length > 0) savedWeeklyRulesCache = { ...weeklyRulesState };
      } else {
        if (weeklyHabits.length > 0) christianSettingsState.weekly = { ...weeklyRulesState };
      }
      applyReligionModeUI(val);
      void loadWeeklyHabits();
      scheduleAutosave();
    })
  : null;
const tahajudGroup = initOptionGroup(
  document.querySelector('[data-select="tahajudRakaat"]'),
  updateTahajudDaysState
);
const dhuhaGroup = initOptionGroup(document.querySelector('[data-select="dhuhaRakaat"]'));
const shalatHarianGroup = initOptionGroup(document.querySelector('[data-select="shalatHarianStatus"]'));

dayRows.forEach((row) => {
  row.addEventListener('click', (event) => {
    const btn = event.target.closest('.day-toggle');
    if (!btn || !row.contains(btn) || btn.disabled) return;

    if (row.dataset.mode === 'single') {
      row.querySelectorAll('.day-toggle').forEach((item) => {
        item.classList.toggle('is-active', item === btn);
      });
    } else {
      btn.classList.toggle('is-active');
    }

    btn.classList.remove('pop');
    void btn.offsetWidth;
    btn.classList.add('pop');

    syncAllDaysButton(row);
  });
});

document.querySelectorAll('[data-all-days]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const row = rows[btn.dataset.allDays];
    if (!row) return;

    const total = row.querySelectorAll('.day-toggle').length;
    const active = row.querySelectorAll('.day-toggle.is-active').length;
    const selectAll = active < total;

    row.querySelectorAll('.day-toggle').forEach((toggle) => {
      toggle.classList.toggle('is-active', selectAll);
    });

    syncAllDaysButton(row);
  });
});

function sendMessageToTab(tabId, message) {
  return new Promise((resolve, reject) => {
    chrome.tabs.sendMessage(tabId, message, (response) => {
      if (chrome.runtime.lastError) reject(chrome.runtime.lastError);
      else resolve(response);
    });
  });
}

async function getTargetTab() {
  const tabId = Number(new URLSearchParams(window.location.search).get('tabId'));
  if (Number.isInteger(tabId) && tabId > 0) {
    try {
      return await chrome.tabs.get(tabId);
    } catch (error) {
      return null;
    }
  }
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab || null;
}

function refreshHabitCard(card, rule) {
  const lowerName = rule.name.toLowerCase();
  const isFriday = lowerName.includes('jumat');
  const isPuasa = isPuasaHabit(rule.name);
  const isInactive = rule.status === 'undone' || rule.status === 'no_activity';

  if (!isPuasa && rule.status === 'other_choice') {
    rule.status = 'doing';
  }

  const isDoing = rule.status === 'doing'
    || rule.status === 'other_choice'
    || (rule.status === 'auto' && !isPuasa);
  const locked = isFriday && isDoing;

  if (locked) rule.day = 5;

  card.querySelectorAll('.habit-status .option').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.value === rule.status);
  });

  const witnessGrid = card.querySelector('.habit-witness');
  witnessGrid.classList.toggle('is-disabled', isInactive);
  witnessGrid.querySelectorAll('.option').forEach((btn) => {
    btn.classList.toggle('is-selected', btn.dataset.value === rule.witness);
    btn.disabled = isInactive;
  });

  const dayRow = card.querySelector('.habit-days');
  const dayDisabled = isInactive || locked;
  dayRow.classList.toggle('is-locked', locked);
  dayRow.classList.toggle('is-disabled', isInactive);
  dayRow.querySelectorAll('.day-toggle').forEach((btn) => {
    const day = Number(btn.dataset.day);
    btn.classList.toggle('is-active', day === Number(rule.day));
    btn.disabled = dayDisabled;
  });

  const dayHint = card.querySelector('.habit-day-hint');
  if (locked) {
    dayHint.textContent = 'Sholat Jumat dikunci ke hari Jumat saat melaksanakan.';
    dayHint.classList.remove('hide');
  } else if (isInactive) {
    dayHint.textContent = 'Hari tidak diperlukan untuk status ini.';
    dayHint.classList.remove('hide');
  } else {
    dayHint.classList.add('hide');
  }

  const nameWrap = card.querySelector('.habit-name-field');
  const nameInput = card.querySelector('.habit-witness-name');
  const isParent = rule.witness === 'PARENT';

  nameWrap.classList.toggle('hide', isParent || isInactive);
  nameInput.disabled = isParent || isInactive;
  if (isParent) {
    rule.witnessName = '';
    nameInput.value = '';
  } else if (!isInactive) {
    nameInput.value = rule.witnessName || '';
  }

  const witnessHint = card.querySelector('.habit-witness-hint');
  witnessHint.textContent = isInactive
    ? 'Saksi tidak diperlukan untuk status ini.'
    : 'Jika memilih Orang Tua, nama saksi otomatis dikosongkan.';

  const summary = card.querySelector('.habit-summary');
  const statusLabel = getStatusLabel(rule);
  const dayLabel = isInactive ? '—' : (DAY_LABELS[Number(rule.day)] || 'Sab');
  const witnessLabel = isInactive ? '—' : (WITNESS_LABELS[rule.witness] || 'Orang Tua');
  summary.textContent = `${statusLabel} • ${dayLabel} • ${witnessLabel}`;
}

function toggleHabitCard(card) {
  const willOpen = !card.classList.contains('is-open');
  document.querySelectorAll('.habit-card.is-open').forEach((item) => {
    item.classList.remove('is-open');
  });
  if (willOpen) card.classList.add('is-open');
}

function renderWeeklyHabits(habits, savedRules, defaults) {
  const isChristian = getCurrentReligionMode() === 'kristen';
  weeklyHabits = habits;
  weeklyRulesState = { ...savedRules };
  weeklyHabitList.innerHTML = '';

  habits.forEach((habit) => {
    const saved = savedRules[habit.id]
      || Object.values(savedRules).find((rule) => normalizeName(rule.name) === normalizeName(habit.name));

    const isFriday = !isChristian && habit.name.toLowerCase().includes('jumat');
    const isPuasa = !isChristian && isPuasaHabit(habit.name);
    const defaultStatus = isChristian ? '' : (defaults.status || 'auto');
    const rule = {
      name: habit.name,
      status: saved && saved.status ? saved.status : defaultStatus,
      day: saved && saved.day !== undefined
        ? Number(saved.day)
        : (habit.defaultDay !== undefined ? Number(habit.defaultDay) : (isFriday ? 5 : (defaults.day !== undefined ? Number(defaults.day) : 6))),
      witness: saved && saved.witness ? saved.witness : (defaults.witness || 'PARENT'),
      witnessName: saved && saved.witnessName ? saved.witnessName : (defaults.witnessName || '')
    };

    if (isChristian) {
      if (!['doing', 'undone', 'no_activity', ''].includes(rule.status)) rule.status = '';
    } else {
      if (!STATUS_LABELS[rule.status]) rule.status = 'auto';
      if (!isPuasa && rule.status === 'other_choice') rule.status = 'doing';
    }
    if (!WITNESS_LABELS[rule.witness]) rule.witness = 'PARENT';

    weeklyRulesState[habit.id] = rule;

    const statusButtons = isChristian
      ? [
          { value: 'doing', label: '✅ Melaksanakan' },
          { value: 'undone', label: '🚫 Tidak melaksanakan' },
          { value: 'no_activity', label: '💤 Tidak ada kegiatan' }
        ]
      : [
          { value: 'auto', label: '🤖 Otomatis' },
          { value: 'doing', label: isPuasa ? '🌙 Melaksanakan 2 Hari (Senin Kamis)' : '✅ Mengerjakan' },
          ...(isPuasa ? [{ value: 'other_choice', label: '1️⃣ Salah Satu Hari' }] : []),
          { value: 'undone', label: '🚫 Tidak Mengerjakan' },
          { value: 'no_activity', label: '💤 Tidak Ada Kegiatan' }
        ];

    const card = document.createElement('div');
    card.className = 'habit-card';
    card.dataset.habitId = habit.id;
    card.dataset.habitName = habit.name;
    card.innerHTML = `
      <button type="button" class="habit-header">
        <span class="habit-name">${escapeHtml(habit.name)}</span>
        <span class="habit-summary"></span>
        <span class="habit-chevron">▾</span>
      </button>
      <div class="habit-body">
        <div class="field-label">Status</div>
        <div class="option-grid cols-2 habit-status${isPuasa ? ' habit-status-puasa' : ''}">
          ${statusButtons.map((item) => `<button type="button" class="option" data-value="${item.value}">${item.label}</button>`).join('')}
        </div>
        <div class="field-label">Hari pelaksanaan</div>
        <div class="day-row habit-days" data-mode="single">
          ${[1, 2, 3, 4, 5, 6, 0].map((day) => `<button type="button" class="day-toggle" data-day="${day}">${DAY_LABELS[day]}</button>`).join('')}
        </div>
        <p class="card-hint habit-day-hint hide">Sholat Jumat dikunci ke hari Jumat saat melaksanakan.</p>
        <div class="field-label">Saksi</div>
        <div class="option-grid cols-2 habit-witness">
          <button type="button" class="option" data-value="PARENT">👨‍👩‍👧 Orang Tua</button>
          <button type="button" class="option" data-value="FRIEND">🧑‍🤝‍🧑 Teman</button>
          <button type="button" class="option" data-value="TEACHER">🧑‍🏫 Guru</button>
          <button type="button" class="option" data-value="OTHER">🙋 Lainnya</button>
        </div>
        <div class="name-field habit-name-field hide">
          <label>Nama Saksi</label>
          <input type="text" class="habit-witness-name" placeholder="Tulis nama saksi..." maxlength="60">
        </div>
        <p class="card-hint habit-witness-hint">Jika memilih Orang Tua, nama saksi otomatis dikosongkan.</p>
      </div>
    `;

    weeklyHabitList.appendChild(card);
    refreshHabitCard(card, rule);
  });
}

weeklyHabitList.addEventListener('click', (event) => {
  const card = event.target.closest('.habit-card');
  if (!card) return;

  const rule = weeklyRulesState[card.dataset.habitId];
  if (!rule) return;

  if (event.target.closest('.habit-header')) {
    toggleHabitCard(card);
    return;
  }

  const statusBtn = event.target.closest('.habit-status .option');
  if (statusBtn) {
    rule.status = statusBtn.dataset.value;
    refreshHabitCard(card, rule);
    return;
  }

  const dayBtn = event.target.closest('.habit-days .day-toggle');
  if (dayBtn) {
    if (dayBtn.disabled) return;
    rule.day = Number(dayBtn.dataset.day);
    refreshHabitCard(card, rule);
    return;
  }

  const witnessBtn = event.target.closest('.habit-witness .option');
  if (witnessBtn) {
    if (witnessBtn.disabled) return;
    rule.witness = witnessBtn.dataset.value;
    if (rule.witness === 'PARENT') rule.witnessName = '';
    refreshHabitCard(card, rule);
  }
});

weeklyHabitList.addEventListener('input', (event) => {
  const input = event.target.closest('.habit-witness-name');
  if (!input) return;

  const card = input.closest('.habit-card');
  const rule = weeklyRulesState[card.dataset.habitId];
  if (rule) rule.witnessName = input.value;
});

btnAddManualJournal.addEventListener('click', () => {
  const name = manualJournalName.value.trim();
  if (!name) {
    showToast('Isi nama jurnal terlebih dahulu.', 'error');
    manualJournalName.focus();
    return;
  }
  if (manualJournals.some((journal) => normalizeName(journal.name) === normalizeName(name))) {
    showToast('Nama jurnal tersebut sudah tersimpan.', 'warning');
    return;
  }

  manualJournals.push({
    id: `manual-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name,
    frequency: manualJournalFrequency.value === 'weekly' ? 'weekly' : 'daily',
    answer: manualJournalAnswer.value.trim(),
    fields: manualJournalFields.value.trim()
  });
  manualJournalName.value = '';
  manualJournalAnswer.value = '';
  manualJournalFields.value = '';
  renderManualJournals();
  scheduleAutosave();
  showToast('Jurnal manual ditambahkan.', 'success');
});

manualJournalList.addEventListener('click', (event) => {
  const button = event.target.closest('[data-remove-journal]');
  if (!button) return;
  manualJournals = manualJournals.filter((journal) => journal.id !== button.dataset.removeJournal);
  renderManualJournals();
  scheduleAutosave();
});

document.addEventListener('click', (event) => {
  if (!settingsLoaded) return;
  if (event.target.closest('.day-toggle, [data-all-days], .option, .habit-status, .habit-days, .habit-witness')) {
    scheduleAutosave();
  }
});

document.addEventListener('input', (event) => {
  if (settingsLoaded && event.target.matches('.habit-witness-name')) scheduleAutosave();
});

async function loadWeeklyHabits() {
  weeklyNote.textContent = 'Memuat daftar habit mingguan...';
  weeklyEmpty.classList.add('hide');
  weeklyHabitList.innerHTML = '';
  btnReloadHabits.disabled = true;

  const result = await new Promise((resolve) => {
    chrome.storage.local.get(
      ['weeklyHabitRules', 'weeklyStatus', 'weeklyDay', 'weeklyWitness', 'weeklyWitnessName'],
      resolve
    );
  });

  savedWeeklyRulesCache = result.weeklyHabitRules || {};
  const defaults = {
    status: result.weeklyStatus || 'auto',
    day: result.weeklyDay !== undefined ? Number(result.weeklyDay) : 6,
    witness: result.weeklyWitness || 'PARENT',
    witnessName: result.weeklyWitnessName || ''
  };

  let habits = [];
  let fromPage = false;
  try {
    const tab = await getTargetTab();
    if (tab && tab.id) {
      const response = await sendMessageToTab(tab.id, { action: 'get_weekly_habits' });
      if (response && Array.isArray(response.habits) && response.habits.length > 0) {
        habits = response.habits;
        fromPage = true;
      }
    }
  } catch (error) {
    habits = [];
  }

  const isChristian = getCurrentReligionMode() === 'kristen';
  const activeSavedRules = isChristian
    ? (christianSettingsState.weekly || {})
    : savedWeeklyRulesCache;

  if (habits.length === 0) {
    if (isChristian) {
      habits = CHRISTIAN_WEEKLY_DEFAULTS.map((item) => ({ ...item }));
    } else {
      habits = Object.entries(activeSavedRules).map(([id, rule]) => ({
        id,
        name: rule.name || 'Habit Mingguan'
      }));
    }
  }

  if (habits.length === 0) {
    weeklyNote.textContent = 'Daftar habit belum tersedia.';
    weeklyEmpty.classList.remove('hide');
    btnReloadHabits.disabled = false;
    return;
  }

  weeklyEmpty.classList.add('hide');

  weeklyNote.textContent = fromPage
    ? `${habits.length} habit ditemukan. Klik salah satu untuk mengatur.`
    : `${habits.length} habit (${isChristian ? 'Kristen' : 'Islam'}) siap diatur.`;

  renderWeeklyHabits(habits, activeSavedRules, defaults);
  btnReloadHabits.disabled = false;
}

btnReloadHabits.addEventListener('click', loadWeeklyHabits);

chrome.storage.local.get(
  [
    'religionMode', 'christianSettings',
    'ruleTahajud', 'ruleDhuha', 'ruleDays',
    'ruleTahajudDays', 'ruleDhuhaDays', 'ruleMengajiDays',
    'ruleShalatHarian', 'ruleShalatHarianDays', 'ruleDailyDays', 'manualJournals'
  ],
  (result) => {
    const legacyDays = result.ruleDays !== undefined ? result.ruleDays : ALL_DAYS;
    const tahajudValue = result.ruleTahajud || 'Tidak';
    const religionMode = result.religionMode === 'kristen' ? 'kristen' : 'islam';

    if (religionModeGroup) {
      religionModeGroup.sync(religionMode, false);
    }
    applyReligionModeUI(religionMode);
    christianSettingsState = result.christianSettings && typeof result.christianSettings === 'object'
      ? {
          daily: result.christianSettings.daily || {},
          weekly: result.christianSettings.weekly || {}
        }
      : { daily: {}, weekly: {} };
    syncChristianDailyFromState();

    tahajudGroup.sync(tahajudValue, false);
    dhuhaGroup.sync(result.ruleDhuha || '4 Rakaat', false);
    shalatHarianGroup.sync(result.ruleShalatHarian || 'auto', false);
    updateTahajudDaysState(tahajudValue);

    setDayRow(rows.tahajudDays, result.ruleTahajudDays !== undefined ? result.ruleTahajudDays : legacyDays);
    setDayRow(rows.dhuhaDays, result.ruleDhuhaDays !== undefined ? result.ruleDhuhaDays : legacyDays);
    setDayRow(rows.shalatHarianDays, result.ruleShalatHarianDays !== undefined ? result.ruleShalatHarianDays : ALL_DAYS);
    setDayRow(rows.mengajiDays, result.ruleMengajiDays !== undefined ? result.ruleMengajiDays : legacyDays);
    setDayRow(rows.dailyDays, result.ruleDailyDays !== undefined ? result.ruleDailyDays : ALL_DAYS);
    manualJournals = Array.isArray(result.manualJournals) ? result.manualJournals : [];
    renderManualJournals();

    Object.values(rows).forEach(syncAllDaysButton);
    settingsLoaded = true;
  }
);

loadWeeklyHabits();

btnSave.addEventListener('click', () => {
  for (const habit of weeklyHabits) {
    const rule = weeklyRulesState[habit.id];
    if (!rule) continue;

    const isInactive = rule.status === 'undone' || rule.status === 'no_activity';
    if (!isInactive && rule.witness !== 'PARENT' && !(rule.witnessName || '').trim()) {
      switchTab('weekly');

      const card = Array.from(weeklyHabitList.querySelectorAll('.habit-card'))
        .find((item) => item.dataset.habitId === habit.id);

      if (card) {
        document.querySelectorAll('.habit-card.is-open').forEach((item) => {
          item.classList.remove('is-open');
        });
        card.classList.add('is-open');
        card.scrollIntoView({ behavior: 'smooth', block: 'center' });
        const input = card.querySelector('.habit-witness-name');
        if (input) setTimeout(() => input.focus(), 200);
      }

      showToast(`Isi nama saksi untuk "${habit.name}" dulu ya!`, 'error');
      return;
    }
  }

  const settings = getSettingsToSave();

  chrome.storage.local.set(settings, () => {
    btnSave.classList.add('saved');
    btnSave.innerHTML = '<span>🎉</span> Tersimpan!';
    showToast('Pengaturan berhasil disimpan', 'success');
    burstConfetti();

    setTimeout(() => {
      document.body.style.transition = 'opacity .2s ease, transform .2s ease';
      document.body.style.opacity = '0';
      document.body.style.transform = 'scale(.98)';
      setTimeout(() => { window.location.href = 'popup.html'; }, 180);
    }, 850);
  });
});

function goBack() {
  document.body.style.transition = 'opacity .18s ease, transform .18s ease';
  document.body.style.opacity = '0';
  document.body.style.transform = 'scale(.98)';
  const search = window.location.search;
  setTimeout(() => { window.location.href = `popup.html${search}`; }, 160);
}

btnBack.addEventListener('click', goBack);
btnBackBottom.addEventListener('click', goBack);

function burstConfetti() {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const colors = ['#5ce1e6', '#ffd93d', '#ff6b9d', '#b39ddb', '#4ade80'];
  const count = 28;

  for (let i = 0; i < count; i++) {
    const piece = document.createElement('span');
    piece.className = 'confetti';
    piece.style.left = `${Math.random() * 100}%`;
    piece.style.background = colors[i % colors.length];
    piece.style.animationDuration = `${0.9 + Math.random() * 0.8}s`;
    piece.style.animationDelay = `${Math.random() * 0.25}s`;
    piece.style.width = `${5 + Math.random() * 6}px`;
    piece.style.height = `${5 + Math.random() * 6}px`;
    document.body.appendChild(piece);
    setTimeout(() => piece.remove(), 2200);
  }
}
