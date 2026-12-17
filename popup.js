const $ = (id) => document.getElementById(id);

const toggle = $('toggleExtension');
const btnMulai = $('btnMulai');
const btnMulaiMingguan = $('btnMulaiMingguan');
const btnMulaiKeduanya = $('btnMulaiKeduanya');
const btnCekJurnal = $('btnCekJurnal');
const btnSettings = $('btnSettings');
const btnPopout = $('btnPopout');
const btnStop = $('btnStop');
const speedSelect = $('speedSelect');
const speedSegmented = $('speedSegmented');
const speedHint = $('speedHint');
const modeSegmented = $('modeSegmented');
const modeHint = $('modeHint');
const autoSignToggle = $('autoSignToggle');
const ttdFields = $('ttdFields');
const sigUsername = $('sigUsername');
const sigPassword = $('sigPassword');
const btnTogglePassword = $('btnTogglePassword');
const rememberCredentials = $('rememberCredentials');
const statusCard = $('statusCard');
const statusText = $('statusText');
const statusBadge = $('statusBadge');
const actions = $('actions');
const runningPanel = $('runningPanel');
const runningTitle = $('runningTitle');
const runningSub = $('runningSub');
const runningWeekBadge = $('runningWeekBadge');
const siteNote = $('siteNote');
const toast = $('toast');
const toastMsg = $('toastMsg');

const SPEED_HINTS = { instant: 'Tanpa jeda', fast: 'Seimbang', normal: 'Aman' };
const MODE_HINTS = { single: '1 MINGGU', all: 'SEMUA MINGGU' };

// Single source of truth untuk pengaturan popup
const settings = {
  extensionActive: true,
  speed: 'fast',
  mode: 'single', // 'single' | 'all'
  autoSign: false,
  rememberCredentials: false,
  signatureUsername: '',
  signaturePassword: ''
};

let storageReady = false;
let toastTimer = null;

function showToast(message, type = 'success') {
  const icons = { success: '✅', error: '⚠️', warning: '🔔' };
  toast.className = `toast ${type}`;
  toast.querySelector('.t-ico').textContent = icons[type] || icons.success;
  toastMsg.textContent = message;
  requestAnimationFrame(() => toast.classList.add('show'));

  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

function setSpeedUI(value) {
  const speed = SPEED_HINTS[value] ? value : 'fast';
  settings.speed = speed;
  speedSelect.value = speed;
  speedHint.textContent = SPEED_HINTS[speed];
  speedSegmented.querySelectorAll('button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.speed === speed);
  });
}

function setModeUI(mode) {
  const normalized = mode === 'all' ? 'all' : 'single';
  settings.mode = normalized;
  modeHint.textContent = MODE_HINTS[normalized];
  modeSegmented.querySelectorAll('button').forEach((btn) => {
    btn.classList.toggle('active', btn.dataset.mode === normalized);
  });
}

function setAutoSignUI(enabled) {
  settings.autoSign = Boolean(enabled);
  autoSignToggle.checked = settings.autoSign;
  ttdFields.classList.toggle('is-open', settings.autoSign);
}

function persistCredentialsIfRemembered() {
  settings.rememberCredentials = rememberCredentials.checked;
  settings.signatureUsername = sigUsername.value;
  settings.signaturePassword = sigPassword.value;

  if (settings.rememberCredentials) {
    chrome.storage.local.set({
      rememberSignatureCredentials: true,
      signatureUsername: settings.signatureUsername,
      signaturePassword: settings.signaturePassword
    });
  } else {
    chrome.storage.local.remove(['signatureUsername', 'signaturePassword']);
    chrome.storage.local.set({ rememberSignatureCredentials: false });
  }
}

function updateStatusUI(isActive) {
  settings.extensionActive = Boolean(isActive);
  statusCard.classList.toggle('is-off', !settings.extensionActive);
  statusBadge.classList.toggle('off', !settings.extensionActive);
  statusBadge.textContent = settings.extensionActive ? 'ON' : 'OFF';
  statusText.textContent = settings.extensionActive ? 'Aktif' : 'Nonaktif';
}

function updateButtonVisibility(isActive) {
  const running = !runningPanel.classList.contains('hide');

  btnMulai.classList.toggle('hide', running);
  btnMulaiMingguan.classList.toggle('hide', running);
  btnMulaiKeduanya.classList.toggle('hide', running);
  btnCekJurnal.classList.toggle('hide', running);

  btnMulai.disabled = !isActive;
  btnMulaiMingguan.disabled = !isActive;
  btnMulaiKeduanya.disabled = !isActive;
  btnCekJurnal.disabled = !isActive;
  btnSettings.disabled = !isActive;
  autoSignToggle.disabled = !isActive;

  if (isActive && !running) {
    actions.classList.remove('hide');
  }
}

function loadSettingsFromStorage() {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      [
        'extensionActive',
        'speedSetting',
        'executionMode',
        'weekScope',
        'autoSignEnabled',
        'rememberSignatureCredentials',
        'signatureUsername',
        'signaturePassword'
      ],
      (result) => {
        const isActive = result.extensionActive !== false;
        const storedMode = result.executionMode === 'all' || result.executionMode === 'single'
          ? result.executionMode
          : (result.weekScope === 'all' ? 'all' : 'single');
        const remember = result.rememberSignatureCredentials === true;
        const autoSign = result.autoSignEnabled === true;

        toggle.checked = isActive;
        rememberCredentials.checked = remember;
        settings.rememberCredentials = remember;

        if (remember) {
          sigUsername.value = result.signatureUsername || '';
          sigPassword.value = result.signaturePassword || '';
          settings.signatureUsername = sigUsername.value;
          settings.signaturePassword = sigPassword.value;
        }

        setSpeedUI(result.speedSetting || 'fast');
        setModeUI(storedMode);
        setAutoSignUI(autoSign);
        updateStatusUI(isActive);
        updateButtonVisibility(isActive);
        storageReady = true;
        resolve(settings);
      }
    );
  });
}

void loadSettingsFromStorage();
checkCurrentSite();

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

async function checkCurrentSite() {
  try {
    const tab = await getTargetTab();
    const onKejar = Boolean(tab && tab.url && tab.url.includes('app.kejar.id'));
    siteNote.classList.toggle('hide', onKejar);
  } catch (err) {
    siteNote.classList.remove('hide');
  }
}

toggle.addEventListener('change', () => {
  const isActive = toggle.checked;
  updateStatusUI(isActive);
  chrome.storage.local.set({ extensionActive: isActive }, () => {
    updateButtonVisibility(isActive);
    showToast(isActive ? 'Ekstensi diaktifkan' : 'Ekstensi dinonaktifkan', isActive ? 'success' : 'warning');
  });
});

speedSegmented.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-speed]');
  if (!btn) return;
  const value = btn.dataset.speed;
  if (settings.speed === value) return;

  setSpeedUI(value);
  chrome.storage.local.set({ speedSetting: value });
  showToast(`Kecepatan: ${SPEED_HINTS[value]}`, 'success');
});

modeSegmented.addEventListener('click', (event) => {
  const btn = event.target.closest('button[data-mode]');
  if (!btn) return;
  const mode = btn.dataset.mode === 'all' ? 'all' : 'single';
  if (settings.mode === mode) return;

  setModeUI(mode);
  chrome.storage.local.set({ executionMode: mode, weekScope: mode });
  showToast(`Mode: ${MODE_HINTS[mode]}`, 'success');
});

autoSignToggle.addEventListener('change', () => {
  const enabled = autoSignToggle.checked;
  setAutoSignUI(enabled);
  chrome.storage.local.set({ autoSignEnabled: enabled });

  if (enabled && settings.mode !== 'all') {
    setModeUI('all');
    chrome.storage.local.set({ executionMode: 'all', weekScope: 'all' });
    showToast('Auto TTD aktif • Mode disetel ke SEMUA MINGGU', 'success');
  } else {
    showToast(enabled ? 'Auto TTD diaktifkan' : 'Auto TTD dinonaktifkan', enabled ? 'success' : 'warning');
  }
});

btnTogglePassword.addEventListener('click', () => {
  const showing = sigPassword.type === 'text';
  const nextType = showing ? 'password' : 'text';

  sigPassword.classList.add('type-switching');
  sigPassword.type = nextType;
  btnTogglePassword.classList.toggle('is-visible', !showing);
  btnTogglePassword.setAttribute('aria-pressed', String(!showing));

  setTimeout(() => {
    sigPassword.classList.remove('type-switching');
  }, 220);
});

rememberCredentials.addEventListener('change', () => {
  persistCredentialsIfRemembered();
  showToast(
    rememberCredentials.checked
      ? 'Kredensial disimpan di storage lokal'
      : 'Kredensial tidak disimpan',
    rememberCredentials.checked ? 'success' : 'warning'
  );
});

sigUsername.addEventListener('input', () => {
  settings.signatureUsername = sigUsername.value;
  if (rememberCredentials.checked) persistCredentialsIfRemembered();
});

sigPassword.addEventListener('input', () => {
  settings.signaturePassword = sigPassword.value;
  if (rememberCredentials.checked) persistCredentialsIfRemembered();
});

btnSettings.addEventListener('click', () => {
  document.body.style.transition = 'opacity .18s ease, transform .18s ease';
  document.body.style.opacity = '0';
  document.body.style.transform = 'scale(.98)';
  const search = window.location.search;
  setTimeout(() => { window.location.href = `settings.html${search}`; }, 160);
});

btnPopout.addEventListener('click', async () => {
  const tab = await getTargetTab();
  const search = tab ? `?tabId=${tab.id}` : '';
  chrome.windows.create({
    url: chrome.runtime.getURL(`popup.html${search}`),
    type: 'popup',
    width: 360,
    height: 760,
    focused: true
  }, () => {
    if (chrome.runtime.lastError) showToast('Tidak dapat membuka jendela bebas.', 'error');
  });
});

function validateAutoSignInputs() {
  if (!settings.autoSign) return true;

  const username = sigUsername.value.trim();
  const password = sigPassword.value;
  if (!username || !password) {
    setAutoSignUI(true);
    showToast('Username dan password akun siswa belum diisi', 'warning');
    if (!username) sigUsername.focus();
    else sigPassword.focus();
    return false;
  }
  return true;
}

async function runAction(action, extra = {}) {
  const tab = await getTargetTab();

  if (!tab || !tab.url || !tab.url.includes('app.kejar.id')) {
    siteNote.classList.remove('hide');
    showToast('Buka halaman app.kejar.id dulu!', 'error');
    return;
  }

  setRunningState(extra.mode === 'all');

  chrome.tabs.sendMessage(
    tab.id,
    { action, speed: settings.speed, ...extra },
    () => {
      if (chrome.runtime.lastError) {
        showToast('Gagal terhubung. Refresh halaman (F5).', 'error');
        resetButtons();
      }
    }
  );
}

async function runJournalWorkflow(task) {
  if (!storageReady) {
    await loadSettingsFromStorage();
  }

  if (!validateAutoSignInputs()) return;

  // Baca mode & kredensial terbaru dari state/DOM
  const mode = settings.mode === 'all' ? 'all' : 'single';
  const autoSign = settings.autoSign === true;
  const username = sigUsername.value.trim();
  const password = sigPassword.value;

  await runAction('mulai_pengisian', {
    task,
    mode,
    speed: settings.speed,
    autoSign,
    credentials: autoSign ? { username, password } : null
  });
}

btnMulai.addEventListener('click', () => void runJournalWorkflow('daily'));
btnMulaiMingguan.addEventListener('click', () => void runJournalWorkflow('weekly'));
btnMulaiKeduanya.addEventListener('click', () => void runJournalWorkflow('both'));
btnCekJurnal.addEventListener('click', () => void runAction('cek_jurnal'));

btnStop.addEventListener('click', async () => {
  const tab = await getTargetTab();
  if (tab) {
    chrome.tabs.sendMessage(tab.id, { action: 'hentikan_proses' });
  }
  resetButtons();
  showToast('Proses dihentikan', 'warning');
});

chrome.runtime.onMessage.addListener((request) => {
  if (request.action === 'proses_selesai') {
    resetButtons();
  } else if (request.action === 'workflow_progress') {
    if (request.title) runningTitle.textContent = request.title;
    if (request.subtitle) runningSub.textContent = request.subtitle;
    if (request.weekLabel) {
      runningWeekBadge.textContent = request.weekLabel;
      runningWeekBadge.classList.remove('hide');
    } else {
      runningWeekBadge.classList.add('hide');
    }
  } else if (request.action === 'workflow_toast') {
    if (request.message) {
      showToast(request.message, request.toastType || 'success');
    }
  }
});

function setRunningState(isMultiWeek = false) {
  actions.classList.add('hide');
  runningPanel.classList.remove('hide');
  runningTitle.textContent = 'Sedang mengisi jurnal...';
  runningSub.textContent = 'Jangan tutup atau refresh halaman';
  runningWeekBadge.classList.toggle('hide', !isMultiWeek);
  if (isMultiWeek) runningWeekBadge.textContent = 'Minggu 1';
}

function resetButtons() {
  runningPanel.classList.add('hide');
  runningWeekBadge.classList.add('hide');
  actions.classList.remove('hide');
  updateButtonVisibility(settings.extensionActive);
}

// === FITUR: LOMPAT MINGGU ===
const jumpWeekInput = $('jumpWeekInput');
const btnJumpWeek = $('btnJumpWeek');
const jumpWeekStatus = $('jumpWeekStatus');
const jumpWeekCurrentHint = $('jumpWeekCurrentHint');

let isJumpingWeekUi = false;

function setJumpWeekStatus(message = '', type = 'info') {
  if (!jumpWeekStatus) return;
  jumpWeekStatus.textContent = message;
  jumpWeekStatus.classList.remove('is-error', 'is-success');
  if (type === 'error') jumpWeekStatus.classList.add('is-error');
  if (type === 'success') jumpWeekStatus.classList.add('is-success');
}

function setJumpWeekDisabled(disabled) {
  if (btnJumpWeek) btnJumpWeek.disabled = Boolean(disabled);
  if (jumpWeekInput) jumpWeekInput.disabled = Boolean(disabled);
}

function setJumpWeekRunningUI(running) {
  isJumpingWeekUi = Boolean(running);
  if (jumpWeekInput) jumpWeekInput.disabled = running || !settings.extensionActive;
  if (btnJumpWeek) {
    btnJumpWeek.disabled = !running && !settings.extensionActive;
    btnJumpWeek.textContent = running ? 'Stop' : 'Go';
    btnJumpWeek.classList.toggle('is-stopping', running);
  }
}

async function refreshCurrentWeekHint() {
  if (!jumpWeekCurrentHint) return null;
  const tab = await getTargetTab();
  if (!tab || !tab.url || !tab.url.includes('app.kejar.id')) {
    jumpWeekCurrentHint.textContent = 'Minggu: -';
    return null;
  }

  return new Promise((resolve) => {
    chrome.tabs.sendMessage(tab.id, { action: 'get_current_week' }, (res) => {
      if (chrome.runtime.lastError || !res || !res.ok || !res.currentWeek) {
        jumpWeekCurrentHint.textContent = 'Minggu: ?';
        resolve(null);
        return;
      }
      const label = res.totalWeeks
        ? `Minggu ${res.currentWeek}/${res.totalWeeks}`
        : `Minggu ${res.currentWeek}`;
      jumpWeekCurrentHint.textContent = label;
      if (jumpWeekInput && res.totalWeeks) {
        jumpWeekInput.max = String(res.totalWeeks);
      }
      resolve(res);
    });
  });
}

async function handleStopJumpWeek() {
  if (btnJumpWeek) btnJumpWeek.disabled = true;
  setJumpWeekStatus('Menghentikan proses loncat...');

  const tab = await getTargetTab();
  if (!tab || !tab.url || !tab.url.includes('app.kejar.id')) {
    setJumpWeekRunningUI(false);
    setJumpWeekStatus('Proses loncat dihentikan.', 'error');
    return;
  }

  chrome.tabs.sendMessage(tab.id, { action: 'stop_jump_week' }, () => {
    if (chrome.runtime.lastError) {
      chrome.storage.local.remove(['jhJumpWeekState']);
      setJumpWeekRunningUI(false);
      setJumpWeekStatus('Proses loncat dihentikan.', 'error');
    }
  });
}

async function handleJumpWeekClick() {
  if (isJumpingWeekUi) {
    await handleStopJumpWeek();
    return;
  }

  if (!settings.extensionActive) {
    setJumpWeekStatus('Ekstensi sedang nonaktif.', 'error');
    showToast('Aktifkan ekstensi terlebih dahulu', 'warning');
    return;
  }

  const rawValue = (jumpWeekInput?.value || '').trim();
  const targetWeek = Number(rawValue);
  if (!rawValue || !Number.isInteger(targetWeek) || targetWeek < 1) {
    setJumpWeekStatus('Masukkan nomor minggu yang valid (minimal 1).', 'error');
    jumpWeekInput?.focus();
    return;
  }

  const tab = await getTargetTab();
  if (!tab || !tab.url || !tab.url.includes('app.kejar.id')) {
    siteNote.classList.remove('hide');
    setJumpWeekStatus('Buka halaman app.kejar.id dulu.', 'error');
    showToast('Buka halaman app.kejar.id dulu!', 'error');
    return;
  }

  setJumpWeekRunningUI(true);
  setJumpWeekStatus(`Menuju minggu ${targetWeek}...`);

  chrome.tabs.sendMessage(
    tab.id,
    { action: 'jump_to_week', targetWeek },
    (response) => {
      if (chrome.runtime.lastError) {
        setJumpWeekRunningUI(false);
        setJumpWeekStatus('Gagal terhubung ke halaman. Refresh (F5) lalu coba lagi.', 'error');
        showToast('Gagal terhubung. Refresh halaman (F5).', 'error');
        return;
      }
      if (response && response.status === 'rejected') {
        setJumpWeekRunningUI(false);
        setJumpWeekStatus(response.message || 'Permintaan ditolak.', 'error');
      }
    }
  );
}

if (btnJumpWeek) {
  btnJumpWeek.addEventListener('click', () => void handleJumpWeekClick());
}

if (jumpWeekInput) {
  jumpWeekInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      void handleJumpWeekClick();
    }
  });
}

if (toggle) {
  toggle.addEventListener('change', () => {
    if (!isJumpingWeekUi) {
      setJumpWeekDisabled(!toggle.checked);
    }
  });
}

chrome.runtime.onMessage.addListener((request) => {
  if (!request || !request.action) return;

  if (request.action === 'jump_week_progress') {
    if (!isJumpingWeekUi) setJumpWeekRunningUI(true);
    setJumpWeekStatus(request.message || 'Memproses perpindahan minggu...');
    if (request.currentWeek && jumpWeekCurrentHint) {
      jumpWeekCurrentHint.textContent = request.totalWeeks
        ? `Minggu ${request.currentWeek}/${request.totalWeeks}`
        : `Minggu ${request.currentWeek}`;
    }
  } else if (request.action === 'jump_week_done') {
    setJumpWeekRunningUI(false);
    setJumpWeekStatus(request.message || 'Selesai.', request.ok ? 'success' : 'error');
    if (request.currentWeek && jumpWeekCurrentHint) {
      jumpWeekCurrentHint.textContent = request.totalWeeks
        ? `Minggu ${request.currentWeek}/${request.totalWeeks}`
        : `Minggu ${request.currentWeek}`;
    }
    if (request.message) {
      showToast(request.message, request.ok ? 'success' : 'error');
    }
  }
});

chrome.storage.local.get(['extensionActive', 'jhJumpWeekState'], (res) => {
  const active = res.extensionActive !== false;
  const pendingJump = res.jhJumpWeekState;
  const isJumpActive = Boolean(
    pendingJump
    && pendingJump.active
    && pendingJump.updatedAt
    && (Date.now() - pendingJump.updatedAt <= 2 * 60 * 1000)
  );
  if (isJumpActive) {
    setJumpWeekRunningUI(true);
    setJumpWeekStatus(`Menuju minggu ${pendingJump.targetWeek}...`);
  } else {
    setJumpWeekRunningUI(false);
    setJumpWeekDisabled(!active);
  }
});
void refreshCurrentWeekHint();
