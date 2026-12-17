// Fungsi untuk menampilkan pop-up Neo Brutalism yang estetik
function ensureNeoStyles() {
  if (document.getElementById('neo-brutalist-styles')) return;

  const style = document.createElement('style');
  style.id = 'neo-brutalist-styles';
  style.textContent = `
    @keyframes neoFade {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes neoPop {
      0% { opacity: 0; transform: scale(.85) rotate(-3deg); }
      60% { transform: scale(1.04) rotate(1.5deg); }
      100% { opacity: 1; transform: scale(1) rotate(0deg); }
    }
    @keyframes neoOut {
      to { opacity: 0; transform: scale(.9) translateY(8px); }
    }
    #neo-ok-btn:hover {
      transform: translate(-1px, -2px);
      box-shadow: 5px 5px 0 #111;
    }
    #neo-ok-btn:active {
      transform: translate(2px, 2px);
      box-shadow: none;
    }
  `;
  document.head.appendChild(style);
}

function showNeoAlert(message, type = "success") {
  ensureNeoStyles();

  // Hapus alert lama jika masih ada
  const existingModal = document.getElementById('neo-brutalist-modal');
  if (existingModal) existingModal.remove();

  // Tentukan warna tema berdasarkan jenis pesan
  let bgColor = "#00f0ff"; // Cyan untuk sukses
  let titleText = "BERHASIL! 🎉";
  let iconText = "🎉";
  if (type === "error") {
    bgColor = "#ff5757"; // Merah untuk error/stop
    titleText = "INFO 🛑";
    iconText = "🛑";
  } else if (type === "warning") {
    bgColor = "#ffde59"; // Kuning untuk peringatan
    titleText = "PERHATIAN ⚠️";
    iconText = "⚠️";
  }

  // Buat kontainer utama overlay
  const overlay = document.createElement('div');
  overlay.id = 'neo-brutalist-modal';
  overlay.style.cssText = `
    position: fixed;
    top: 0; left: 0; width: 100vw; height: 100vh;
    background-color: rgba(0, 0, 0, 0.45);
    backdrop-filter: blur(3px);
    display: flex;
    justify-content: center;
    align-items: center;
    z-index: 999999;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    animation: neoFade 0.25s ease-out;
  `;

  // Buat kotak dialog pop-up
  const dialog = document.createElement('div');
  dialog.style.cssText = `
    background-color: ${bgColor};
    border: 4px solid #111;
    border-radius: 12px;
    box-shadow: 6px 6px 0px #111;
    padding: 22px 24px;
    width: 320px;
    text-align: center;
    animation: neoPop 0.35s cubic-bezier(.34, 1.56, .64, 1);
  `;

  dialog.innerHTML = `
    <div style="
      width: 48px;
      height: 48px;
      margin: 0 auto 10px;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 24px;
      background: #ffffff;
      border: 3px solid #111;
      border-radius: 50%;
      box-shadow: 3px 3px 0px #111;
    ">${iconText}</div>
    <h3 style="
      margin: 0 0 10px 0;
      font-size: 18px;
      font-weight: 900;
      text-transform: uppercase;
      letter-spacing: -0.5px;
      color: #111;
    ">${titleText}</h3>
    <p style="
      margin: 0 0 20px 0;
      font-size: 13px;
      font-weight: 700;
      color: #111;
      line-height: 1.4;
    ">${message}</p>
    <button id="neo-ok-btn" style="
      background-color: #ffffff;
      color: #111;
      border: 3px solid #111;
      border-radius: 8px;
      padding: 9px 18px;
      font-size: 12px;
      font-weight: 900;
      text-transform: uppercase;
      cursor: pointer;
      box-shadow: 3px 3px 0px #111;
      transition: transform 0.12s, box-shadow 0.12s;
    ">OKE MENGERTI</button>
  `;

  overlay.appendChild(dialog);
  document.body.appendChild(overlay);

  const close = () => {
    dialog.style.animation = 'neoOut 0.18s ease-in forwards';
    overlay.style.transition = 'opacity 0.18s';
    overlay.style.opacity = '0';
    setTimeout(() => overlay.remove(), 190);
  };

  const okBtn = document.getElementById('neo-ok-btn');
  okBtn.addEventListener('click', close);
  okBtn.focus();
  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) close();
  });
  overlay.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
}

// dont touch this code above, it's for the alert pop-up design

let stopProcess = false;
let checkOnlyIncomplete = false;
const AUTO_NEXT_WEEK_ENABLED = true;
const MAX_WEEKS_LIMIT = 30;
const DIAGNOSTIC_STALL_MS = 15000;
let widgetHideTimer = null;
let widgetRemoveTimer = null;
let diagnosticRun = null;

function startDiagnosticRun(action) {
  if (diagnosticRun && diagnosticRun.watchdog) clearInterval(diagnosticRun.watchdog);

  const now = Date.now();
  diagnosticRun = {
    id: now.toString(36),
    action,
    startedAt: now,
    lastAt: now,
    lastStep: 'Menerima perintah',
    watchdog: null
  };
  diagnosticLog('info', 'Run dimulai');
  diagnosticRun.watchdog = setInterval(() => {
    const stalledMs = Date.now() - diagnosticRun.lastAt;
    if (stalledMs >= DIAGNOSTIC_STALL_MS) {
      console.warn('[Jurnal Helper][STUCK]', {
        runId: diagnosticRun.id,
        action: diagnosticRun.action,
        lastStep: diagnosticRun.lastStep,
        stalledMs,
        elapsedMs: Date.now() - diagnosticRun.startedAt,
        hint: 'Tidak ada checkpoint baru. Lihat langkah terakhir untuk menemukan bagian yang tertahan.'
      });
      diagnosticRun.lastAt = Date.now();
    }
  }, 5000);
}

function diagnosticLog(level, step, details = {}) {
  if (diagnosticRun) {
    diagnosticRun.lastAt = Date.now();
    diagnosticRun.lastStep = step;
  }

  const entry = {
    runId: diagnosticRun ? diagnosticRun.id : null,
    action: diagnosticRun ? diagnosticRun.action : null,
    elapsedMs: diagnosticRun ? Date.now() - diagnosticRun.startedAt : 0,
    step,
    ...details
  };
  const log = console[level] || console.log;
  log.call(console, `[JurnalHelper][${level.toUpperCase()}]`, entry);
}

function finishDiagnosticRun(outcome) {
  if (!diagnosticRun) return;
  diagnosticLog('info', 'Run berakhir', { outcome });
  clearInterval(diagnosticRun.watchdog);
  diagnosticRun = null;
}

function ensureWidgetStyles() {
  if (document.getElementById('jh-widget-styles')) return;

  const style = document.createElement('style');
  style.id = 'jh-widget-styles';
  style.textContent = `
    @keyframes jhSlideIn {
      from { opacity: 0; transform: translateY(24px) scale(.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }
    @keyframes jhSlideOut {
      to { opacity: 0; transform: translateY(16px) scale(.96); }
    }
    @keyframes jhSpin { to { transform: rotate(360deg); } }
    @keyframes jhShimmer {
      0% { background-position: 0 0; }
      100% { background-position: 28px 0; }
    }
    #jh-widget-stop:hover {
      transform: translate(-1px, -1px);
      box-shadow: 3px 3px 0 #000;
    }
    #jh-widget-stop:active {
      transform: translate(1px, 1px);
      box-shadow: none;
    }
  `;
  document.head.appendChild(style);
}

function showFloatingWidget(title, subtitle) {
  ensureWidgetStyles();
  clearTimeout(widgetHideTimer);
  clearTimeout(widgetRemoveTimer);

  let widget = document.getElementById('jh-widget');
  if (!widget) {
    widget = document.createElement('div');
    widget.id = 'jh-widget';
    widget.setAttribute('role', 'status');
    widget.setAttribute('aria-live', 'polite');
    widget.style.cssText = `
      position: fixed;
      right: 20px;
      bottom: 20px;
      width: 292px;
      z-index: 999998;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      animation: jhSlideIn .35s cubic-bezier(.34, 1.56, .64, 1);
    `;
    widget.innerHTML = `
      <div style="
        background: #111;
        border: 3px solid #111;
        border-radius: 16px;
        box-shadow: 6px 6px 0 #5ce1e6;
        padding: 12px 14px;
        color: #fff;
      ">
        <div style="display: flex; align-items: center; gap: 10px;">
          <div id="jh-widget-spinner" style="
            width: 22px; height: 22px; flex-shrink: 0;
            border: 3px solid #333; border-top-color: #5ce1e6;
            border-radius: 50%; animation: jhSpin .8s linear infinite;
          "></div>
          <div style="flex: 1; min-width: 0;">
            <div id="jh-widget-title" style="
              font-size: 12px; font-weight: 900; letter-spacing: .3px;
              text-transform: uppercase;
            ">Jurnal Helper</div>
            <div id="jh-widget-sub" style="
              margin-top: 1px; font-size: 10px; font-weight: 600; color: #9ca3af;
              white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
            ">Menyiapkan...</div>
          </div>
          <button id="jh-widget-stop" type="button" style="
            flex-shrink: 0; padding: 6px 10px; border: 2px solid #fff;
            border-radius: 8px; background: #ff5757; color: #fff;
            font-family: inherit; font-size: 9px; font-weight: 900;
            letter-spacing: .4px; text-transform: uppercase; cursor: pointer;
            box-shadow: 2px 2px 0 #000; transition: transform .12s, box-shadow .12s;
          ">Stop</button>
        </div>
        <div style="
          margin-top: 10px; height: 8px; background: #1f2937;
          border: 2px solid #333; border-radius: 999px; overflow: hidden;
        ">
          <div id="jh-widget-bar" style="
            width: 4%; height: 100%; border-radius: 999px;
            background: repeating-linear-gradient(45deg, #5ce1e6 0 8px, #ffd93d 8px 16px);
            background-size: 200% 100%;
            transition: width .35s ease;
            animation: jhShimmer 1s linear infinite;
          "></div>
        </div>
      </div>
    `;
    document.body.appendChild(widget);

    widget.querySelector('#jh-widget-stop').addEventListener('click', () => {
      stopProcess = true;
      diagnosticLog('warn', 'Penghentian diminta dari widget');
      updateFloatingWidget({ subtitle: 'Menghentikan proses...' });
      const stopBtn = document.getElementById('jh-widget-stop');
      if (stopBtn) {
        stopBtn.disabled = true;
        stopBtn.style.opacity = '.5';
        stopBtn.style.cursor = 'default';
      }
    });
  }

  const stopBtn = widget.querySelector('#jh-widget-stop');
  if (stopBtn) {
    stopBtn.disabled = false;
    stopBtn.style.display = '';
    stopBtn.style.opacity = '1';
    stopBtn.style.cursor = 'pointer';
  }

  const spinner = widget.querySelector('#jh-widget-spinner');
  if (spinner) {
    spinner.textContent = '';
    spinner.style.display = 'block';
    spinner.style.border = '3px solid #333';
    spinner.style.borderTopColor = '#5ce1e6';
    spinner.style.animation = 'jhSpin .8s linear infinite';
  }

  widget.style.animation = 'jhSlideIn .35s cubic-bezier(.34, 1.56, .64, 1)';
  updateFloatingWidget({ title, subtitle, progress: 4 });
}

function updateFloatingWidget({ title, subtitle, progress }) {
  const widget = document.getElementById('jh-widget');
  if (!widget) return;

  if (title) {
    const titleEl = widget.querySelector('#jh-widget-title');
    if (titleEl) titleEl.textContent = title;
  }
  if (subtitle) {
    const subEl = widget.querySelector('#jh-widget-sub');
    if (subEl) subEl.textContent = subtitle;
  }
  if (typeof progress === 'number') {
    const bar = widget.querySelector('#jh-widget-bar');
    if (bar) bar.style.width = `${Math.max(4, Math.min(100, progress))}%`;
  }
}

function finishFloatingWidget(success, message, hideDelay = 1600) {
  const widget = document.getElementById('jh-widget');
  if (!widget) return;

  const spinner = widget.querySelector('#jh-widget-spinner');
  if (spinner) {
    spinner.style.animation = 'none';
    spinner.style.border = 'none';
    spinner.style.display = 'grid';
    spinner.style.placeItems = 'center';
    spinner.style.fontSize = '18px';
    spinner.textContent = success ? '✅' : '🛑';
  }

  const stopBtn = widget.querySelector('#jh-widget-stop');
  if (stopBtn) stopBtn.style.display = 'none';

  updateFloatingWidget({
    title: success ? 'Selesai!' : 'Dihentikan',
    subtitle: message,
    progress: success ? 100 : 0
  });

  const bar = widget.querySelector('#jh-widget-bar');
  if (bar) bar.style.animation = 'none';

  hideFloatingWidget(hideDelay);
}

function hideFloatingWidget(delay = 0) {
  const widget = document.getElementById('jh-widget');
  if (!widget) return;

  clearTimeout(widgetHideTimer);
  clearTimeout(widgetRemoveTimer);

  widgetHideTimer = setTimeout(() => {
    if (!widget.isConnected) return;
    widget.style.animation = 'jhSlideOut .25s ease forwards';
    widgetRemoveTimer = setTimeout(() => widget.remove(), 270);
  }, delay);
}


function playCompletionSound() {
  try {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const now = context.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];

    notes.forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const startAt = now + index * 0.11;
      const stopAt = startAt + 0.28;

      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, startAt);
      gain.gain.exponentialRampToValueAtTime(0.22, startAt + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, stopAt);

      oscillator.connect(gain);
      gain.connect(context.destination);
      oscillator.start(startAt);
      oscillator.stop(stopAt + 0.02);
    });

    if (context.state === 'suspended') {
      context.resume().catch(() => {});
    }

    setTimeout(() => {
      context.close().catch(() => {});
    }, 1400);
  } catch (error) {
    // Suara opsional; abaikan jika browser memblokir audio.
  }
}

function sleep(ms) {
  if (ms === 0) return Promise.resolve();
  return new Promise(resolve => setTimeout(resolve, ms));
}

function isVisible(element) {
  return Boolean(element && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden');
}

function findVisibleSalatModal() {
  const specificModal = document.querySelector('#modal-salat-zikir');
  if (isVisible(specificModal)) return specificModal;
  return Array.from(document.querySelectorAll('.modal-content')).find(isVisible) || null;
}

function findVisibleDailyDropdown(cell) {
  const cellDropdown = cell.querySelector('.dropdown-menu');
  if (isVisible(cellDropdown) && cellDropdown.querySelector('.dropdown-item')) return cellDropdown;
  return Array.from(document.querySelectorAll('.dropdown-menu.show')).find((dropdown) =>
    isVisible(dropdown) && dropdown.querySelector('.dropdown-item')
  ) || null;
}

function waitForDailyEditor(editButton, timeout = 2000) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const header = editButton.closest('th');
    let observer;
    let timeoutId;
    let settled = false;

    const finish = (ready) => {
      if (settled) return;
      settled = true;
      observer.disconnect();
      clearTimeout(timeoutId);
      resolve({ ready, waitMs: Date.now() - startedAt });
    };

    const check = () => {
      const saveButton = header && header.querySelector('.daily-habit-save-button');
      if (isVisible(saveButton)) finish(true);
    };

    observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'aria-hidden']
    });
    timeoutId = setTimeout(() => finish(false), timeout);
    check();
  });
}

function waitForDailyInput(cell, timeout = 3000) {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    let observer;
    let timeoutId;
    let settled = false;

    const finish = (result) => {
      if (settled) return;
      settled = true;
      observer.disconnect();
      clearTimeout(timeoutId);
      resolve(result);
    };

    const check = () => {
      const dropdown = findVisibleDailyDropdown(cell);
      if (dropdown) {
        finish({ type: 'dropdown', element: dropdown, waitMs: Date.now() - startedAt });
        return;
      }

      const modal = findVisibleSalatModal();
      if (modal) finish({ type: 'modal', element: modal, waitMs: Date.now() - startedAt });
    };

    observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'style', 'aria-hidden']
    });
    timeoutId = setTimeout(() => finish(null), timeout);
    check();
  });
}

function clickModalOption(modal, selectors, labelText) {
  const input = modal.querySelector(selectors);
  if (input) {
    input.click();
    return true;
  }

  const label = Array.from(modal.querySelectorAll('label')).find(element =>
    element.textContent.trim().includes(labelText)
  );
  if (label) {
    label.click();
    return true;
  }
  return false;
}

// Ambil pengaturan kustom dari storage
async function getCustomRules() {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      [
        'ruleTahajud', 'ruleDhuha', 'ruleDays', 'ruleTahajudDays', 'ruleDhuhaDays', 'ruleMengajiDays',
        'ruleShalatHarian', 'ruleShalatHarianDays', 'ruleDailyDays'
      ],
      (result) => {
        const legacyDays = result.ruleDays !== undefined ? result.ruleDays : [0, 1, 2, 3, 4, 5, 6];
        resolve({
          tahajud: result.ruleTahajud || "Tidak",
          dhuha: result.ruleDhuha || "4 Rakaat",
          tahajudDays: result.ruleTahajudDays !== undefined ? result.ruleTahajudDays : legacyDays,
          dhuhaDays: result.ruleDhuhaDays !== undefined ? result.ruleDhuhaDays : legacyDays,
          mengajiDays: result.ruleMengajiDays !== undefined ? result.ruleMengajiDays : legacyDays,
          shalatHarian: result.ruleShalatHarian || "auto",
          shalatHarianDays: result.ruleShalatHarianDays !== undefined ? result.ruleShalatHarianDays : [0, 1, 2, 3, 4, 5, 6],
          dailyDays: result.ruleDailyDays !== undefined ? result.ruleDailyDays : [0, 1, 2, 3, 4, 5, 6]
        });
      }
    );
  });
}

// Ambil pengaturan jurnal mingguan dari storage
async function getWeeklyRules() {
  return new Promise((resolve) => {
    chrome.storage.local.get(
      ['weeklyHabitRules', 'weeklyStatus', 'weeklyDay', 'weeklyWitness', 'weeklyWitnessName'],
      (result) => {
        resolve({
          habitRules: result.weeklyHabitRules || {},
          defaults: {
            status: result.weeklyStatus || 'auto',
            day: result.weeklyDay !== undefined ? Number(result.weeklyDay) : 6,
            witness: result.weeklyWitness || 'PARENT',
            witnessName: result.weeklyWitnessName || ''
          }
        });
      }
    );
  });
}

function normalizeHabitName(name) {
  return (name || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function getHabitRule(habitRules, habitId, habitName, defaults) {
  if (habitId && habitRules[habitId]) {
    return habitRules[habitId];
  }

  const normalizedName = normalizeHabitName(habitName);
  const byName = Object.values(habitRules).find(
    (rule) => normalizeHabitName(rule.name) === normalizedName
  );
  if (byName) return byName;

  const isFriday = normalizedName.includes('jumat');
  return {
    name: habitName,
    status: defaults.status || 'auto',
    day: isFriday ? 5 : defaults.day,
    witness: defaults.witness || 'PARENT',
    witnessName: defaults.witnessName || ''
  };
}

const WITNESS_KEYWORDS = {
  PARENT: ['parent', 'orang tua', 'orangtua', 'ortu', 'ayah', 'ibu'],
  FRIEND: ['friend', 'teman', 'sahabat'],
  TEACHER: ['teacher', 'guru', 'ustadz', 'ustadzah', 'pembimbing'],
  OTHER: ['other', 'lain', 'lainnya', 'tutor', 'saksi lain']
};

function getRadioSearchText(radio) {
  const label = radio.closest('label');
  return `${radio.value || ''} ${radio.id || ''} ${radio.getAttribute('data-type') || ''} ${label ? label.textContent : ''}`.toLowerCase();
}

function findCategoryRadio(modal, status, habitName) {
  const namedRadios = Array.from(modal.querySelectorAll('input[name="radioCategory"]'));
  const pool = namedRadios.length > 0
    ? namedRadios
    : Array.from(modal.querySelectorAll('input[type="radio"]'));

  let desiredStatus = status;
  if (status === 'auto') {
    desiredStatus = (habitName.includes('puasa') || habitName.includes('sunnah'))
      ? 'undone'
      : 'doing';
  }

  const fallbackOrder = {
    doing: ['doing', 'other_choice'],
    undone: ['undone', 'no_activity'],
    other_choice: ['other_choice', 'doing'],
    no_activity: ['no_activity', 'undone']
  };
  const types = fallbackOrder[desiredStatus] || fallbackOrder.doing;

  for (const type of types) {
    const match = pool.find(
      (radio) => (radio.getAttribute('data-type') || '').toLowerCase() === type
    );
    if (match) return match;
  }

  return pool.find((radio) => {
    const text = getRadioSearchText(radio);
    if (desiredStatus === 'no_activity') return text.includes('tidak ada kegiatan');
    if (desiredStatus === 'other_choice') return text.includes('salah satu');
    if (desiredStatus === 'undone') return text.includes('tidak') || text.includes('belum');
    return text.includes('melaksanakan') || text.includes('ya');
  }) || null;
}

function findWitnessRadio(modal, witness) {
  const allRadios = Array.from(modal.querySelectorAll('input[type="radio"]'));
  let radios = allRadios.filter((radio) => /witness|saksi/i.test(`${radio.name || ''} ${radio.id || ''}`));

  if (radios.length === 0) {
    radios = allRadios.filter((radio) => {
      const label = radio.closest('label');
      return /orang tua|orangtua|guru|saksi|parent|teacher/i.test(label ? label.textContent : '');
    });
  }
  if (radios.length === 0) return null;

  const keywords = WITNESS_KEYWORDS[witness] || WITNESS_KEYWORDS.PARENT;
  const match = radios.find((radio) => keywords.some((key) => getRadioSearchText(radio).includes(key)));
  if (match) return match;

  if (witness === 'PARENT') {
    return radios.find((radio) => (radio.value || '').toLowerCase().includes('parent')) || radios[0];
  }
  return radios.find((radio) => !(radio.value || '').toLowerCase().includes('parent')) || radios[0];
}

function findWitnessNameInput(modal, includeDisabled = false) {
  const allInputs = Array.from(modal.querySelectorAll('input[type="text"], input:not([type]), textarea'))
    .filter((element) => element.type !== 'hidden');

  const named = allInputs.filter((element) =>
    /witness|saksi|nama|name/i.test(`${element.name || ''} ${element.id || ''} ${element.placeholder || ''}`)
  );

  if (named.length > 0) {
    const enabledNamed = named.filter((element) => !element.disabled);
    if (enabledNamed.length > 0) return enabledNamed[0];
    if (includeDisabled) return named[0];
  }

  return allInputs.find((element) => !element.disabled && element.offsetParent !== null) || null;
}

async function applyWeeklyWitness(modal, weeklyRules) {
  const target = findWitnessRadio(modal, weeklyRules.witness);
  if (!target) return;

  target.click();
  target.dispatchEvent(new Event('change', { bubbles: true }));
  await sleep(200);

  const targetLabel = target.closest('label');
  const targetText = `${target.value || ''} ${targetLabel ? targetLabel.textContent : ''}`.toLowerCase();
  const targetIsParent = targetText.includes('parent') || targetText.includes('orang tua') || targetText.includes('orangtua');
  const shouldClearName = weeklyRules.witness === 'PARENT' || targetIsParent;

  const nameInput = findWitnessNameInput(modal, shouldClearName);
  if (!nameInput) return;

  if (shouldClearName) {
    nameInput.value = '';
  } else {
    nameInput.value = weeklyRules.witnessName || '';
  }

  nameInput.dispatchEvent(new Event('input', { bubbles: true }));
  nameInput.dispatchEvent(new Event('change', { bubbles: true }));
}

async function runRequestedAction(request) {
  startDiagnosticRun(request.action);
  let outcome = 'completed';

  try {
    const settings = await new Promise((resolve, reject) => {
      chrome.storage.local.get(['extensionActive'], (result) => {
        const error = chrome.runtime.lastError;
        if (error) reject(new Error(error.message));
        else resolve(result);
      });
    });

    if (settings.extensionActive === false) {
      diagnosticLog('warn', 'Perintah dibatalkan karena ekstensi nonaktif');
      showNeoAlert("Ekstensi sedang dalam posisi OFF!", "warning");
      return;
    }

    if (request.action === 'cek_jurnal') {
      const religionCfg = await new Promise((resolve) => {
        chrome.storage.local.get(['religionMode', 'christianSettings'], (res) => resolve(res || {}));
      });
      const religionMode = religionCfg.religionMode === 'kristen' ? 'kristen' : 'islam';
      validateSelectedReligionMode(religionMode);

      if (religionMode === 'kristen') {
        await jalankanWorkflowKristen({
          speedMode: request.speed || 'fast',
          task: 'both',
          mode: 'single',
          autoSign: false,
          christianSettings: religionCfg.christianSettings || { daily: {}, weekly: {} }
        });
        return;
      }

      const hasDaily = document.querySelectorAll('.column-daily-habit[data-date]').length > 0;
      const hasWeekly = Boolean(document.querySelector('#render-habituation-weekly a.habit-weekly'));
      diagnosticLog('info', 'Jenis jurnal pada halaman diperiksa', { hasDaily, hasWeekly });
      if (hasDaily) await jalankanDenganKontrol(request.speed, hasWeekly);
      if (!stopProcess && hasWeekly) await jalankanMingguanLintasMinggu(request.speed, false);
      if (!hasDaily && !hasWeekly) {
        diagnosticLog('warn', 'Tidak ada jurnal harian atau mingguan pada halaman');
        showNeoAlert("Tidak ditemukan jurnal harian atau mingguan di halaman ini.", "warning");
      }
    } else if (request.action === 'mulai_pengisian') {
      const autoSign = request.autoSign === true;
      const rawCreds = request.credentials || request.signatureCredentials || {};
      const credentials = {
        username: (rawCreds.username || rawCreds.signatureUsername || '').trim(),
        password: rawCreds.password || rawCreds.signaturePassword || ''
      };

      if (autoSign && (!credentials.username || !credentials.password)) {
        diagnosticLog('warn', 'Auto TTD dibatalkan karena kredensial belum lengkap');
        showNeoAlert('Username dan password akun siswa belum diisi.', 'warning');
        return;
      }

      const rawTask = request.task || request.journalType;
      const task = ['daily', 'weekly', 'both'].includes(rawTask) ? rawTask : 'daily';
      const mode = request.mode === 'all' || request.weekScope === 'all' ? 'all' : 'single';

      const religionCfg = await new Promise((resolve) => {
        chrome.storage.local.get(['religionMode', 'christianSettings'], (res) => resolve(res || {}));
      });
      const religionMode = religionCfg.religionMode === 'kristen' ? 'kristen' : 'islam';

      diagnosticLog('info', 'Mode dan task diterima content script', {
        religionMode,
        mode,
        task,
        speed: request.speed || 'fast',
        autoSign
      });

      if (religionMode === 'kristen') {
        await jalankanWorkflowKristen({
          speedMode: request.speed || 'fast',
          task,
          mode,
          autoSign,
          credentials,
          christianSettings: religionCfg.christianSettings || { daily: {}, weekly: {} }
        });
      } else {
        await jalankanWorkflowMingguan({
          speedMode: request.speed || 'fast',
          task,
          mode,
          autoSign,
          credentials
        });
      }
    } else if (request.action === 'jalankan_otomatis') {
      const religionCfg = await new Promise((resolve) => {
        chrome.storage.local.get(['religionMode'], (res) => resolve(res || {}));
      });
      validateSelectedReligionMode(religionCfg.religionMode === 'kristen' ? 'kristen' : 'islam');
      await jalankanDenganKontrol(request.speed);
    } else if (request.action === 'jalankan_mingguan') {
      const religionCfg = await new Promise((resolve) => {
        chrome.storage.local.get(['religionMode'], (res) => resolve(res || {}));
      });
      validateSelectedReligionMode(religionCfg.religionMode === 'kristen' ? 'kristen' : 'islam');
      const autoNext = AUTO_NEXT_WEEK_ENABLED && request.autoNext === true;
      await jalankanMingguanLintasMinggu(request.speed, autoNext);
    }
  } catch (error) {
    if (error && error.name === 'UnopenedDateStopError') {
      outcome = 'stopped_unopened_date';
      const stopMessage = error.message;
      await clearWorkflowState();
      diagnosticLog('warn', 'Otomatisasi dihentikan karena tanggal belum terbuka', {
        message: stopMessage,
        ...(error.details || {})
      });
      notifyPopupToast(stopMessage, 'warning');
      finishFloatingWidget(false, stopMessage, 5000);
      showNeoAlert(stopMessage, 'warning');
      return;
    }
    outcome = 'failed';
    const errorMessage = error && error.message ? error.message : String(error);
    diagnosticLog('error', 'Unhandled exception saat menjalankan perintah', {
      message: errorMessage,
      stack: error && error.stack ? error.stack : null
    });
    notifyPopupToast(errorMessage, 'error');
    finishFloatingWidget(false, errorMessage, 5000);
    showNeoAlert(errorMessage || 'Terjadi error saat menjalankan proses. Buka Console untuk melihat detail.', 'error');
  } finally {
    checkOnlyIncomplete = false;
    if (outcome !== 'failed' && stopProcess) outcome = 'stopped';
    finishDiagnosticRun(outcome);
    try {
      chrome.runtime.sendMessage({ action: 'proses_selesai' }, () => void chrome.runtime.lastError);
    } catch (e) {
      // Abaikan jika popup tidak terbuka
    }
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (['cek_jurnal', 'jalankan_otomatis', 'jalankan_mingguan', 'mulai_pengisian'].includes(request.action)) {
    checkOnlyIncomplete = request.action === 'cek_jurnal';
    stopProcess = false;
    sendResponse({ status: 'started' });
    void runRequestedAction(request);
  } else if (request.action === "hentikan_proses") {
    stopProcess = true;
    void clearWorkflowState();
    diagnosticLog('warn', 'Penghentian diminta dari popup');
    sendResponse({ status: "stopped" });
  } else if (request.action === "get_weekly_habits") {
    const habits = [];
    const seen = new Set();

    document.querySelectorAll('#render-habituation-weekly tr[data-habit-id]').forEach((tr) => {
      const id = tr.getAttribute('data-habit-id');
      const name = (tr.querySelector('td') ? tr.querySelector('td').textContent : '').trim();
      if (id && name && !seen.has(id)) {
        seen.add(id);
        habits.push({ id, name });
      }
    });

    if (habits.length === 0) {
      document.querySelectorAll('#render-habit-weekly-mobile [data-habit-id]').forEach((element) => {
        const id = element.getAttribute('data-habit-id');
        const container = element.closest('.panel-card-collapsible') || element;
        const titleEl = container.querySelector('.font-17');
        const name = (titleEl ? titleEl.textContent : element.textContent || '').trim();
        if (id && name && !seen.has(id)) {
          seen.add(id);
          habits.push({ id, name });
        }
      });
    }

    sendResponse({ habits });
  }
  return true;
});

// Helper aturan shalat 5 waktu
const SHALAT_HARIAN_EXCLUDE = ['dhuha', 'tahajud', 'malam', 'tidur', 'bangun', 'mengaji', 'tilawah', 'puasa'];
const SHALAT_HARIAN_KEYWORDS = ['subuh', 'dzuhur', 'zuhur', 'ashar', 'maghrib', 'isya', 'isyak', 'fardhu', 'wajib'];

function isShalatHarian(text) {
  const value = (text || '').toLowerCase();
  if (SHALAT_HARIAN_EXCLUDE.some((word) => value.includes(word))) return false;
  if (SHALAT_HARIAN_KEYWORDS.some((word) => value.includes(word))) return true;
  return value.includes('shalat') || value.includes('salat') || value.includes('sholat');
}

function getShalatItemText(element) {
  return (element.textContent || '').toLowerCase().replace(/\s+/g, ' ').trim();
}

function findShalatDropdownItem(items, keywords, negative = []) {
  return items.find((element) => {
    const text = getShalatItemText(element);
    if (negative.some((word) => text.includes(word))) return false;
    return keywords.some((word) => text.includes(word));
  }) || null;
}

function pickShalatDropdownItem(items, mode) {
  if (!Array.isArray(items) || items.length === 0) return null;

  if (mode === 'tidak') {
    return findShalatDropdownItem(items, ['tidak melaksanakan', 'tidak mengerjakan', 'belum', 'tidak'], ['berjamaah'])
      || items[0];
  }
  if (mode === 'jamaah') {
    return findShalatDropdownItem(items, ['berjamaah', 'jamaah'], ['tidak'])
      || findShalatDropdownItem(items, ['melaksanakan', 'ya'], ['tidak'])
      || items[0];
  }
  if (mode === 'munfarid') {
    return findShalatDropdownItem(items, ['tidak berjamaah', 'tidak jamaah', 'munfarid', 'sendiri'])
      || findShalatDropdownItem(items, ['melaksanakan', 'ya'], ['tidak'])
      || items[0];
  }
  return findShalatDropdownItem(items, ['melaksanakan', 'ya'], ['tidak'])
    || findShalatDropdownItem(items, ['berjamaah', 'jamaah'], ['tidak'])
    || items[0];
}

function getShalatRadioText(radio) {
  const label = radio.closest('label');
  return `${radio.value || ''} ${radio.id || ''} ${radio.className || ''} ${radio.getAttribute('data-category') || ''} ${radio.getAttribute('data-type') || ''} ${radio.getAttribute('data-point') || ''} ${label ? label.textContent : ''}`
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function findShalatRadio(modal, keywords, negative = []) {
  const radios = Array.from(modal.querySelectorAll('input[type="radio"], input[type="checkbox"]'));
  return radios.find((radio) => {
    const text = getShalatRadioText(radio);
    if (negative.some((word) => text.includes(word))) return false;
    return keywords.some((word) => text.includes(word));
  }) || null;
}

function clickShalatRadio(radio) {
  if (!radio) return false;
  radio.click();
  radio.dispatchEvent(new Event('change', { bubbles: true }));
  return true;
}

function applyShalatHarianModal(modal, mode) {
  if (mode === 'tidak') {
    const tidak = findShalatRadio(modal, ['tidak melaksanakan', 'tidak mengerjakan', 'belum', 'tidak'], ['berjamaah']);
    if (clickShalatRadio(tidak)) return;
    clickModalOption(modal, 'input[data-category="Tidak Melaksanakan"], input[data-point="0"]', 'Tidak Melaksanakan');
    return;
  }

  clickModalOption(modal, 'input.do_pray, input[data-category="Melaksanakan"], input[data-category="Ya"], input[data-point="1"]', 'Melaksanakan');

  if (mode === 'jamaah') {
    const jamaah = findShalatRadio(modal, ['berjamaah', 'jamaah'], ['tidak']);
    if (clickShalatRadio(jamaah)) return;
    clickModalOption(modal, 'form.salat-item input[data-category="Ya"], form.salat-item input[data-point="2"]', 'Ya');
    return;
  }

  if (mode === 'munfarid') {
    const munfarid = findShalatRadio(modal, ['tidak berjamaah', 'tidak jamaah', 'munfarid', 'sendiri'], []);
    clickShalatRadio(munfarid);
    return;
  }

  const jamaah = findShalatRadio(modal, ['berjamaah', 'jamaah'], ['tidak']);
  if (!clickShalatRadio(jamaah)) {
    clickModalOption(modal, 'form.salat-item input[data-category="Ya"], form.salat-item input[data-point="2"]', 'Ya');
  }
}

// LOGIKA HARIAN (DIPERBARUI: Menimpa jurnal yang sudah terisi & filter hari kustom)
async function jalankanDenganKontrol(speedMode, deferSuccess = false, quietStop = false) {
  diagnosticLog('info', 'Persiapan jurnal harian');
  let delay = 200;
  if (speedMode === "normal") delay = 600;
  if (speedMode === "instant") delay = 0;

  const rules = await getCustomRules();

  const allCells = Array.from(document.querySelectorAll('.column-daily-habit[data-date]'));
  if (allCells.length === 0) {
    diagnosticLog('warn', 'Tabel jurnal harian tidak ditemukan');
    showNeoAlert("Tidak ditemukan tabel jurnal harian di halaman ini.", "warning");
    return;
  }

  const dates = [...new Set(allCells.map(c => c.getAttribute('data-date')).filter(Boolean))].sort((a, b) => a.localeCompare(b));
  diagnosticLog('info', 'Data jurnal harian ditemukan', { cellCount: allCells.length, dateCount: dates.length, dates });
  const allowedDays = rules.dailyDays.map(Number);
  showFloatingWidget("Jurnal Harian", "Menyiapkan data...");
  
  for (let d = 0; d < dates.length; d++) {
    if (stopProcess) break;
    const date = dates[d];

    if (checkOnlyIncomplete && isDailyDateDisabled(date)) {
      const cellsForDisabledDay = Array.from(document.querySelectorAll(`.column-daily-habit[data-date="${date}"]`));
      const hasEmptyCell = cellsForDisabledDay.some(isDailyCellEmptyText);
      const hasLaterOpenDate = dates.slice(d + 1).some((laterDate) => !isDailyDateDisabled(laterDate));
      if (hasEmptyCell || !hasLaterOpenDate) {
        const { dayName, formattedDate } = formatIndoDayAndDate(date);
        throw new UnopenedDateStopError(
          `Berhenti: entri ${dayName}, ${formattedDate}, belum terbuka.`,
          { date, dayName }
        );
      }
      diagnosticLog('info', 'Tanggal terkunci namun sudah terisi, dilewati', { date });
      continue;
    }

    // Tentukan hari untuk filter aturan per-habit
    const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (!checkOnlyIncomplete && !allowedDays.includes(dayOfWeek)) continue;

    updateFloatingWidget({
      subtitle: `Memproses ${date} • ${d + 1}/${dates.length}`,
      progress: (d / dates.length) * 100
    });

    const editBtn = document.querySelector(`.daily-habit-edit-button[data-date="${date}"]`);
    if (editBtn) {
      editBtn.click();
      const editorState = await waitForDailyEditor(editBtn);
      if (editorState.ready) {
        diagnosticLog('info', 'Mode edit tanggal siap', { date, waitMs: editorState.waitMs });
      } else {
        diagnosticLog('warn', 'Tombol simpan tanggal tidak muncul setelah masuk mode edit', {
          date,
          waitMs: editorState.waitMs
        });
      }
    }

    if (stopProcess) break;

    // Ambil SEMUA sel pada tanggal tersebut (baik yang bertuliskan "Isi" maupun yang sudah terisi)
    const cellsForDay = Array.from(document.querySelectorAll(`.column-daily-habit[data-date="${date}"]`));
    const activeCells = cellsForDay.filter(cell =>
      checkOnlyIncomplete
        ? isDailyCellIncomplete(cell)
        : !cell.classList.contains('cursor-not-allowed')
    );
    if (checkOnlyIncomplete && activeCells.length === 0) {
      diagnosticLog('info', 'Tanggal dilewati, tidak ada jurnal yang perlu diisi', { date });
      if (editBtn) {
        const th = editBtn.closest('th');
        const daySaveBtn = th ? th.querySelector('.daily-habit-save-button') : null;
        if (daySaveBtn) daySaveBtn.click();
      }
      continue;
    }

    diagnosticLog('info', 'Tanggal siap diproses', {
      date,
      totalCells: cellsForDay.length,
      activeCells: activeCells.length,
      editButtonFound: Boolean(editBtn)
    });

    for (let i = 0; i < activeCells.length; i++) {
      if (stopProcess) break;
      const cell = activeCells[i];

      updateFloatingWidget({
        subtitle: `Mengisi ${date} • ${i + 1}/${activeCells.length}`,
        progress: ((d + (i + 1) / Math.max(activeCells.length, 1)) / dates.length) * 100
      });
      
      const tr = cell.closest('tr');
      let habitName = "";
      if (tr) {
        const td = tr.querySelector('td');
        if (td) habitName = td.textContent.toLowerCase();
      }
      const groupAttr = cell.getAttribute('data-group') || "";
      const textInfo = (habitName + " " + groupAttr).toLowerCase();
      diagnosticLog('info', 'Jurnal harian diproses', {
        date,
        item: `${i + 1}/${activeCells.length}`,
        habit: habitName.trim() || groupAttr || 'tidak diketahui'
      });

      let habitAllowedToday = true;
      let mengajiMelaksanakan = true;
      if (textInfo.includes("dhuha")) {
        habitAllowedToday = rules.dhuhaDays.includes(dayOfWeek);
      } else if (textInfo.includes("malam") || textInfo.includes("tahajud")) {
        habitAllowedToday = rules.tahajud.toLowerCase().includes("tidak")
          ? true
          : rules.tahajudDays.includes(dayOfWeek);
      } else if (textInfo.includes("mengaji") || textInfo.includes("tilawah")) {
        mengajiMelaksanakan = rules.mengajiDays.includes(dayOfWeek);
      } else if (isShalatHarian(textInfo)) {
        habitAllowedToday = rules.shalatHarianDays.includes(dayOfWeek);
      }

      if (!habitAllowedToday && !checkOnlyIncomplete) continue;

      const trigger = cell.querySelector('.button-dropdown-caption, [data-toggle="dropdown"]') || cell;
      const inputPromise = waitForDailyInput(cell);
      trigger.click();
      const inputState = await inputPromise;
      const dropdownMenu = inputState && inputState.type === 'dropdown' ? inputState.element : null;
      if (dropdownMenu) {
        diagnosticLog('info', 'Dropdown jurnal harian siap', {
          date,
          habit: habitName.trim() || groupAttr || 'tidak diketahui',
          waitMs: inputState.waitMs
        });
        const items = Array.from(dropdownMenu.querySelectorAll('.dropdown-item'));
        let targetItem = null;

        if (textInfo.includes("dhuha")) {
          targetItem = items.find(el => el.textContent.includes(rules.dhuha));
        } else if (textInfo.includes("tidur")) {
          targetItem = items.find(el => el.textContent.includes("22.00"));
        } else if (textInfo.includes("bangun")) {
          targetItem = items.find(el => el.textContent.includes("05.00") || el.textContent.includes("5.00"));
        } else if (textInfo.includes("malam") || textInfo.includes("tahajud")) {
          targetItem = items.find(el => el.textContent.includes(rules.tahajud));
        } else if (textInfo.includes("mengaji") || textInfo.includes("tilawah")) {
          targetItem = items.find((el) => {
            const text = (el.textContent || '').toLowerCase();
            return mengajiMelaksanakan
              ? !text.includes("tidak") && (text.includes("melaksanakan") || text.includes("ya"))
              : text.includes("tidak melaksanakan") || text.includes("tidak") || text.includes("belum");
          }) || items[0];
        } else if (isShalatHarian(textInfo)) {
          targetItem = pickShalatDropdownItem(items, rules.shalatHarian);
        } else {
          targetItem = items.find(el => el.textContent.includes("Melaksanakan") || el.textContent.includes("Ya"));
        }

        if (targetItem) {
          targetItem.click();
        } else if (items.length > 0) {
          diagnosticLog('warn', 'Pilihan jurnal tidak cocok, memakai opsi pertama', {
            date,
            habit: habitName.trim() || groupAttr || 'tidak diketahui',
            optionCount: items.length
          });
          items[0].click();
        } else {
          diagnosticLog('warn', 'Menu pilihan terbuka tanpa opsi', {
            date,
            habit: habitName.trim() || groupAttr || 'tidak diketahui'
          });
        }
        await sleep(delay);
        continue;
      }

      const modalContent = inputState && inputState.type === 'modal' ? inputState.element : null;
      if (modalContent) {
        diagnosticLog('info', 'Modal jurnal harian siap', {
          date,
          habit: habitName.trim() || groupAttr || 'tidak diketahui',
          waitMs: inputState.waitMs
        });
        const modalTitle = modalContent.querySelector('.modal-title, .font-17');
        const titleText = modalTitle ? modalTitle.textContent.toLowerCase() : textInfo;

        if (titleText.includes("malam") || titleText.includes("tahajud")) {
          if (rules.tahajud.toLowerCase().includes("tidak")) {
            clickModalOption(modalContent, 'input[data-category="Tidak Melaksanakan"], input[data-point="0"]', "Tidak Melaksanakan");
          } else {
            // Jika memilih rakaat shalat malam tertentu
            clickModalOption(modalContent, `input[data-category="${rules.tahajud}"], input[data-point="1"]`, rules.tahajud);
          }
        } else if (titleText.includes("dhuha")) {
          clickModalOption(modalContent, `input[data-category="${rules.dhuha}"], input[data-point="4"]`, rules.dhuha);
        } else if (titleText.includes("mengaji") || titleText.includes("tilawah")) {
          if (mengajiMelaksanakan) {
            clickModalOption(modalContent, 'input[data-category="Melaksanakan"], input[data-point="1"]', "Melaksanakan");
          } else {
            clickModalOption(modalContent, 'input[data-category="Tidak Melaksanakan"], input[data-point="0"]', "Tidak Melaksanakan");
          }
        } else if (isShalatHarian(textInfo) || isShalatHarian(titleText)) {
          applyShalatHarianModal(modalContent, rules.shalatHarian);
        } else {
          clickModalOption(modalContent, 'input.do_pray, input[data-category="Melaksanakan"], input[data-category="Ya"], input[data-point="1"]', "Melaksanakan");
          clickModalOption(modalContent, 'form.salat-item input[data-category="Ya"], form.salat-item input[data-point="2"]', "Ya");
        }

        await sleep(delay > 0 ? 80 : 10);

        const modalSaveBtn = modalContent.querySelector('.create-salat-zikir') || document.querySelector('.create-salat-zikir');
        if (modalSaveBtn) {
          diagnosticLog('info', 'Menyimpan modal jurnal harian', {
            date,
            habit: habitName.trim() || groupAttr || 'tidak diketahui'
          });
          modalSaveBtn.click();
        } else {
          diagnosticLog('warn', 'Tombol simpan modal jurnal harian tidak ditemukan', {
            date,
            habit: habitName.trim() || groupAttr || 'tidak diketahui'
          });
          const closeBtn = document.querySelector('.modal-header .close');
          if (closeBtn) closeBtn.click();
        }
        await sleep(delay > 0 ? delay : 50);
      } else {
        diagnosticLog('warn', 'Modal jurnal harian tidak muncul setelah menunggu', {
          date,
          habit: habitName.trim() || groupAttr || 'tidak diketahui',
          timeoutMs: 3000,
          triggerTag: trigger.tagName,
          triggerClass: typeof trigger.className === 'string' ? trigger.className : '',
          cellClass: typeof cell.className === 'string' ? cell.className : ''
        });
      }
    }

    if (stopProcess) break;

    if (editBtn) {
      const th = editBtn.closest('th');
      const daySaveBtn = th ? th.querySelector('.daily-habit-save-button') : null;
      if (daySaveBtn) {
        diagnosticLog('info', 'Menyimpan perubahan jurnal harian', { date });
        daySaveBtn.click();
        const saved = await waitForCondition(() => {
          if (isPageLoading()) return false;
          const currentSaveBtn = th ? th.querySelector('.daily-habit-save-button') : null;
          const currentEditBtn = th ? th.querySelector('.daily-habit-edit-button') : null;
          return (!currentSaveBtn || !isVisible(currentSaveBtn)) || Boolean(currentEditBtn && isVisible(currentEditBtn));
        }, { timeout: 5000, interval: 80 });
        diagnosticLog(saved ? 'info' : 'warn', 'Status simpan jurnal harian', {
          date,
          saved: Boolean(saved)
        });
        await sleep(delay > 0 ? 120 : 30);
      } else {
        diagnosticLog('warn', 'Tombol simpan tanggal tidak ditemukan', { date });
      }
    }
  }

  if (!stopProcess) {
    if (deferSuccess) {
      diagnosticLog('info', 'Notifikasi sukses harian ditunda sampai pengecekan mingguan selesai');
    } else {
      playCompletionSound();
      finishFloatingWidget(true, "Jurnal harian sudah terisi");
      showNeoAlert("Jurnal harian selesai diisi. Jika ada jurnal yang belum terisi, jalankan ulang dari popup.", "success");
    }
  } else if (!quietStop) {
    finishFloatingWidget(false, "Proses dibatalkan", 1200);
    showNeoAlert("Proses dihentikan. Jika extension macet, tekan Ctrl + Shift + R lalu jalankan ulang jurnal yang belum terisi.", "error");
  }
}

// LOGIKA MINGGUAN LINTAS MINGGU
async function jalankanMingguanLintasMinggu(speedMode, autoNext) {
  let weekLoopCount = 0;
  const maxWeeks = MAX_WEEKS_LIMIT;

  diagnosticLog('info', 'Persiapan jurnal mingguan', { autoNext, maxWeeks });
  showFloatingWidget("Jurnal Mingguan", "Menyiapkan data...");

  while (weekLoopCount < maxWeeks && !stopProcess) {
    await waitForWeekContentReady({ wantDaily: false, wantWeekly: true, timeout: 10000 });
    if (stopProcess) break;

    diagnosticLog('info', 'Minggu jurnal mingguan dimulai', { week: weekLoopCount + 1 });
    updateFloatingWidget({
      subtitle: `Memproses minggu ${weekLoopCount + 1}`,
      progress: (weekLoopCount / maxWeeks) * 100
    });

    await jalankanMingguanOtomatis(speedMode);

    if (stopProcess) break;

    if (!autoNext) {
      break;
    }

    const nav = await goNextWeek({ wantDaily: false, wantWeekly: true });
    if (!nav.moved) {
      diagnosticLog('info', 'Berhenti pindah minggu pada mode mingguan', { reason: nav.reason, week: weekLoopCount + 1 });
      break;
    }

    weekLoopCount++;
  }

    if (!stopProcess) {
    playCompletionSound();
    finishFloatingWidget(true, "Jurnal mingguan sudah terisi");
    showNeoAlert("Jurnal mingguan selesai diisi. Jika ada jurnal yang belum terisi, jalankan ulang dari popup.", "success");
  } else {
    finishFloatingWidget(false, "Proses dibatalkan", 1200);
    showNeoAlert("Proses dihentikan. Jika extension macet, tekan Ctrl + Shift + R lalu jalankan ulang jurnal yang belum terisi.", "error");
  }
}

function findNextWeeklyHabitLink() {
  return document.querySelector('#render-habituation-weekly a.habit-weekly')
    || document.querySelector('#render-habit-weekly-mobile a.habit-weekly')
    || null;
}

async function jalankanMingguanOtomatis(speedMode, strict = false) {
  let delay = 400;
  if (speedMode === "normal") delay = 1000;
  if (speedMode === "instant") delay = 120;

  let safetyCounter = 0;
  const maxItems = 20;
  const weeklyConfig = await getWeeklyRules();

  while (!stopProcess && safetyCounter < maxItems) {
    const link = findNextWeeklyHabitLink();
    if (!link) {
      diagnosticLog('info', 'Tidak ada habit mingguan tersisa');
      break;
    }

    const tr = link.closest('tr, [data-habit-id]');
    const habitName = tr ? (tr.querySelector('td, .habit-name, .font-weight-bold') ? tr.querySelector('td, .habit-name, .font-weight-bold').textContent : '').trim() : '';
    const habitId = (tr && tr.getAttribute('data-habit-id')) || link.getAttribute('data-habit-id') || '';
    const rule = getHabitRule(weeklyConfig.habitRules, habitId, habitName, weeklyConfig.defaults);
    diagnosticLog('info', 'Habit mingguan diproses', {
      item: `${safetyCounter + 1}/${maxItems}`,
      habit: habitName || `habit ${safetyCounter + 1}`,
      habitId: habitId || null
    });

    updateFloatingWidget({
      subtitle: `Mengisi ${habitName || `habit ${safetyCounter + 1}`}`,
      progress: (safetyCounter / maxItems) * 100
    });

    link.click();

    const modal = await waitForCondition(
      () => Array.from(document.querySelectorAll('.modal-content')).find(isVisible) || null,
      { timeout: 3500, interval: 80 }
    );

    if (!modal) {
      diagnosticLog('warn', 'Modal habit mingguan tidak muncul', {
        habit: habitName || `habit ${safetyCounter + 1}`,
        timeoutMs: 3500
      });
      if (strict) throw new Error(`Modal habit mingguan tidak muncul untuk "${habitName || habitId || 'tidak diketahui'}".`);
      safetyCounter++;
      continue;
    }

    await sleep(delay);

    const categoryRadio = findCategoryRadio(modal, rule.status, habitName.toLowerCase());
    if (categoryRadio) {
      categoryRadio.click();
      categoryRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
    await sleep(delay);

    let dayRadios = Array.from(modal.querySelectorAll('input[name="dateWeekly"]'));
    if (dayRadios.length === 0) {
      dayRadios = Array.from(modal.querySelectorAll('input[data-date]'));
    }
    if (dayRadios.length > 0) {
      const lowerName = habitName.toLowerCase();
      const isFridayHabit = lowerName.includes('jumat');
      const isDoingStatus = rule.status === 'doing'
        || rule.status === 'other_choice'
        || (rule.status === 'auto' && !(lowerName.includes('puasa') || lowerName.includes('sunnah')));

      const targetDay = (isFridayHabit && isDoingStatus)
        ? 5
        : (rule.day !== undefined && rule.day !== null ? Number(rule.day) : 6);

      const targetDayRadio = dayRadios.find((input) => {
        const dateStr = input.getAttribute('data-date') || input.value;
        return new Date(`${dateStr}T00:00:00Z`).getUTCDay() === targetDay;
      }) || dayRadios[0];

      if (targetDayRadio) {
        targetDayRadio.click();
        targetDayRadio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }
    await sleep(delay);

    const isInactiveStatus = rule.status === 'undone' || rule.status === 'no_activity';
    const witnessRule = isInactiveStatus
      ? { ...rule, witness: 'PARENT', witnessName: '' }
      : rule;

    await applyWeeklyWitness(modal, witnessRule);
    await sleep(delay);

    const saveBtn = modal.querySelector('.create-deed-weekly, .update-deed-weekly, #buttonCreateWeekly, #buttonUpdateWeekly');
    if (saveBtn) {
      saveBtn.removeAttribute('disabled');
      saveBtn.classList.remove('btn-primary-disable');
      saveBtn.classList.add('btn-primary');
      
      diagnosticLog('info', 'Menyimpan habit mingguan', {
        habit: habitName || `habit ${safetyCounter + 1}`
      });
      saveBtn.click();
      const modalClosed = await waitForCondition(
        () => !isVisible(modal) && !isPageLoading(),
        { timeout: 5000, interval: 80 }
      );
      diagnosticLog(modalClosed ? 'info' : 'warn', 'Status simpan habit mingguan', {
        habit: habitName || `habit ${safetyCounter + 1}`,
        saved: Boolean(modalClosed)
      });
      if (!modalClosed && strict) {
        throw new Error(`Gagal menyimpan habit mingguan "${habitName || habitId || 'tidak diketahui'}" (modal tidak menutup).`);
      }
      await sleep(delay > 0 ? Math.min(delay, 250) : 60);
    } else {
      diagnosticLog('warn', 'Tombol simpan habit mingguan tidak ditemukan', {
        habit: habitName || `habit ${safetyCounter + 1}`
      });
      const closeBtn = modal.querySelector('.close, [data-dismiss="modal"]');
      if (closeBtn) closeBtn.click();
      await waitForCondition(() => !isVisible(modal), { timeout: 2000, interval: 80 });
      if (strict) throw new Error(`Tombol simpan habit mingguan tidak ditemukan untuk "${habitName || habitId || 'tidak diketahui'}".`);
    }

    safetyCounter++;
  }
}

function isDailyCellLocked(cell) {
  return Boolean(
    !cell
    || cell.classList.contains('cursor-not-allowed')
    || cell.classList.contains('disabled')
    || cell.hasAttribute('disabled')
    || cell.getAttribute('aria-disabled') === 'true'
  );
}

function isDailyCellEmptyText(cell) {
  if (!cell) return false;
  const caption = cell.querySelector('.button-dropdown-caption, a, button, .badge');
  const text = (caption ? caption.textContent : cell.textContent || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return !text || /^(isi(\s+\w+)*|pilih(\s+\w+)*|belum(\s+\w+)*|-|\+|…|\.{3})$/i.test(text);
}

function isDailyCellIncomplete(cell) {
  if (isDailyCellLocked(cell)) {
    return false;
  }
  return isDailyCellEmptyText(cell);
}

// ============================================================================
// MODULAR WORKFLOW: WAITERS, CHECK, FILL, NEXT WEEK, AUTO SIGN
// ============================================================================

function notifyPopupProgress({ title, subtitle, weekLabel } = {}) {
  try {
    chrome.runtime.sendMessage(
      { action: 'workflow_progress', title, subtitle, weekLabel },
      () => void chrome.runtime.lastError
    );
  } catch (e) {
    // Abaikan jika popup tidak terbuka
  }
}

function notifyPopupToast(message, toastType = 'success') {
  try {
    chrome.runtime.sendMessage(
      { action: 'workflow_toast', message, toastType },
      () => void chrome.runtime.lastError
    );
  } catch (e) {
    // Abaikan jika popup tidak terbuka
  }
}

function waitForCondition(predicate, { timeout = 5000, interval = 100, observeDom = true } = {}) {
  return new Promise((resolve) => {
    let settled = false;
    let observer = null;
    let pollId = null;
    let timeoutId = null;

    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (observer) observer.disconnect();
      if (pollId) clearInterval(pollId);
      if (timeoutId) clearTimeout(timeoutId);
      resolve(value);
    };

    const check = () => {
      if (stopProcess) {
        finish(null);
        return;
      }
      try {
        const result = predicate();
        if (result) finish(result);
      } catch (err) {
        // Biarkan polling berlanjut sampai timeout jika DOM sedang transisi
      }
    };

    if (observeDom) {
      observer = new MutationObserver(check);
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['class', 'style', 'disabled', 'aria-hidden', 'data-key', 'data-date']
      });
    }

    pollId = setInterval(check, interval);
    timeoutId = setTimeout(() => finish(null), timeout);
    check();
  });
}

function waitForElement(selector, { root = document, timeout = 5000, visible = true } = {}) {
  return waitForCondition(() => {
    const el = root.querySelector(selector);
    if (!el) return null;
    if (visible && !isVisible(el)) return null;
    return el;
  }, { timeout, interval: 80 });
}

function setNativeInputValue(input, value) {
  if (!input) return;
  const prototype = Object.getPrototypeOf(input);
  const descriptor = Object.getOwnPropertyDescriptor(prototype, 'value')
    || Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value');

  if (descriptor && descriptor.set) {
    descriptor.set.call(input, value);
  } else {
    input.value = value;
  }

  input.dispatchEvent(new Event('input', { bubbles: true }));
  input.dispatchEvent(new Event('change', { bubbles: true }));
}

function getWeekSignature() {
  const dates = Array.from(document.querySelectorAll('.column-daily-habit[data-date]'))
    .map((el) => el.getAttribute('data-date'))
    .filter(Boolean);
  const uniqueDates = [...new Set(dates)];
  const nextBtn = document.querySelector('#next-week');
  const nextKey = nextBtn ? (nextBtn.getAttribute('data-key') || '') : '';
  const weeklyRows = Array.from(document.querySelectorAll('#render-habituation-weekly tr[data-habit-id]'))
    .map((tr) => `${tr.getAttribute('data-habit-id')}:${tr.querySelectorAll('a.habit-weekly').length}`)
    .join(',');
  const headerText = (
    document.querySelector('#week-title, .week-title, .date-range, .journal-week-title')?.textContent || ''
  ).replace(/\s+/g, ' ').trim();

  return `${uniqueDates.join('|')}::${nextKey}::${weeklyRows}::${headerText}`;
}

function detectTotalWeeksLabel() {
  const candidates = Array.from(document.querySelectorAll('h1, h2, h3, h4, h5, .font-17, .font-15, .badge, span'));
  for (const el of candidates) {
    if (!isVisible(el)) continue;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    const match = text.match(/minggu\s*(?:ke-?)?\s*(\d+)\s*(?:\/|dari)\s*(\d+)/i);
    if (match) {
      return { current: Number(match[1]), total: Number(match[2]) };
    }
  }
  return null;
}

class UnopenedDateStopError extends Error {
  constructor(message, details = {}) {
    super(message);
    this.name = 'UnopenedDateStopError';
    this.details = details;
  }
}

const INDO_DAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const INDO_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

function formatIndoDayAndDate(dateStr) {
  const match = String(dateStr || '').match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!match) return { dayName: 'Tanggal', formattedDate: String(dateStr || '') };
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  const utcDate = new Date(Date.UTC(year, monthIdx, day));
  const dayName = INDO_DAYS[utcDate.getUTCDay()] || 'Tanggal';
  const monthName = INDO_MONTHS[monthIdx] || '';
  return {
    dayName,
    formattedDate: `${day} ${monthName} ${year}`.trim()
  };
}

function getSortedDailyDates() {
  return [...new Set(
    Array.from(document.querySelectorAll('.column-daily-habit[data-date]'))
      .map((el) => el.getAttribute('data-date'))
      .filter(Boolean)
  )].sort((a, b) => a.localeCompare(b));
}

function isElementDisabled(el) {
  if (!el) return false;
  return Boolean(
    el.disabled
    || el.hasAttribute('disabled')
    || el.classList.contains('disabled')
    || el.classList.contains('cursor-not-allowed')
    || el.getAttribute('aria-disabled') === 'true'
  );
}

function isDailyDateDisabled(date) {
  if (!date) return false;
  const editBtn = document.querySelector(`.daily-habit-edit-button[data-date="${date}"]`);
  if (editBtn && isElementDisabled(editBtn)) {
    return true;
  }
  const cells = Array.from(document.querySelectorAll(`.column-daily-habit[data-date="${date}"]`));
  if (cells.length > 0 && cells.every(isDailyCellLocked)) {
    return true;
  }
  return false;
}

function findUnopenedDailyDate() {
  const dates = getSortedDailyDates();
  for (let i = 0; i < dates.length; i++) {
    const date = dates[i];
    if (!isDailyDateDisabled(date)) continue;

    const cellsForDay = Array.from(document.querySelectorAll(`.column-daily-habit[data-date="${date}"]`));
    const hasEmptyCell = cellsForDay.some(isDailyCellEmptyText);
    const hasLaterOpenDate = dates.slice(i + 1).some((laterDate) => !isDailyDateDisabled(laterDate));
    if (hasEmptyCell || !hasLaterOpenDate) {
      return date;
    }
  }
  return null;
}

function checkJournal({ checkDaily = true, checkWeekly = true } = {}) {
  const dailyCells = Array.from(document.querySelectorAll('.column-daily-habit[data-date]'));
  const hasDaily = dailyCells.length > 0;
  const incompleteDailyCells = checkDaily
    ? dailyCells.filter((cell) => isDailyCellIncomplete(cell))
    : [];
  const lockedEmptyDailyCells = checkDaily
    ? dailyCells.filter((cell) => isDailyCellLocked(cell) && isDailyCellEmptyText(cell))
    : [];

  const desktopWeeklyLinks = Array.from(document.querySelectorAll('#render-habituation-weekly a.habit-weekly'));
  const mobileWeeklyLinks = desktopWeeklyLinks.length === 0
    ? Array.from(document.querySelectorAll('#render-habit-weekly-mobile a.habit-weekly'))
    : [];
  const weeklyLinks = desktopWeeklyLinks.length > 0 ? desktopWeeklyLinks : mobileWeeklyLinks;
  const hasWeeklyTable = Boolean(
    document.querySelector('#render-habituation-weekly, #render-habit-weekly-mobile')
  );
  const incompleteWeeklyCount = checkWeekly ? weeklyLinks.length : 0;

  return {
    hasDaily,
    hasWeekly: hasWeeklyTable || weeklyLinks.length > 0,
    incompleteDailyCount: incompleteDailyCells.length,
    lockedEmptyDailyCount: lockedEmptyDailyCells.length,
    incompleteWeeklyCount,
    isComplete: incompleteDailyCells.length === 0 && incompleteWeeklyCount === 0
  };
}

async function fillDaily(speedMode, { onlyIncomplete = true, deferSuccess = true, quietStop = true } = {}) {
  const prevCheckOnly = checkOnlyIncomplete;
  checkOnlyIncomplete = onlyIncomplete;
  try {
    const dailyCells = document.querySelectorAll('.column-daily-habit[data-date]');
    if (dailyCells.length === 0) {
      throw new Error('Tabel jurnal harian tidak ditemukan di halaman ini.');
    }
    await jalankanDenganKontrol(speedMode, deferSuccess, quietStop);
  } finally {
    checkOnlyIncomplete = prevCheckOnly;
  }
}

async function fillWeekly(speedMode, { strict = true } = {}) {
  const weeklyRoot = document.querySelector('#render-habituation-weekly, #render-habit-weekly-mobile');
  if (!weeklyRoot) {
    throw new Error('Tabel jurnal mingguan tidak ditemukan di halaman ini.');
  }
  await jalankanMingguanOtomatis(speedMode, strict);
}

function getSearchableDocuments() {
  const docs = [document];
  document.querySelectorAll('iframe').forEach((frame) => {
    try {
      if (frame.contentDocument) docs.push(frame.contentDocument);
    } catch (e) {
      // Cross-origin iframe diabaikan
    }
  });
  return docs;
}

function getDailyDatesKey() {
  return [...new Set(
    Array.from(document.querySelectorAll('.column-daily-habit[data-date]'))
      .map((el) => el.getAttribute('data-date'))
      .filter(Boolean)
  )].join('|');
}

function isPageLoading() {
  const spinner = document.querySelector('.spinner-border:not(.d-none), .loading:not(.d-none), .loading-habit:not(.d-none), [aria-busy="true"]');
  if (spinner && isVisible(spinner)) return true;

  const weeklyContainer = document.querySelector('#render-habituation-weekly, #render-habit-weekly-mobile');
  if (weeklyContainer) {
    const text = (weeklyContainer.textContent || '').trim().toLowerCase();
    if (/^(memuat|loading|sedang memuat)/.test(text)) return true;
  }
  return false;
}

const JH_WORKFLOW_STATE_KEY = 'jhWorkflowState';

function saveWorkflowState(state) {
  return new Promise((resolve) => {
    try {
      chrome.storage.local.set({ [JH_WORKFLOW_STATE_KEY]: state }, () => resolve());
    } catch (e) {
      resolve();
    }
  });
}

function loadWorkflowState() {
  return new Promise((resolve) => {
    try {
      chrome.storage.local.get([JH_WORKFLOW_STATE_KEY], (result) => {
        resolve(result ? result[JH_WORKFLOW_STATE_KEY] || null : null);
      });
    } catch (e) {
      resolve(null);
    }
  });
}

function clearWorkflowState() {
  return new Promise((resolve) => {
    try {
      chrome.storage.local.remove([JH_WORKFLOW_STATE_KEY], () => resolve());
    } catch (e) {
      resolve();
    }
  });
}

function hasWeeklyDomContent() {
  const weeklyEl = document.querySelector('#render-habituation-weekly, #render-habit-weekly-mobile');
  if (!weeklyEl) return false;
  if (weeklyEl.querySelector('tr, a.habit-weekly, [data-habit-id]')) return true;
  const text = (weeklyEl.textContent || '').replace(/\s+/g, ' ').trim();
  return text.length > 0 && !/^(memuat|loading|sedang memuat)/i.test(text);
}

function findStudentSignaturePanel() {
  const docs = getSearchableDocuments();
  for (const doc of docs) {
    const panel = doc.querySelector('#panel-signature-STUDENT');
    if (panel) {
      return { doc, panel };
    }
  }
  return null;
}

function isStudentPanelSigned(panel) {
  if (!panel) return false;
  const text = (panel.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
  return text.includes('telah ditandatangani secara digital');
}

function hasStudentSignaturePanelReady() {
  const found = findStudentSignaturePanel();
  if (!found) {
    // Fallback jika halaman memakai tombol TTD di luar #panel-signature-STUDENT
    return Boolean(document.querySelector('.signature-box-button.btn-signature, button.btn-signature'));
  }
  const { panel } = found;
  if (isStudentPanelSigned(panel)) return true;
  const btn = panel.querySelector('.signature-box-button.btn-signature, button.btn-signature');
  return Boolean(btn && isVisible(btn));
}

async function waitForWeekContentReady({ wantDaily = true, wantWeekly = true, wantSignature = false, timeout = 12000 } = {}) {
  const ready = await waitForCondition(() => {
    // Catatan: class "loading-dot" tetap ada pada #panel-signature-STUDENT yang sudah TTD,
    // jadi isPageLoading() tidak menunggu class tersebut hilang.
    if (isPageLoading()) return false;

    const hasDailyDom = document.querySelectorAll('.column-daily-habit[data-date]').length > 0;
    const hasWeeklyDom = hasWeeklyDomContent();
    const sigReady = !wantSignature || hasStudentSignaturePanelReady();

    if (wantDaily && wantWeekly) {
      return hasDailyDom && hasWeeklyDom && sigReady;
    }
    if (wantDaily) return hasDailyDom && sigReady;
    if (wantWeekly) return hasWeeklyDom && sigReady;
    return sigReady;
  }, { timeout, interval: 100 });

  return Boolean(ready);
}

async function goNextWeek({ wantDaily = true, wantWeekly = true, wantSignature = false, timeout = 14000, persistState = null } = {}) {
  const nextWeekBtn = document.querySelector('#next-week');
  if (
    !nextWeekBtn
    || !isVisible(nextWeekBtn)
    || nextWeekBtn.disabled
    || nextWeekBtn.hasAttribute('disabled')
    || nextWeekBtn.classList.contains('disabled')
    || nextWeekBtn.getAttribute('aria-disabled') === 'true'
  ) {
    diagnosticLog('info', 'Tombol Next Week tidak tersedia atau nonaktif', {
      found: Boolean(nextWeekBtn),
      visible: nextWeekBtn ? isVisible(nextWeekBtn) : false
    });
    return { moved: false, reason: 'last_week' };
  }

  const prevSignature = getWeekSignature();
  const prevDates = getDailyDatesKey();
  const prevUrl = window.location.href;

  if (persistState) {
    await saveWorkflowState({
      ...persistState,
      lastWeekSignature: prevSignature,
      updatedAt: Date.now()
    });
  }

  diagnosticLog('info', 'Klik Minggu Selanjutnya (#next-week)', {
    prevDates: prevDates || null,
    prevUrl
  });
  nextWeekBtn.scrollIntoView({ block: 'center', behavior: 'instant' });
  nextWeekBtn.click();

  const changed = await waitForCondition(() => {
    if (isPageLoading()) return false;
    const currentSignature = getWeekSignature();
    const currentDates = getDailyDatesKey();
    const urlChanged = window.location.href !== prevUrl;
    const signatureChanged = currentSignature !== prevSignature;
    const datesChanged = prevDates && currentDates && currentDates !== prevDates;

    if (!urlChanged && !signatureChanged && !datesChanged) return false;

    const dailyReady = !wantDaily || document.querySelectorAll('.column-daily-habit[data-date]').length > 0;
    const weeklyReady = !wantWeekly || hasWeeklyDomContent();
    const sigReady = !wantSignature || hasStudentSignaturePanelReady();
    return dailyReady && weeklyReady && sigReady;
  }, { timeout, interval: 120 });

  if (stopProcess) {
    return { moved: false, reason: 'stopped' };
  }
  if (!changed) {
    diagnosticLog('warn', 'Perpindahan minggu timeout tanpa perubahan konten', { timeout });
    return { moved: false, reason: 'no_change' };
  }

  // Tunggu sebentar untuk memastikan render dua-tahap (harian + mingguan + panel TTD) benar-benar stabil
  await sleep(250);
  await waitForWeekContentReady({ wantDaily, wantWeekly, wantSignature, timeout: 4000 });
  diagnosticLog('info', 'Berhasil pindah ke minggu berikutnya', {
    newDates: getDailyDatesKey() || null,
    newUrl: window.location.href
  });
  return { moved: true };
}

function getStudentSignatureState() {
  const panelFound = findStudentSignaturePanel();
  if (panelFound) {
    const { panel } = panelFound;
    if (isStudentPanelSigned(panel)) {
      diagnosticLog('info', 'Status TTD siswa: SUDAH TTD (#panel-signature-STUDENT)', {
        status: 'already_signed'
      });
      return { status: 'already_signed', button: null };
    }

    const panelBtn = panel.querySelector('.signature-box-button.btn-signature, button.btn-signature');
    if (panelBtn && isVisible(panelBtn)) {
      diagnosticLog('info', 'Status TTD siswa: BELUM TTD (tombol ditemukan di #panel-signature-STUDENT)', {
        role: panelBtn.getAttribute('data-role') || null,
        text: (panelBtn.textContent || '').replace(/\s+/g, ' ').trim()
      });
      return { status: 'unsigned', button: panelBtn };
    }
  }

  const docs = getSearchableDocuments();
  const allButtons = [];
  let hasSignedStudentBox = false;

  docs.forEach((doc, docIndex) => {
    doc.querySelectorAll('.signature-box-button.btn-signature, button.btn-signature').forEach((btn) => {
      const box = btn.closest('#panel-signature-STUDENT, .signature-box, .card, td, .col, div');
      const contextText = (box ? box.textContent : btn.textContent || '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
      allButtons.push({
        btn,
        docIndex,
        visible: isVisible(btn),
        role: (btn.getAttribute('data-role') || '').trim(),
        text: (btn.textContent || '').replace(/\s+/g, ' ').trim(),
        contextText
      });
    });

    doc.querySelectorAll('#panel-signature-STUDENT, .signature-box, .card').forEach((box) => {
      const text = (box.textContent || '').replace(/\s+/g, ' ').trim().toLowerCase();
      if (text.includes('telah ditandatangani secara digital') && (box.id === 'panel-signature-STUDENT' || !/(guru|teacher|orang\s*tua|ortu|parent)/i.test(text))) {
        hasSignedStudentBox = true;
      }
    });
  });

  if (hasSignedStudentBox) {
    diagnosticLog('info', 'Status TTD siswa: SUDAH TTD (penanda digital ditemukan)', {
      status: 'already_signed'
    });
    return { status: 'already_signed', button: null };
  }

  diagnosticLog('info', 'Deteksi tombol TTD pada halaman', {
    totalButtons: allButtons.length,
    buttons: allButtons.map((b) => ({
      role: b.role || null,
      visible: b.visible,
      text: b.text
    }))
  });

  const visibleButtons = allButtons.filter((b) => b.visible);

  // 1. Prioritas: data-role student/siswa
  const byRole = visibleButtons.find((b) => /^(student|siswa)$/i.test(b.role));
  if (byRole) {
    diagnosticLog('info', 'Memilih tombol TTD berdasarkan data-role siswa', { role: byRole.role });
    return { status: 'unsigned', button: byRole.btn };
  }

  // 2. Konteks terdekat menyebut siswa/peserta didik dan bukan guru/orang tua
  const byContext = visibleButtons.find((b) =>
    /(siswa|student|peserta didik)/i.test(b.contextText)
    && !/(guru|teacher|orang\s*tua|ortu|parent)/i.test(b.contextText)
  );
  if (byContext) {
    diagnosticLog('info', 'Memilih tombol TTD berdasarkan konteks siswa', { role: byContext.role || null });
    return { status: 'unsigned', button: byContext.btn };
  }

  if (visibleButtons.length === 0) {
    return { status: 'button_not_found', button: null };
  }

  // 3. Fallback: tombol Tanda Tangani yang terlihat dan BUKAN milik guru/orang tua
  const nonTeacherOrParent = visibleButtons.filter((b) =>
    !/^(teacher|guru|parent|orang_tua)$/i.test(b.role)
    || /(siswa|student|peserta didik)/i.test(b.contextText)
  );
  const candidatePool = nonTeacherOrParent.length > 0 ? nonTeacherOrParent : visibleButtons;
  const byText = candidatePool.find((b) => /tanda\s*tangani/i.test(b.text)) || candidatePool[0];
  diagnosticLog('warn', 'Role siswa tidak eksplisit, memakai tombol TTD terlihat', {
    role: byText.role || null,
    text: byText.text
  });
  return { status: 'unsigned', button: byText.btn };
}

function findStudentSignatureButton() {
  return getStudentSignatureState().button;
}

function findOpenSignatureModal() {
  const docs = getSearchableDocuments();
  for (const doc of docs) {
    const modals = Array.from(doc.querySelectorAll('.modal.show .modal-content, .modal-content'));
    for (const modal of modals) {
      if (!isVisible(modal)) continue;
      const userInput = modal.querySelector('#username-sign-teacher, input[id*="username-sign"], input[name*="username"], input[id*="username"]');
      const passInput = modal.querySelector('#password-sign-teacher, input[id*="password-sign"], input[type="password"]');
      const canvas = modal.querySelector('canvas');
      const saveBtn = modal.querySelector('button.sign-btn, button[type="submit"], .btn-sign');
      if (saveBtn && ((userInput && passInput && isVisible(userInput) && isVisible(passInput)) || (canvas && isVisible(canvas)))) {
        return { doc, modal, userInput, passInput, canvas, saveBtn };
      }
    }
  }
  return null;
}

function drawCanvasSignatureFallback(canvas) {
  const rect = canvas.getBoundingClientRect();
  const startX = rect.left + Math.max(12, rect.width * 0.2);
  const startY = rect.top + Math.max(12, rect.height * 0.5);
  const endX = rect.left + Math.max(24, rect.width * 0.7);
  const endY = rect.top + Math.max(12, rect.height * 0.45);

  const fire = (type, x, y) => {
    canvas.dispatchEvent(new PointerEvent(type.replace('mouse', 'pointer'), {
      bubbles: true, cancelable: true, clientX: x, clientY: y, pointerId: 1, pointerType: 'mouse', isPrimary: true, buttons: type === 'mouseup' ? 0 : 1
    }));
    canvas.dispatchEvent(new MouseEvent(type, {
      bubbles: true, cancelable: true, clientX: x, clientY: y, buttons: type === 'mouseup' ? 0 : 1
    }));
  };

  fire('mousedown', startX, startY);
  fire('mousemove', (startX + endX) / 2, startY - 8);
  fire('mousemove', endX, endY);
  fire('mouseup', endX, endY);
}

async function signJournal(credentials) {
  const username = (credentials && (credentials.username || credentials.signatureUsername) || '').trim();
  const password = (credentials && (credentials.password || credentials.signaturePassword)) || '';

  if (!username || !password) {
    return {
      success: false,
      reason: 'missing_credentials',
      message: 'Username dan password akun siswa belum diisi.'
    };
  }

  const sigState = getStudentSignatureState();
  if (sigState.status === 'already_signed') {
    return { success: true, alreadySigned: true };
  }

  const signTrigger = sigState.button;
  if (!signTrigger) {
    return {
      success: false,
      reason: 'button_not_found',
      message: 'Tombol "Tanda Tangani" (.signature-box-button.btn-signature) tidak ditemukan.'
    };
  }

  diagnosticLog('info', 'Mengklik tombol Tanda Tangani', {
    dataRole: signTrigger.getAttribute('data-role') || null
  });
  signTrigger.scrollIntoView({ block: 'center', behavior: 'instant' });
  signTrigger.click();

  const modalContext = await waitForCondition(findOpenSignatureModal, {
    timeout: 6000,
    interval: 80
  });

  if (!modalContext) {
    return {
      success: false,
      reason: 'modal_not_found',
      message: 'Modal tanda tangan tidak muncul setelah tombol Tanda Tangani diklik.'
    };
  }

  const { modal, userInput, passInput, canvas } = modalContext;

  if (userInput && passInput && isVisible(userInput) && isVisible(passInput)) {
    // Isi di dalam modal yang sedang terbuka menggunakan native setter + focus/input/change/blur
    userInput.focus();
    setNativeInputValue(userInput, username);
    userInput.blur();
    diagnosticLog('info', 'Mengisi field username TTD: OK');

    passInput.focus();
    setNativeInputValue(passInput, password);
    passInput.blur();
    diagnosticLog('info', 'Mengisi field password TTD: OK');
  } else if (canvas && isVisible(canvas)) {
    drawCanvasSignatureFallback(canvas);
    diagnosticLog('info', 'Menggambar TTD pada canvas modal: OK');
  }

  const saveSignBtn = await waitForCondition(() => {
    const btn = modal.querySelector('button.sign-btn#signStudent')
      || modal.querySelector('button.sign-btn[data-role="STUDENT"]')
      || modal.querySelector('button.sign-btn')
      || modal.querySelector('button[type="submit"], .btn-sign');
    if (!btn || btn.disabled || btn.hasAttribute('disabled')) return null;
    return btn;
  }, { timeout: 2500, interval: 80 });

  if (!saveSignBtn) {
    return {
      success: false,
      reason: 'save_button_disabled_or_missing',
      message: 'Tombol Simpan (button.sign-btn) tidak ditemukan atau tetap nonaktif.'
    };
  }

  diagnosticLog('info', 'Mengklik tombol Simpan TTD', {
    buttonId: saveSignBtn.id || null,
    dataRole: saveSignBtn.getAttribute('data-role') || null
  });
  saveSignBtn.click();

  const outcome = await waitForCondition(() => {
    const feedbacks = Array.from(modal.querySelectorAll('.invalid-feedback, .alert-danger, .text-danger'));
    const errorFeedback = feedbacks.find((el) => {
      const text = (el.textContent || '').trim();
      return text.length > 0 && (isVisible(el) || el.classList.contains('d-block'));
    });
    if (errorFeedback) {
      return { status: 'invalid', message: errorFeedback.textContent.trim() };
    }

    const panelFound = findStudentSignaturePanel();
    if (!isVisible(modal) || (panelFound && isStudentPanelSigned(panelFound.panel))) {
      return { status: 'saved' };
    }

    return null;
  }, { timeout: 10000, interval: 100 });

  // TTD sudah tersimpan tapi modal masih terbuka: tutup supaya tidak menghalangi proses berikutnya
  if (outcome?.status === 'saved' && isVisible(modal)) {
    modal.closest('.modal')?.querySelector('[data-dismiss="modal"], .close')?.click();
    await waitForCondition(() => !isVisible(modal), { timeout: 3000 });
  }

  if (!outcome) {
    return {
      success: false,
      reason: 'timeout',
      message: 'Modal tanda tangan tetap terbuka (timeout). Dihentikan tanpa retry agar akun tidak terkunci.'
    };
  }

  if (outcome.status === 'invalid') {
    return {
      success: false,
      reason: 'invalid_credentials',
      message: `Login TTD gagal: ${outcome.message}`
    };
  }

  // Verifikasi TTD benar-benar tersimpan di halaman (tunggu teks penanda pada #panel-signature-STUDENT)
  const verifiedSaved = await waitForCondition(() => {
    if (isPageLoading()) return false;
    const panelFound = findStudentSignaturePanel();
    if (panelFound) {
      return isStudentPanelSigned(panelFound.panel);
    }
    const afterState = getStudentSignatureState();
    return afterState.status === 'already_signed';
  }, { timeout: 8000, interval: 120 });

  diagnosticLog(verifiedSaved ? 'info' : 'warn', 'Verifikasi status TTD setelah simpan', {
    verifiedSaved: Boolean(verifiedSaved)
  });

  if (!verifiedSaved) {
    return {
      success: false,
      reason: 'verify_failed',
      message: 'Modal TTD tertutup tetapi teks "Telah ditandatangani secara digital" belum muncul di #panel-signature-STUDENT.'
    };
  }

  return { success: true };
}

async function jalankanWorkflowMingguan({
  speedMode = 'fast',
  task = 'daily',
  mode = 'single',
  autoSign = false,
  credentials = {},
  initialWeekIndex = 0,
  isResume = false
} = {}) {
  // Jika Auto TTD aktif, pastikan harian & mingguan dicek/diisi lengkap sebelum TTD
  const wantDaily = autoSign || task === 'daily' || task === 'both';
  const wantWeekly = autoSign || task === 'weekly' || task === 'both';
  const isAllWeeks = mode === 'all';
  const maxWeeks = isAllWeeks ? MAX_WEEKS_LIMIT : 1;
  const maxRetriesPerWeek = 3;

  diagnosticLog('info', isResume ? 'Melanjutkan workflow pengisian setelah reload' : 'Memulai workflow pengisian', {
    mode,
    task,
    speedMode,
    autoSign,
    wantDaily,
    wantWeekly,
    initialWeekIndex,
    maxWeeks
  });

  showFloatingWidget('Jurnal Helper', isResume ? 'Melanjutkan proses pengisian...' : 'Memulai proses pengisian...');
  if (!isResume) {
    notifyPopupToast(`Memulai (${mode === 'all' ? 'Semua Minggu' : '1 Minggu'} • ${task})`, 'success');
  }

  let weekIndex = initialWeekIndex;
  let signedWeeksCount = 0;

  try {
    while (weekIndex < maxWeeks && !stopProcess) {
      const weekNumber = weekIndex + 1;
      const contentReady = await waitForWeekContentReady({
        wantDaily,
        wantWeekly,
        wantSignature: autoSign,
        timeout: 12000
      });
      if (stopProcess) break;

      const detected = detectTotalWeeksLabel();
      const weekLabel = detected
        ? `Minggu ${detected.current}/${detected.total}`
        : `Minggu ${weekNumber}`;

      if (!contentReady) {
        throw new Error(`Konten ${weekLabel} gagal dimuat dalam batas waktu. Proses dihentikan agar tidak melewati minggu.`);
      }

      validateSelectedReligionMode('islam');

      diagnosticLog('info', 'Minggu aktif siap diproses', {
        weekLabel,
        weekNumber,
        dates: getDailyDatesKey() || null
      });

      notifyPopupProgress({
        title: autoSign ? 'Auto Isi & TTD' : 'Mengisi Jurnal...',
        subtitle: `${weekLabel} - Mengecek kelengkapan...`,
        weekLabel
      });
      updateFloatingWidget({
        title: weekLabel,
        subtitle: 'Mengecek kelengkapan jurnal...',
        progress: isAllWeeks ? Math.min(90, (weekNumber / (detected?.total || 12)) * 90) : 20
      });

      const initialSigState = getStudentSignatureState();
      const weekAlreadySigned = initialSigState.status === 'already_signed';

      let check = checkJournal({ checkDaily: wantDaily, checkWeekly: wantWeekly });
      const initialEmptyDaily = check.incompleteDailyCount;
      const initialEmptyWeekly = check.incompleteWeeklyCount;

      diagnosticLog('info', 'Hasil cek minggu', {
        weekLabel,
        weekAlreadySigned,
        ...check
      });

      if (wantDaily && wantWeekly && !check.hasDaily && !check.hasWeekly) {
        throw new Error('Tabel jurnal harian dan mingguan tidak ditemukan di halaman ini.');
      }
      if (wantDaily && !check.hasDaily && !wantWeekly) {
        throw new Error('Tabel jurnal harian tidak ditemukan di halaman ini.');
      }
      if (wantWeekly && !check.hasWeekly && !wantDaily) {
        throw new Error('Tabel jurnal mingguan tidak ditemukan di halaman ini.');
      }

      if (weekAlreadySigned && check.lockedEmptyDailyCount > 0) {
        throw new Error(
          `${weekLabel} sudah ditandatangani, tetapi ada ${check.lockedEmptyDailyCount} entri jurnal kosong yang tidak bisa diedit. Proses dihentikan tanpa menghapus atau membatalkan TTD.`
        );
      }

      // Cek hari Senin lebih dulu pada minggu yang belum TTD: jika Senin disabled, langsung stop
      if (!weekAlreadySigned && wantDaily) {
        const sortedDates = getSortedDailyDates();
        if (sortedDates.length > 0 && isDailyDateDisabled(sortedDates[0])) {
          const { dayName, formattedDate } = formatIndoDayAndDate(sortedDates[0]);
          throw new UnopenedDateStopError(
            `Berhenti: entri ${dayName}, ${formattedDate}, belum terbuka.`,
            { weekLabel, date: sortedDates[0], dayName }
          );
        }
      }

      let retry = 0;
      while (!check.isComplete && retry < maxRetriesPerWeek && !stopProcess) {
        retry++;
        if (wantDaily && check.hasDaily && check.incompleteDailyCount > 0) {
          notifyPopupProgress({
            subtitle: `${weekLabel} - Mengisi harian (${check.incompleteDailyCount})...`,
            weekLabel
          });
          updateFloatingWidget({
            title: weekLabel,
            subtitle: `Mengisi ${check.incompleteDailyCount} jurnal harian...`
          });
          await fillDaily(speedMode, { onlyIncomplete: true, deferSuccess: true, quietStop: true });
          diagnosticLog('info', 'Hasil isi harian selesai', { weekLabel, attempt: retry });
        }
        if (stopProcess) break;

        if (wantWeekly && check.hasWeekly && check.incompleteWeeklyCount > 0) {
          notifyPopupProgress({
            subtitle: `${weekLabel} - Mengisi mingguan (${check.incompleteWeeklyCount})...`,
            weekLabel
          });
          updateFloatingWidget({
            title: weekLabel,
            subtitle: `Mengisi ${check.incompleteWeeklyCount} jurnal mingguan...`
          });
          await fillWeekly(speedMode, { strict: true });
          diagnosticLog('info', 'Hasil isi mingguan selesai', { weekLabel, attempt: retry });
        }
        if (stopProcess) break;

        check = checkJournal({ checkDaily: wantDaily, checkWeekly: wantWeekly });
        diagnosticLog('info', 'Hasil verifikasi ulang minggu', { weekLabel, attempt: retry, ...check });
      }

      if (stopProcess) break;

      if (!check.isComplete) {
        if (weekAlreadySigned) {
          throw new Error(
            `${weekLabel} sudah ditandatangani, tetapi jurnal kosong tidak bisa diedit/dilengkapi (tersisa ${check.incompleteDailyCount} harian & ${check.incompleteWeeklyCount} mingguan). Proses dihentikan tanpa menghapus TTD.`
          );
        }
        throw new Error(
          `Gagal melengkapi ${weekLabel} setelah ${maxRetriesPerWeek} percobaan: tersisa ${check.incompleteDailyCount} harian & ${check.incompleteWeeklyCount} mingguan.`
        );
      }

      // Pastikan tidak ada hari yang belum terbuka (disabled) pada minggu yang belum TTD sebelum lanjut ke Auto TTD / Next Week
      if (!weekAlreadySigned && wantDaily) {
        const unopenedDate = findUnopenedDailyDate();
        if (unopenedDate) {
          const { dayName, formattedDate } = formatIndoDayAndDate(unopenedDate);
          throw new UnopenedDateStopError(
            `Berhenti: entri ${dayName}, ${formattedDate}, belum terbuka.`,
            { weekLabel, date: unopenedDate, dayName }
          );
        }
      }

      const filledDailyCount = Math.max(0, initialEmptyDaily - check.incompleteDailyCount);
      const filledWeeklyCount = Math.max(0, initialEmptyWeekly - check.incompleteWeeklyCount);
      diagnosticLog('info', 'Rekap pengisian entri minggu aktif', {
        weekLabel,
        filledDailyCount,
        filledWeeklyCount,
        totalFilled: filledDailyCount + filledWeeklyCount
      });

      // Langkah 3: Cek status TTD untuk minggu yang sedang dibuka SEBELUM pindah ke minggu berikutnya
      if (autoSign) {
        notifyPopupProgress({
          title: 'Auto Tanda Tangan',
          subtitle: `${weekLabel} - Memeriksa status TTD...`,
          weekLabel
        });
        updateFloatingWidget({
          title: `${weekLabel} • TTD`,
          subtitle: 'Memeriksa & memproses TTD...'
        });

        const preSignCheck = checkJournal({ checkDaily: true, checkWeekly: true });
        if (!preSignCheck.isComplete) {
          throw new Error(
            `TTD dibatalkan di ${weekLabel}: masih ada ${preSignCheck.incompleteDailyCount} harian dan ${preSignCheck.incompleteWeeklyCount} mingguan yang belum terisi.`
          );
        }

        const currentSigState = getStudentSignatureState();
        if (currentSigState.status === 'already_signed') {
          diagnosticLog('info', 'Status TTD minggu aktif: dilewati (sudah TTD)', {
            weekLabel,
            ttdAction: 'skipped'
          });
        } else {
          diagnosticLog('info', 'Status TTD minggu aktif: dijalankan', {
            weekLabel,
            ttdAction: 'executed'
          });
          const signResult = await signJournal(credentials);
          if (!signResult.success) {
            throw new Error(`${weekLabel}: ${signResult.message || 'Gagal menyimpan tanda tangan.'}`);
          }

          if (signResult.alreadySigned) {
            diagnosticLog('info', 'Status TTD minggu aktif: dilewati (sudah TTD)', {
              weekLabel,
              ttdAction: 'skipped'
            });
          } else {
            signedWeeksCount++;
            diagnosticLog('info', 'TTD siswa berhasil disimpan pada minggu aktif', {
              weekLabel,
              ttdAction: 'saved',
              signedWeeksCount
            });
            notifyPopupToast(`${weekLabel} • TTD tersimpan!`, 'success');
          }
        }
      }

      // Mode "single": kerjakan hanya minggu yang sedang dibuka, TANPA klik #next-week
      if (!isAllWeeks) {
        diagnosticLog('info', 'Mode single selesai tanpa pindah minggu', { weekLabel });
        break;
      }

      if (weekIndex + 1 >= maxWeeks) {
        diagnosticLog('info', 'Batas maksimal minggu tercapai', { maxWeeks, weekNumber });
        break;
      }

      notifyPopupToast(`${weekLabel} selesai • Pindah minggu...`, 'success');
      notifyPopupProgress({
        subtitle: `${weekLabel} selesai • Pindah minggu...`,
        weekLabel
      });
      updateFloatingWidget({ title: weekLabel, subtitle: 'Berpindah ke minggu selanjutnya...' });

      const nav = await goNextWeek({
        wantDaily,
        wantWeekly,
        wantSignature: autoSign,
        persistState: {
          active: true,
          action: 'mulai_pengisian',
          speedMode,
          task,
          mode,
          autoSign,
          credentials,
          weekIndex: weekIndex + 1,
          maxWeeks,
          startedAt: Date.now()
        }
      });

      if (!nav.moved) {
        diagnosticLog('info', 'Berhenti pindah minggu', { reason: nav.reason, weekNumber });
        break;
      }

      weekIndex++;
    }
  } finally {
    await clearWorkflowState();
  }

  if (stopProcess) {
    finishFloatingWidget(false, 'Proses dibatalkan', 1200);
    notifyPopupToast('Proses dihentikan', 'warning');
    showNeoAlert('Proses dihentikan oleh pengguna.', 'error');
    return;
  }

  if (autoSign) {
    playCompletionSound();
    finishFloatingWidget(true, 'Jurnal lengkap & TTD berhasil!');
    notifyPopupToast('Semua minggu lengkap & TTD tersimpan!', 'success');
    showNeoAlert('Semua jurnal lengkap dan tanda tangan siswa berhasil disimpan!', 'success');
    return;
  }

  playCompletionSound();
  finishFloatingWidget(true, 'Pengisian jurnal selesai!');
  notifyPopupToast('Jurnal lengkap!', 'success');
  showNeoAlert('Jurnal selesai diisi dan diverifikasi.', 'success');
}

async function resumePendingWorkflowIfAny() {
  const state = await loadWorkflowState();
  if (!state || !state.active) return;

  const isExpired = !state.updatedAt || (Date.now() - state.updatedAt > 5 * 60 * 1000);
  if (isExpired) {
    await clearWorkflowState();
    return;
  }

  await clearWorkflowState();
  startDiagnosticRun('resume_pengisian');
  let outcome = 'completed';

  try {
    stopProcess = false;
    if (state.religionMode === 'kristen') {
      const religionCfg = await new Promise((resolve) => {
        chrome.storage.local.get(['christianSettings'], (res) => resolve(res || {}));
      });
      await jalankanWorkflowKristen({
        speedMode: state.speedMode || 'fast',
        task: state.task || 'daily',
        mode: state.mode || 'all',
        autoSign: state.autoSign === true,
        credentials: state.credentials || {},
        initialWeekIndex: Number(state.weekIndex) || 0,
        isResume: true,
        christianSettings: religionCfg.christianSettings || { daily: {}, weekly: {} }
      });
    } else {
      await jalankanWorkflowMingguan({
        speedMode: state.speedMode || 'fast',
        task: state.task || 'daily',
        mode: state.mode || 'all',
        autoSign: state.autoSign === true,
        credentials: state.credentials || {},
        initialWeekIndex: Number(state.weekIndex) || 0,
        isResume: true
      });
    }
  } catch (error) {
    if (error && error.name === 'UnopenedDateStopError') {
      outcome = 'stopped_unopened_date';
      const stopMessage = error.message;
      await clearWorkflowState();
      diagnosticLog('warn', 'Otomatisasi dihentikan karena tanggal belum terbuka', {
        message: stopMessage,
        ...(error.details || {})
      });
      notifyPopupToast(stopMessage, 'warning');
      finishFloatingWidget(false, stopMessage, 5000);
      showNeoAlert(stopMessage, 'warning');
      return;
    }
    outcome = 'failed';
    const errorMessage = error && error.message ? error.message : String(error);
    diagnosticLog('error', 'Gagal melanjutkan workflow setelah reload', { message: errorMessage });
    notifyPopupToast(errorMessage, 'error');
    finishFloatingWidget(false, errorMessage, 5000);
    showNeoAlert(errorMessage || 'Terjadi error saat melanjutkan proses.', 'error');
  } finally {
    if (outcome !== 'failed' && stopProcess) outcome = 'stopped';
    finishDiagnosticRun(outcome);
    try {
      chrome.runtime.sendMessage({ action: 'proses_selesai' }, () => void chrome.runtime.lastError);
    } catch (e) {
      // Abaikan jika popup tidak terbuka
    }
  }
}

void resumePendingWorkflowIfAny();


// ============================================================================
// MODE AGAMA KRISTEN (TERPISAH DARI MODE AGAMA LAIN)
// ============================================================================

const CHRISTIAN_DAILY_HABIT_MAP = [
  {
    key: 'renunganPagi',
    deadableId: 'dcd1d6b6-99ea-4db4-9d6a-fe31100f5f5a',
    aspect: 'SPIRIT',
    label: 'Renungan Pagi dan Doa Bersama',
    match: (t) => t.includes('renungan pagi') || t.includes('doa bersama')
  },
  {
    key: 'doaSiang',
    deadableId: '1bc754fb-db53-4f5c-82c8-b4480a8a40c0',
    aspect: 'SPIRIT',
    label: 'Melakukan doa siang hari pribadi',
    match: (t) => t.includes('doa siang')
  },
  {
    key: 'doaAlkitab',
    deadableId: '7e03c93b-ec60-4125-8872-7a28248d7d54',
    aspect: 'SPIRIT',
    label: 'Melakukan doa dan pembacaan Alkitab',
    match: (t) => t.includes('pembacaan alkitab') || t.includes('alkitab')
  },
  {
    key: 'tidur',
    deadableId: 'e113d723-2954-47a2-9b76-fcddcb32bf7f',
    aspect: 'BODY',
    label: 'Tidur sebelum pukul 22.00',
    match: (t) => t.includes('tidur')
  },
  {
    key: 'bangun',
    deadableId: 'a82dc384-5438-4c6e-990e-eed2e8648514',
    aspect: 'BODY',
    label: 'Bangun Sebelum Pukul 05.00',
    match: (t) => t.includes('bangun')
  },
  {
    key: 'makanSeimbang',
    deadableId: '20fa6aa2-3a61-40a5-8973-1a4b74ef5bac',
    aspect: 'BODY',
    label: 'Makan gizi seimbang (termasuk sayur dan buah)',
    match: (t) => t.includes('makan') && t.includes('gizi')
  },
  {
    key: 'minumAir',
    deadableId: 'd39c21c0-cd23-4211-b5be-ee027b4b377d',
    aspect: 'BODY',
    label: 'Minum Air Putih 1,5--2L Sehari',
    match: (t) => t.includes('minum air')
  },
  {
    key: 'grooming',
    deadableId: '285f4601-afd6-4220-a2e0-d5a814c6ca7c',
    aspect: 'BODY',
    label: 'Grooming Diri',
    match: (t) => t.includes('grooming')
  },
  {
    key: 'berbincangKeluarga',
    deadableId: '2a21a879-dcff-4f98-82f5-79994e775d80',
    aspect: 'CITIZENSHIP',
    label: 'Berbincang dengan Anggota Keluarga',
    match: (t) => t.includes('berbincang') || t.includes('keluarga')
  }
];

const CHRISTIAN_WEEKLY_HABIT_MAP = [
  {
    key: 'ibadahGereja',
    habitId: '3259c7fd-6b4d-4b40-aea3-b5380f23ae1b',
    label: 'Mengikuti ibadah di gereja',
    match: (t) => t.includes('ibadah di gereja')
  },
  {
    key: 'catatanKhotbah',
    habitId: '5f7a8031-e6a8-4320-8a8c-2421cf5075a2',
    label: 'Mencatat intisari khotbah',
    match: (t) => t.includes('catatan khotbah') || t.includes('khotbah')
  },
  {
    key: 'aktivitasFisik',
    habitId: '33396f2a-97f1-4f13-8b1e-27b8cd66ab6c',
    label: 'Aktivitas Fisik (min. 15 menit)',
    match: (t) => t.includes('aktivitas fisik')
  },
  {
    key: 'kukuTelingaBercukur',
    habitId: 'e66a5f41-9619-481d-a023-38a4a2ef46a8',
    label: 'Kuku, Telinga, dan Bercukur',
    match: (t) => t.includes('kuku') || t.includes('telinga') || t.includes('bercukur')
  },
  {
    key: 'mencuciBaju',
    habitId: '90c20cba-34bc-47f8-9978-0debd400fdaa',
    label: 'Mencuci Baju',
    match: (t) => t.includes('mencuci baju')
  },
  {
    key: 'membantuMemasak',
    habitId: '5b96d786-21c4-4ad9-b97b-402cb768374a',
    label: 'Membantu Memasak',
    match: (t) => t.includes('membantu memasak') || t.includes('memasak')
  },
  {
    key: 'membersihkanRumah',
    habitId: '56da8df9-b4c7-4564-aa77-b4a5c9c01bb1',
    label: 'Membersihkan Rumah',
    match: (t) => t.includes('membersihkan rumah')
  }
];

function getTodayLocalIsoDate() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getChristianDailyRoot() {
  const desktop = document.querySelector('#render-habituation');
  if (desktop && isVisible(desktop) && desktop.querySelector('td.column-daily-habit[data-date]')) {
    return { root: desktop, layout: 'desktop' };
  }
  const mobile = document.querySelector('#render-habit-daily-mobile, #render-habituation-mobile');
  if (mobile && isVisible(mobile) && mobile.querySelector('[data-date]')) {
    return { root: mobile, layout: 'mobile' };
  }
  if (desktop && desktop.querySelector('td.column-daily-habit[data-date]')) {
    return { root: desktop, layout: 'desktop-hidden-fallback' };
  }
  return { root: null, layout: 'none' };
}

function getChristianWeeklyRoot() {
  const desktop = document.querySelector('#render-habituation-weekly');
  if (desktop && isVisible(desktop)) {
    return { root: desktop, layout: 'desktop' };
  }
  const mobile = document.querySelector('#render-habit-weekly-mobile');
  if (mobile && isVisible(mobile)) {
    return { root: mobile, layout: 'mobile' };
  }
  if (desktop) return { root: desktop, layout: 'desktop-hidden-fallback' };
  if (mobile) return { root: mobile, layout: 'mobile-hidden-fallback' };
  return { root: null, layout: 'none' };
}

function detectJournalReligionFromPage() {
  const dailyContainer = document.querySelector('#render-habituation') || getChristianDailyRoot().root;
  const weeklyContainer = document.querySelector('#render-habituation-weekly') || getChristianWeeklyRoot().root;

  if (!dailyContainer && !weeklyContainer) {
    return { detected: 'unknown', reason: 'Tabel #render-habituation dan #render-habituation-weekly tidak ditemukan.' };
  }

  const dailyText = (dailyContainer ? dailyContainer.textContent : '').replace(/\s+/g, ' ').trim().toLowerCase();
  const weeklyText = (weeklyContainer ? weeklyContainer.textContent : '').replace(/\s+/g, ' ').trim().toLowerCase();
  const combinedText = `${dailyText} ${weeklyText}`;

  const hasChristian = combinedText.includes('alkitab') || combinedText.includes('ibadah di gereja');
  const hasIslam = ['salat', 'shalat', 'sholat', "al-qur'an", 'al-quran'].some((term) => combinedText.includes(term));

  if (hasChristian && hasIslam) {
    return { detected: 'ambiguous', reason: 'Halaman memuat penanda jurnal Islam dan Kristen sekaligus.' };
  }
  if (hasChristian) {
    return { detected: 'kristen', reason: 'Terdeteksi penanda jurnal Kristen ("Alkitab" / "ibadah di gereja").' };
  }
  if (hasIslam) {
    return { detected: 'islam', reason: 'Terdeteksi penanda jurnal Islam ("Salat" / "Sholat" / "Al-Qur\'an").' };
  }
  return { detected: 'unknown', reason: 'Tidak ditemukan penanda agama Islam maupun Kristen pada #render-habituation dan #render-habituation-weekly.' };
}

function validateSelectedReligionMode(selectedMode) {
  const mode = selectedMode === 'kristen' ? 'kristen' : 'islam';
  const modeLabel = mode === 'kristen' ? 'Kristen' : 'Islam';
  const detection = detectJournalReligionFromPage();

  if (detection.detected === 'ambiguous') {
    throw new Error(`Validasi agama gagal: ${detection.reason}`);
  }
  if (detection.detected === 'unknown') {
    throw new Error(`Validasi agama gagal: ${detection.reason}`);
  }
  if (detection.detected !== mode) {
    const detectedLabel = detection.detected === 'kristen' ? 'Kristen' : 'Islam';
    throw new Error(`Mode ${modeLabel} tidak sesuai dengan jurnal ${detectedLabel} di halaman ini.`);
  }

  diagnosticLog('info', 'Validasi kesesuaian mode agama berhasil', {
    selectedMode: mode,
    detected: detection.detected
  });
}

function validateChristianReligionMode() {
  validateSelectedReligionMode('kristen');
}

function createChristianSummary() {
  return { succeeded: [], skipped: [], failed: [] };
}

function formatChristianSummary(summary) {
  if (!summary) return 'Ringkasan: 0 berhasil, 0 dilewati, 0 gagal.';
  const ok = summary.succeeded.length;
  const skip = summary.skipped.length;
  const fail = summary.failed.length;
  const failDetail = fail > 0
    ? ` | Gagal: ${summary.failed.map((f) => `${f.habit} (${f.date || 'mingguan'}): ${f.reason}`).join('; ')}`
    : '';
  return `Ringkasan: ${ok} berhasil, ${skip} dilewati, ${fail} gagal.${failDetail}`;
}

function normalizeChristianText(text) {
  return (text || '').replace(/\s+/g, ' ').trim().toLowerCase();
}

function getChristianDailyHabitName(cell) {
  const tr = cell ? cell.closest('tr') : null;
  if (!tr) return '';
  const td = tr.querySelector('td');
  return (td ? td.textContent : '').replace(/\s+/g, ' ').trim();
}

function matchChristianDailyHabitByCell(cell) {
  if (!cell) return null;
  const deadableId = (cell.getAttribute('data-deadableid') || '').trim().toLowerCase();
  const name = getChristianDailyHabitName(cell);
  const known = CHRISTIAN_DAILY_HABIT_MAP.find((item) => item.deadableId === deadableId)
    || CHRISTIAN_DAILY_HABIT_MAP.find((item) => item.match(name.toLowerCase()));
  if (known) return known;
  return deadableId ? { key: deadableId, deadableId, label: name || deadableId, isNew: true } : null;
}

function matchChristianWeeklyHabit(habitId, habitName) {
  const idLower = (habitId || '').trim().toLowerCase();
  if (idLower) {
    const byId = CHRISTIAN_WEEKLY_HABIT_MAP.find((item) => item.habitId === idLower);
    if (byId) return byId;
  }
  const lower = (habitName || '').toLowerCase();
  return CHRISTIAN_WEEKLY_HABIT_MAP.find((item) => item.match(lower)) || null;
}

function getChristianCellDisplayCaptionText(cell) {
  if (!cell) return '';
  const read = (selector) =>
    (cell.querySelector(selector)?.textContent || '').replace(/\s+/g, ' ').trim();

  const captionText = read('.caption');
  if (captionText) return captionText;

  // Sama seperti mode Islam: isian bisa tampil di tombol dropdown
  const buttonText = read('.button-dropdown-caption');
  if (buttonText && !/^(isi|pilih|belum)\b/i.test(buttonText)) return buttonText;

  const clone = cell.cloneNode(true);
  clone.querySelectorAll('.dropdown, .dropdown-menu, .loading-habit, .spinner-border').forEach((el) => el.remove());
  return (clone.textContent || '').replace(/\s+/g, ' ').trim();
}

function getChristianCellButtonCaptionText(cell) {
  if (!cell) return '';
  const el = cell.querySelector('.button-dropdown-caption') || cell.querySelector('.dropdown [data-toggle="dropdown"]');
  return (el ? el.textContent : '').replace(/\s+/g, ' ').trim();
}

function isChristianDailyCellEmpty(cell) {
  if (!cell) return false;
  const text = normalizeChristianText(getChristianCellDisplayCaptionText(cell));
  return !text || /^(isi|pilih|belum|-|\+|…|\.{3})$/i.test(text);
}

function isChristianHabitLoadingVisible() {
  const loadingEls = Array.from(document.querySelectorAll('.loading-habit, .spinner-border, .loading, [aria-busy="true"]'));
  return loadingEls.some((el) => !el.classList.contains('d-none') && isVisible(el));
}

function getVisiblePageErrorText() {
  const errSelectors = '.swal2-popup .swal2-html-container, .swal2-popup .swal2-title, .alert-danger, .toast-error, .iziToast-message';
  const visible = Array.from(document.querySelectorAll(errSelectors)).filter((el) => isVisible(el));
  return visible
    .map((el) => (el.textContent || '').replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .join(' | ');
}

function findVisibleDailyEditButton(date, dailyRoot) {
  if (!date) return null;
  const selector = `.daily-habit-edit-button[data-date="${date}"]`;
  const candidates = [];
  if (dailyRoot) {
    candidates.push(...Array.from(dailyRoot.querySelectorAll(selector)));
  }
  for (const el of document.querySelectorAll(selector)) {
    if (!candidates.includes(el)) candidates.push(el);
  }
  return candidates.find((el) => isVisible(el)) || candidates[0] || null;
}

function findDailySaveButtonForDate(date, dailyRoot) {
  if (!date) return null;
  const selector = `.daily-habit-edit-button[data-date="${date}"]`;
  const editBtns = [];
  if (dailyRoot) {
    editBtns.push(...Array.from(dailyRoot.querySelectorAll(selector)));
  }
  for (const el of document.querySelectorAll(selector)) {
    if (!editBtns.includes(el)) editBtns.push(el);
  }
  const candidates = [];
  for (const btn of editBtns) {
    const th = btn.closest('th');
    const saveBtn = th ? th.querySelector('.daily-habit-save-button') : null;
    if (saveBtn && !candidates.includes(saveBtn)) {
      candidates.push(saveBtn);
    }
  }
  return candidates.find((el) => !el.classList.contains('d-none') && isVisible(el)) || candidates[0] || null;
}

function findChristianDailyCell(date, habit) {
  if (habit && habit.deadableId) {
    const docById = Array.from(
      document.querySelectorAll(`#render-habituation td.column-daily-habit[data-deadableid="${habit.deadableId}"][data-date="${date}"]`)
    );
    const visibleDocById = docById.find((c) => isVisible(c));
    if (visibleDocById) return visibleDocById;
    if (docById.length > 0) return docById[0];
  }

  const { root: dailyRoot } = getChristianDailyRoot();
  const searchRoot = dailyRoot || document;
  const cells = Array.from(searchRoot.querySelectorAll(`td.column-daily-habit[data-date="${date}"]`));
  const visibleCells = cells.filter((c) => isVisible(c));
  const pool = visibleCells.length > 0 ? visibleCells : cells;
  return pool.find((cell) => {
    const matched = matchChristianDailyHabitByCell(cell);
    return matched && habit && matched.key === habit.key;
  }) || null;
}

function isChristianDateUnopened(date, dailyRoot) {
  if (!date) return true;
  if (date > getTodayLocalIsoDate()) return true;

  const editBtn = findVisibleDailyEditButton(date, dailyRoot);
  if (!editBtn || isElementDisabled(editBtn)) return true;

  const cells = Array.from(dailyRoot.querySelectorAll(`td.column-daily-habit[data-date="${date}"]`));
  if (cells.length > 0 && cells.every(isDailyCellLocked)) return true;

  return false;
}

async function fillChristianDailyWeek(christianSettings, { weekLabel, weekAlreadySigned, summary }) {
  const activeSummary = summary || createChristianSummary();
  const initialRootInfo = getChristianDailyRoot();
  if (!initialRootInfo.root) {
    throw new Error('Tabel jurnal harian (#render-habituation) tidak ditemukan.');
  }

  const allCells = Array.from(initialRootInfo.root.querySelectorAll('td.column-daily-habit[data-date]'));
  const dates = [...new Set(allCells.map((c) => c.getAttribute('data-date')).filter(Boolean))]
    .sort((a, b) => a.localeCompare(b));

  if (dates.length === 0) {
    throw new Error('Tidak ada kolom tanggal jurnal harian pada minggu ini.');
  }

  const rules = await getCustomRules();
  const allowedDays = rules.dailyDays.map(Number);

  diagnosticLog('info', 'Memeriksa jurnal harian (Kristen)', {
    weekLabel,
    layout: initialRootInfo.layout,
    dates,
    allowedDays,
    checkOnlyIncomplete
  });

  const firstDayOfWeek = new Date(`${dates[0]}T00:00:00Z`).getUTCDay();
  if (!weekAlreadySigned && (checkOnlyIncomplete || allowedDays.includes(firstDayOfWeek)) && isChristianDateUnopened(dates[0], initialRootInfo.root)) {
    const { dayName, formattedDate } = formatIndoDayAndDate(dates[0]);
    throw new UnopenedDateStopError(
      `Berhenti: entri ${dayName}, ${formattedDate}, belum terbuka.`,
      { weekLabel, date: dates[0], dayName }
    );
  }

  const dailyAnswers = (christianSettings && christianSettings.daily) || {};
  let totalFilled = 0;

  for (let d = 0; d < dates.length; d++) {
    if (stopProcess) break;
    const date = dates[d];
    const dayOfWeek = new Date(`${date}T00:00:00Z`).getUTCDay();
    if (!checkOnlyIncomplete && !allowedDays.includes(dayOfWeek)) {
      activeSummary.skipped.push({
        type: 'harian',
        habit: 'Semua aktivitas',
        date,
        reason: 'Hari tidak dipilih di Kustomisasi Aturan'
      });
      diagnosticLog('info', 'Tanggal dilewati karena filter hari (ruleDailyDays)', {
        weekLabel,
        date,
        dayOfWeek,
        allowedDays
      });
      continue;
    }

    const { root: dailyRoot } = getChristianDailyRoot();
    if (!dailyRoot) {
      activeSummary.failed.push({ type: 'harian', habit: 'Tabel Harian', date, reason: '#render-habituation tidak ditemukan' });
      throw new Error(`Tabel #render-habituation hilang pada ${date}. ${formatChristianSummary(activeSummary)}`);
    }

    const cellsForDay = Array.from(dailyRoot.querySelectorAll(`td.column-daily-habit[data-date="${date}"]`));

    if (isChristianDateUnopened(date, dailyRoot)) {
      const hasEmpty = cellsForDay.some(isChristianDailyCellEmpty);
      if (!weekAlreadySigned || hasEmpty) {
        const { dayName, formattedDate } = formatIndoDayAndDate(date);
        throw new UnopenedDateStopError(
          `Berhenti: entri ${dayName}, ${formattedDate}, belum terbuka.`,
          { weekLabel, date, dayName }
        );
      }
      activeSummary.skipped.push({ type: 'harian', habit: 'Semua aktivitas', date, reason: 'Tanggal sudah TTD & terisi lengkap' });
      continue;
    }

    const plannedHabits = [];
    for (const cell of cellsForDay) {
      const habit = matchChristianDailyHabitByCell(cell);
      const habitLabel = habit ? habit.label : (getChristianDailyHabitName(cell) || 'tidak diketahui');

      if (isDailyCellLocked(cell)) {
        activeSummary.skipped.push({ type: 'harian', habit: habitLabel, date, reason: 'Sel terkunci' });
        continue;
      }
      if (!isChristianDailyCellEmpty(cell)) {
        activeSummary.skipped.push({ type: 'harian', habit: habitLabel, date, reason: 'Sudah terisi' });
        continue;
      }
      if (!habit) {
        const reason = `Aktivitas "${habitLabel}" belum dikenali (data-deadableid: ${cell.getAttribute('data-deadableid') || '-'})`;
        activeSummary.failed.push({ type: 'harian', habit: habitLabel, date, reason });
        throw new Error(`${reason} pada ${date}. ${formatChristianSummary(activeSummary)}`);
      }
      const answer = (dailyAnswers[habit.key] || (habit.isNew ? 'Melaksanakan' : '')).trim();
      if (!answer) {
        const reason = `Pengaturan jawaban untuk "${habit.label}" belum diisi`;
        activeSummary.failed.push({ type: 'harian', habit: habit.label, date, reason });
        throw new Error(`${reason}. Silakan atur di Pengaturan -> tab Kristen. ${formatChristianSummary(activeSummary)}`);
      }
      plannedHabits.push({ habit, answer });
    }

    if (plannedHabits.length === 0) {
      diagnosticLog('info', 'Semua sel tanggal sudah terisi/dilewati', { weekLabel, date });
      continue;
    }

    const editBtn = findVisibleDailyEditButton(date, dailyRoot);
    if (!editBtn || isElementDisabled(editBtn)) {
      const { dayName, formattedDate } = formatIndoDayAndDate(date);
      throw new UnopenedDateStopError(
        `Berhenti: entri ${dayName}, ${formattedDate}, belum terbuka.`,
        { weekLabel, date, dayName }
      );
    }

    // Masuk mode edit tanggal dengan klik tombol pensil dan tunggu tombol Simpan tampil
    editBtn.click();
    const saveReady = await waitForCondition(() => {
      const { root: liveRoot } = getChristianDailyRoot();
      const saveBtn = findDailySaveButtonForDate(date, liveRoot);
      return saveBtn && !saveBtn.classList.contains('d-none') && isVisible(saveBtn) ? saveBtn : null;
    }, { timeout: 4000, interval: 60 });

    if (!saveReady) {
      const reason = 'Mode edit tidak aktif (tombol Simpan tidak muncul setelah klik pensil)';
      activeSummary.failed.push({ type: 'harian', habit: 'Mode Edit Tanggal', date, reason });
      throw new Error(`${reason} pada ${date}. ${formatChristianSummary(activeSummary)}`);
    }

    const selectedForDate = [];

    for (const { habit, answer } of plannedHabits) {
      if (stopProcess) break;

      const freshCell = findChristianDailyCell(date, habit);
      if (!freshCell) {
        const reason = 'Sel tidak ditemukan di DOM setelah masuk mode edit';
        activeSummary.failed.push({ type: 'harian', habit: habit.label, date, reason });
        throw new Error(`${habit.label} (${date}): ${reason}. ${formatChristianSummary(activeSummary)}`);
      }

      if (!isChristianDailyCellEmpty(freshCell)) {
        activeSummary.skipped.push({ type: 'harian', habit: habit.label, date, reason: 'Sudah terisi' });
        continue;
      }

      // Cek .dropdown: jika masih d-none atau tidak ada, lewati (jangan dipaksa tampil)
      const dropdownEl = freshCell.querySelector('.dropdown');
      if (!dropdownEl || dropdownEl.classList.contains('d-none')) {
        activeSummary.skipped.push({ type: 'harian', habit: habit.label, date, reason: 'Dropdown masih d-none' });
        diagnosticLog('info', 'Sel dilewati karena .dropdown masih d-none', { weekLabel, date, habit: habit.label });
        continue;
      }

      const trigger = dropdownEl.querySelector('[data-toggle="dropdown"]');
      if (!trigger) {
        const reason = 'Pemicu [data-toggle="dropdown"] tidak ditemukan di dalam .dropdown';
        activeSummary.failed.push({ type: 'harian', habit: habit.label, date, reason });
        throw new Error(`${habit.label} (${date}): ${reason}. ${formatChristianSummary(activeSummary)}`);
      }

      trigger.click();

      const optionEls = await waitForCondition(() => {
        const currentCell = findChristianDailyCell(date, habit);
        if (!currentCell) return null;
        const localItems = Array.from(
          currentCell.querySelectorAll('.dropdown-menu .dropdown-item-edit-habit')
        ).filter((el) => isVisible(el));
        if (localItems.length > 0) return localItems;

        const openItems = Array.from(
          document.querySelectorAll('.dropdown-menu.show .dropdown-item-edit-habit')
        ).filter((el) => isVisible(el));
        return openItems.length > 0 ? openItems : null;
      }, { timeout: 3000, interval: 50 });

      if (!optionEls || optionEls.length === 0) {
        const reason = 'Item .dropdown-item-edit-habit tidak muncul setelah klik dropdown';
        activeSummary.failed.push({ type: 'harian', habit: habit.label, date, reason });
        throw new Error(`${habit.label} (${date}): ${reason}. ${formatChristianSummary(activeSummary)}`);
      }

      const normalizedAnswer = normalizeChristianText(answer);
      const targetOpt = optionEls.find((el) => normalizeChristianText(el.textContent) === normalizedAnswer);
      if (!targetOpt && habit.isNew) {
        trigger.click(); // tutup dropdown
        activeSummary.skipped.push({ type: 'harian', habit: habit.label, date, reason: 'Opsi aktivitas baru tidak dikenali' });
        diagnosticLog('warn', 'Aktivitas baru dilewati', { date, habit: habit.label });
        continue;
      }

      targetOpt.click();

      // Tunggu teks .button-dropdown-caption berubah sesuai pilihan dan menu menutup
      const optionApplied = await waitForCondition(() => {
        const currentCell = findChristianDailyCell(date, habit);
        if (!currentCell) return false;
        const btnText = normalizeChristianText(getChristianCellButtonCaptionText(currentCell));
        const openMenu = currentCell.querySelector('.dropdown-menu.show');
        return btnText === normalizedAnswer && (!openMenu || !isVisible(openMenu));
      }, { timeout: 2500, interval: 50 });

      if (!optionApplied) {
        const currentCell = findChristianDailyCell(date, habit);
        const actualText = getChristianCellButtonCaptionText(currentCell);
        const reason = `Pilihan "${answer}" tidak terdaftar pada tombol sel (teks saat ini: "${actualText || '-'}")`;
        activeSummary.failed.push({ type: 'harian', habit: habit.label, date, reason });
        throw new Error(`${habit.label} (${date}): ${reason}. ${formatChristianSummary(activeSummary)}`);
      }

      selectedForDate.push({ habit, answer });
    }

    if (stopProcess) break;

    if (selectedForDate.length === 0) {
      diagnosticLog('info', 'Tidak ada sel yang perlu disimpan pada tanggal ini', { weekLabel, date });
      continue;
    }

    const { root: rootBeforeSave } = getChristianDailyRoot();
    const daySaveBtn = findDailySaveButtonForDate(date, rootBeforeSave);
    if (!daySaveBtn || daySaveBtn.classList.contains('d-none') || !isVisible(daySaveBtn)) {
      const reason = 'Tombol Simpan (.daily-habit-save-button) tidak ditemukan atau masih tersembunyi';
      activeSummary.failed.push({ type: 'harian', habit: 'Simpan Tanggal', date, reason });
      throw new Error(`${reason} pada ${date}. ${formatChristianSummary(activeSummary)}`);
    }

    const beforeSaveHtml = selectedForDate.map(({ habit }) => {
      const freshCell = findChristianDailyCell(date, habit);
      return {
        habit: habit.label,
        deadableId: habit.deadableId,
        outerHTML: freshCell ? freshCell.outerHTML : '(tidak ditemukan di DOM)'
      };
    });
    diagnosticLog('info', 'HTML sel sebelum Simpan (Kristen)', { weekLabel, date, cells: beforeSaveHtml });

    daySaveBtn.click();

    // Tahap 1 pasca-Simpan: tunggu loading/spinner hilang & tombol Simpan kembali tertutup
    const saveFinished = await waitForCondition(() => {
      if (isPageLoading() || isChristianHabitLoadingVisible()) return false;
      const { root: liveRoot } = getChristianDailyRoot();
      if (!liveRoot) return false;
      const liveSaveBtn = findDailySaveButtonForDate(date, liveRoot);
      return !liveSaveBtn || liveSaveBtn.classList.contains('d-none') || !isVisible(liveSaveBtn);
    }, { timeout: 15000, interval: 100 });

    // Tahap 2 pasca-Simpan: query ulang tiap sel dari document dan pastikan indikator terisi muncul
    const cellsVerified = saveFinished ? await waitForCondition(() => {
      return selectedForDate.every(({ habit }) => {
        const freshCell = findChristianDailyCell(date, habit);
        return freshCell && !isChristianDailyCellEmpty(freshCell);
      });
    }, { timeout: 5000, interval: 100 }) : false;

    if (!saveFinished || !cellsVerified) {
      const pageError = getVisiblePageErrorText();
      const afterTimeoutHtml = selectedForDate.map(({ habit }) => {
        const freshCell = findChristianDailyCell(date, habit);
        return {
          habit: habit.label,
          deadableId: habit.deadableId,
          displayText: getChristianCellDisplayCaptionText(freshCell),
          isEmpty: !freshCell || isChristianDailyCellEmpty(freshCell),
          outerHTML: freshCell ? freshCell.outerHTML : '(tidak ditemukan di DOM)'
        };
      });
      diagnosticLog('error', 'HTML sel sesudah timeout Simpan (Kristen)', {
        weekLabel,
        date,
        saveFinished: Boolean(saveFinished),
        cellsVerified: Boolean(cellsVerified),
        loadingActive: isPageLoading() || isChristianHabitLoadingVisible(),
        pageError: pageError || null,
        cells: afterTimeoutHtml
      });

      for (const { habit } of selectedForDate) {
        const freshCell = findChristianDailyCell(date, habit);
        if (!freshCell || isChristianDailyCellEmpty(freshCell)) {
          activeSummary.failed.push({
            type: 'harian',
            habit: habit.label,
            date,
            reason: pageError
              ? `Gagal simpan (${pageError})`
              : (!saveFinished ? 'Proses simpan/loading belum selesai (timeout)' : 'Sel masih kosong setelah Simpan')
          });
        } else {
          activeSummary.succeeded.push({
            type: 'harian',
            habit: habit.label,
            date,
            value: getChristianCellDisplayCaptionText(freshCell)
          });
        }
      }
      throw new Error(`Gagal menyimpan jurnal harian pada ${date}. ${formatChristianSummary(activeSummary)}`);
    }

    for (const { habit, answer } of selectedForDate) {
      activeSummary.succeeded.push({ type: 'harian', habit: habit.label, date, value: answer });
      totalFilled++;
    }

    diagnosticLog('info', 'Jurnal harian tanggal tersimpan (Kristen)', {
      weekLabel,
      date,
      filledCount: selectedForDate.length
    });
  }

  return totalFilled;
}

async function fillChristianWeeklyWeek(christianSettings, { weekLabel, summary }) {
  const activeSummary = summary || createChristianSummary();
  const weeklyAnswers = (christianSettings && christianSettings.weekly) || {};
  let safetyCounter = 0;
  const maxItems = 20;
  let totalFilled = 0;

  while (!stopProcess && safetyCounter < maxItems) {
    const { root: weeklyRoot } = getChristianWeeklyRoot();
    if (!weeklyRoot) {
      throw new Error('Tabel jurnal mingguan (#render-habituation-weekly) tidak ditemukan.');
    }

    const links = Array.from(weeklyRoot.querySelectorAll('a.habit-weekly')).filter(
      (a) => isVisible(a) && /isi\s*jurnal/i.test(a.textContent || '')
    );

    if (links.length === 0) {
      diagnosticLog('info', 'Tidak ada a.habit-weekly tersisa (Kristen)', { weekLabel });
      break;
    }

    const link = links[0];
    const row = link.closest('tr[data-habit-id], [data-habit-id]');
    const habitId = (link.getAttribute('data-habit-id') || (row && row.getAttribute('data-habit-id')) || '').trim();
    const habitName = (row && row.querySelector('td, .habit-name') ? row.querySelector('td, .habit-name').textContent : '')
      .replace(/\s+/g, ' ')
      .trim();

    const mapped = matchChristianWeeklyHabit(habitId, habitName)
      || { key: habitId, habitId, label: habitName || habitId, isNew: true };

    const { defaults } = await getWeeklyRules();
    const rule = (habitId && weeklyAnswers[habitId])
      || weeklyAnswers[mapped.key]
      || Object.values(weeklyAnswers).find((r) => r && normalizeHabitName(r.name) === normalizeHabitName(habitName))
      || (mapped.isNew ? {
        status: 'doing',
        day: defaults.day,
        witness: defaults.witness,
        witnessName: defaults.witnessName
      } : null);
    if (!rule || !rule.status) {
      const reason = `Pengaturan untuk "${mapped.label}" belum diisi`;
      activeSummary.failed.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, reason });
      throw new Error(`${reason} di Pengaturan -> tab Mingguan. ${formatChristianSummary(activeSummary)}`);
    }

    const normalizedStatus = String(rule.status).toLowerCase();
    const categoryStatus = (normalizedStatus === 'doing' || normalizedStatus === 'melaksanakan')
      ? 'doing'
      : (normalizedStatus === 'no_activity' || normalizedStatus === 'tidak ada kegiatan')
        ? 'no_activity'
        : 'undone';
    const isDoing = categoryStatus === 'doing';

    if (isDoing && rule.witness && rule.witness !== 'PARENT' && !(rule.witnessName || '').trim()) {
      const reason = 'Nama saksi wajib diisi di Pengaturan -> tab Mingguan';
      activeSummary.failed.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, reason });
      throw new Error(`${mapped.label}: ${reason}. ${formatChristianSummary(activeSummary)}`);
    }

    diagnosticLog('info', 'Mengisi kegiatan mingguan (Kristen)', {
      weekLabel,
      habitId,
      activity: mapped.label,
      status: categoryStatus
    });

    let modal = null;
    for (let attempt = 1; attempt <= 3 && !modal && !stopProcess; attempt++) {
      // Tunggu loading dan sisa modal sebelumnya benar-benar hilang
      await waitForCondition(
        () => !isPageLoading() && !document.querySelector('.modal-backdrop'),
        { timeout: 4000 }
      );
      await sleep(800);

      // Ambil ulang link, karena tabel bisa di-render ulang setelah simpan
      const freshLink = getChristianWeeklyRoot().root?.querySelector(
        `a.habit-weekly[data-habit-id="${habitId}"]`
      ) || link;
      diagnosticLog('info', 'Membuka modal mingguan', { habitId, attempt });
      freshLink.click();

      modal = await waitForCondition(
        () => Array.from(document.querySelectorAll('.modal-content')).find(isVisible) || null,
        { timeout: 4000, interval: 60 }
      );
    }
    if (stopProcess) break;
    if (!modal) {
      const reason = 'Modal tidak muncul setelah klik a.habit-weekly';
      activeSummary.failed.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, reason });
      throw new Error(`${mapped.label}: ${reason}. ${formatChristianSummary(activeSummary)}`);
    }

    // 1. Pilih status
    const categoryRadio = await waitForCondition(
      () => findCategoryRadio(modal, categoryStatus, (habitName || mapped.label).toLowerCase()),
      { timeout: 2500, interval: 50 }
    );
    if (!categoryRadio) {
      const reason = `Radio status "${categoryStatus}" tidak ditemukan di modal`;
      activeSummary.failed.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, reason });
      throw new Error(`${mapped.label}: ${reason}. ${formatChristianSummary(activeSummary)}`);
    }
    categoryRadio.click();
    categoryRadio.dispatchEvent(new Event('change', { bubbles: true }));

    // 2. Pilih hari pelaksanaan (jika ada radio hari)
    const dayRadios = await waitForCondition(() => {
      const found = Array.from(modal.querySelectorAll('input[name="dateWeekly"], input[data-date]'));
      return found.length > 0 ? found : null;
    }, { timeout: 1500, interval: 50 });

    if (dayRadios && dayRadios.length > 0) {
      const targetDay = rule.day !== undefined && rule.day !== null ? Number(rule.day) : 0;
      const targetDayRadio = dayRadios.find((input) => {
        const dateStr = input.getAttribute('data-date') || input.value;
        return new Date(`${dateStr}T00:00:00Z`).getUTCDay() === targetDay;
      }) || dayRadios[0];

      if (targetDayRadio) {
        const chosenDateStr = (targetDayRadio.getAttribute('data-date') || targetDayRadio.value || '').slice(0, 10);
        if (isDoing && (isElementDisabled(targetDayRadio) || (/^\d{4}-\d{2}-\d{2}$/.test(chosenDateStr) && chosenDateStr > getTodayLocalIsoDate()))) {
          const closeBtn = modal.querySelector('.close, [data-dismiss="modal"]');
          if (closeBtn) closeBtn.click();
          const { dayName, formattedDate } = formatIndoDayAndDate(chosenDateStr);
          throw new UnopenedDateStopError(
            `Berhenti: hari pelaksanaan ${dayName}, ${formattedDate}, untuk "${mapped.label}" belum tiba.`,
            { weekLabel, date: chosenDateStr, dayName }
          );
        }
        targetDayRadio.click();
        targetDayRadio.dispatchEvent(new Event('change', { bubbles: true }));
      }
    }

    // 3. Isi saksi & nama saksi
    const witnessRule = isDoing
      ? { witness: rule.witness || 'PARENT', witnessName: rule.witnessName || '' }
      : { witness: 'PARENT', witnessName: '' };
    await applyWeeklyWitness(modal, witnessRule);

    // 4. Field khusus Catatan Khotbah bila tampil
    if (mapped.key === 'catatanKhotbah' && isDoing) {
      const sermonNoteInput = modal.querySelector('textarea, input[name*="khotbah" i], input[name*="note" i], input[name*="isi" i]');
      if (sermonNoteInput && isVisible(sermonNoteInput)) {
        if (!(rule.isiKhotbah || '').trim()) {
          const reason = 'Isi Catatan Khotbah wajib diisi di Pengaturan';
          activeSummary.failed.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, reason });
          throw new Error(`${mapped.label}: ${reason}. ${formatChristianSummary(activeSummary)}`);
        }
        setNativeInputValue(sermonNoteInput, rule.isiKhotbah.trim());
      }
      const preacherInput = modal.querySelector('input[name*="pengkhotbah" i], input[name*="preacher" i], input[placeholder*="pengkhotbah" i]');
      if (preacherInput && isVisible(preacherInput)) {
        if (!(rule.namaPengkhotbah || '').trim()) {
          const reason = 'Nama/Tanda Tangan Pengkhotbah wajib diisi di Pengaturan';
          activeSummary.failed.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, reason });
          throw new Error(`${mapped.label}: ${reason}. ${formatChristianSummary(activeSummary)}`);
        }
        setNativeInputValue(preacherInput, rule.namaPengkhotbah.trim());
      }
    }

    // 5. Klik tombol simpan modal & tunggu modal tertutup sebelum lanjut ke aktivitas berikutnya
    const saveBtn = modal.querySelector('.create-deed-weekly, .update-deed-weekly, #buttonCreateWeekly, #buttonUpdateWeekly');
    if (!saveBtn) {
      const reason = 'Tombol Simpan modal mingguan tidak ditemukan';
      activeSummary.failed.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, reason });
      throw new Error(`${mapped.label}: ${reason}. ${formatChristianSummary(activeSummary)}`);
    }

    saveBtn.removeAttribute('disabled');
    saveBtn.classList.remove('btn-primary-disable');
    saveBtn.classList.add('btn-primary');
    saveBtn.click();

    const modalClosed = await waitForCondition(() => {
      if (isVisible(modal) || isPageLoading() || isChristianHabitLoadingVisible()) return false;
      const { root: liveWeeklyRoot } = getChristianWeeklyRoot();
      if (!liveWeeklyRoot) return true;
      const selector = habitId
        ? `a.habit-weekly[data-habit-id="${habitId}"], tr[data-habit-id="${habitId}"] a.habit-weekly`
        : null;
      if (!selector) return true;
      const stillPending = Array.from(liveWeeklyRoot.querySelectorAll(selector))
        .some((a) => isVisible(a) && /isi\s*jurnal/i.test(a.textContent || ''));
      return !stillPending;
    }, { timeout: 8000, interval: 80 });

    if (!modalClosed) {
      const pageError = getVisiblePageErrorText();
      const reason = pageError ? `Modal tidak tertutup (${pageError})` : 'Modal tidak tertutup setelah klik Simpan';
      activeSummary.failed.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, reason });
      throw new Error(`${mapped.label}: ${reason}. ${formatChristianSummary(activeSummary)}`);
    }

    activeSummary.succeeded.push({ type: 'mingguan', habit: mapped.label, date: weekLabel, value: categoryStatus });
    totalFilled++;
    safetyCounter++;
  }

  return totalFilled;
}

async function jalankanWorkflowKristen({
  speedMode = 'fast',
  task = 'both',
  mode = 'single',
  autoSign = false,
  credentials = {},
  initialWeekIndex = 0,
  isResume = false,
  christianSettings = { daily: {}, weekly: {} }
} = {}) {
  const isAllWeeks = mode === 'all';
  const maxWeeks = isAllWeeks ? MAX_WEEKS_LIMIT : 1;
  const wantDaily = task === 'daily' || task === 'both' || autoSign;
  const wantWeekly = task === 'weekly' || task === 'both' || autoSign;
  const summary = createChristianSummary();

  diagnosticLog('info', isResume ? 'Melanjutkan workflow Kristen setelah reload' : 'Memulai workflow Agama Kristen', {
    mode,
    task,
    speedMode,
    autoSign,
    initialWeekIndex,
    maxWeeks
  });

  showFloatingWidget('Jurnal Helper (Kristen)', isResume ? 'Melanjutkan proses...' : 'Memulai mode Agama Kristen...');

  let weekIndex = initialWeekIndex;

  try {
    while (weekIndex < maxWeeks && !stopProcess) {
      const weekNumber = weekIndex + 1;
      const ready = await waitForWeekContentReady({
        wantDaily: true,
        wantWeekly: true,
        wantSignature: autoSign,
        timeout: 12000
      });
      if (stopProcess) break;

      const detected = detectTotalWeeksLabel();
      const weekLabel = detected
        ? `Minggu ${detected.current}/${detected.total}`
        : `Minggu ${weekNumber}`;

      if (!ready) {
        throw new Error(`Konten ${weekLabel} gagal dimuat dalam batas waktu. ${formatChristianSummary(summary)}`);
      }

      updateFloatingWidget({ title: weekLabel, subtitle: 'Validasi mode Agama Kristen...' });
      validateChristianReligionMode();

      const sigState = getStudentSignatureState();
      const weekAlreadySigned = sigState.status === 'already_signed';

      let filledDailyCount = 0;
      if (wantDaily) {
        updateFloatingWidget({ title: weekLabel, subtitle: 'Mengisi jurnal harian (Kristen)...' });
        filledDailyCount = await fillChristianDailyWeek(christianSettings, { weekLabel, weekAlreadySigned, summary });
      }
      if (stopProcess) break;

      let filledWeeklyCount = 0;
      if (wantWeekly) {
        updateFloatingWidget({ title: weekLabel, subtitle: 'Mengisi jurnal mingguan (Kristen)...' });
        filledWeeklyCount = await fillChristianWeeklyWeek(christianSettings, { weekLabel, summary });
      }
      if (stopProcess) break;

      diagnosticLog('info', 'Rekap pengisian minggu (Kristen)', {
        weekLabel,
        filledDailyCount,
        filledWeeklyCount,
        summary: formatChristianSummary(summary)
      });

      if (autoSign) {
        const currentSigState = getStudentSignatureState();
        if (currentSigState.status === 'already_signed') {
          diagnosticLog('info', 'TTD dilewati (sudah ada "Telah ditandatangani secara digital")', {
            weekLabel,
            ttdAction: 'skipped'
          });
        } else {
          diagnosticLog('info', 'Menjalankan Auto TTD (Kristen)', { weekLabel, ttdAction: 'executed' });
          updateFloatingWidget({ title: `${weekLabel} • TTD`, subtitle: 'Menandatangani jurnal...' });
          const signResult = await signJournal(credentials);
          if (!signResult.success) {
            throw new Error(`${weekLabel}: ${signResult.message || 'Gagal menyimpan tanda tangan.'}`);
          }
          diagnosticLog('info', 'Auto TTD berhasil & terverifikasi (Kristen)', { weekLabel, ttdAction: 'saved' });
          notifyPopupToast(`${weekLabel} • TTD tersimpan!`, 'success');
        }
      }

      if (!isAllWeeks || weekIndex + 1 >= maxWeeks) {
        break;
      }

      updateFloatingWidget({ title: weekLabel, subtitle: 'Berpindah ke minggu selanjutnya...' });
      const nav = await goNextWeek({
        wantDaily: true,
        wantWeekly: true,
        wantSignature: autoSign,
        persistState: {
          active: true,
          religionMode: 'kristen',
          action: 'mulai_pengisian',
          speedMode,
          task,
          mode,
          autoSign,
          credentials,
          weekIndex: weekIndex + 1,
          maxWeeks,
          startedAt: Date.now()
        }
      });

      if (!nav.moved) {
        diagnosticLog('info', 'Berhenti pindah minggu (Kristen)', { reason: nav.reason, weekNumber });
        break;
      }

      weekIndex++;
    }
  } finally {
    await clearWorkflowState();
  }

  if (stopProcess) {
    finishFloatingWidget(false, 'Proses dibatalkan', 1200);
    notifyPopupToast('Proses dihentikan', 'warning');
    showNeoAlert(`Proses dihentikan oleh pengguna. ${formatChristianSummary(summary)}`, 'error');
    return;
  }

  const summaryText = formatChristianSummary(summary);
  diagnosticLog('info', 'Ringkasan akhir workflow Kristen', {
    succeeded: summary.succeeded.length,
    skipped: summary.skipped.length,
    failed: summary.failed.length,
    summaryText
  });

  playCompletionSound();
  finishFloatingWidget(true, autoSign ? 'Jurnal Kristen lengkap & TTD berhasil!' : 'Jurnal Kristen selesai!');
  notifyPopupToast(`Jurnal Kristen selesai (${summary.succeeded.length} diisi, ${summary.skipped.length} dilewati)`, 'success');
  showNeoAlert(`Jurnal Agama Kristen selesai. ${summaryText}`, 'success');
}

// === FITUR: LOMPAT MINGGU ===
// Asumsi selector tombol minggu sebelumnya (ubah urutan/nilai jika DOM kejar.id berbeda)
const JUMP_WEEK_PREV_SELECTORS = [
  '#previous-week',
  '#prev-week',
  'button[data-direction="prev"]',
  'a[data-direction="prev"]'
];
const JUMP_WEEK_NEXT_SELECTORS = ['#next-week'];

let isJumpingWeek = false;

function findJumpWeekButton(direction) {
  const selectors = direction === 'prev' ? JUMP_WEEK_PREV_SELECTORS : JUMP_WEEK_NEXT_SELECTORS;
  for (const selector of selectors) {
    const el = document.querySelector(selector);
    if (el && isVisible(el)) return el;
  }
  return null;
}

function getCurrentWeekInfoForJump() {
  // 1. Cek elemen khas kejar.id: <span id="current-meb">MEB  16</span>
  const mebEl = document.querySelector('#current-meb');
  if (mebEl && isVisible(mebEl)) {
    const mebText = (mebEl.textContent || '').replace(/\s+/g, ' ').trim();
    const mebMatch = mebText.match(/(?:meb|minggu|pekan|week)?\s*(?:ke-?)?\s*(\d+)/i);
    if (mebMatch) {
      const weekNum = Number(mebMatch[1]);
      if (Number.isInteger(weekNum) && weekNum >= 1) {
        return { currentWeek: weekNum, totalWeeks: null };
      }
    }
  }

  // 2. Gunakan helper yang sudah ada jika format teks "Minggu X / Y" atau "Minggu X dari Y"
  const detected = detectTotalWeeksLabel();
  if (detected && Number.isInteger(detected.current) && detected.current >= 1) {
    return {
      currentWeek: detected.current,
      totalWeeks: Number.isInteger(detected.total) && detected.total >= 1 ? detected.total : null
    };
  }

  // 3. Fallback: cari teks "MEB <angka>" atau "Minggu <angka>" tanpa total
  const candidates = Array.from(
    document.querySelectorAll('#week-title, .week-title, .journal-week-title, h1, h2, h3, h4, h5, .font-25, .font-17, .font-15, .badge, span')
  );
  for (const el of candidates) {
    if (!isVisible(el)) continue;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    const match = text.match(/(?:meb|minggu|pekan|week)\s*(?:ke-?)?\s*(\d+)/i);
    if (match) {
      const weekNum = Number(match[1]);
      if (Number.isInteger(weekNum) && weekNum >= 1) {
        return { currentWeek: weekNum, totalWeeks: null };
      }
    }
  }

  // 4. Fallback terakhir: cek query parameter URL (?week= atau ?minggu=)
  try {
    const params = new URLSearchParams(window.location.search);
    const urlWeek = Number(params.get('week') || params.get('minggu'));
    if (Number.isInteger(urlWeek) && urlWeek >= 1) {
      return { currentWeek: urlWeek, totalWeeks: null };
    }
  } catch (err) {
    // Abaikan jika URLSearchParams gagal
  }

  return null;
}

function tryBuildDirectWeekUrl(targetWeek) {
  try {
    const url = new URL(window.location.href);
    if (url.searchParams.has('week')) {
      url.searchParams.set('week', String(targetWeek));
      return url.toString();
    }
    if (url.searchParams.has('minggu')) {
      url.searchParams.set('minggu', String(targetWeek));
      return url.toString();
    }
  } catch (err) {
    return null;
  }
  return null;
}

function sendJumpWeekMessage(payload) {
  try {
    chrome.runtime.sendMessage(payload, () => void chrome.runtime.lastError);
  } catch (err) {
    // Abaikan jika popup sudah ditutup
  }
}

const JH_JUMP_WEEK_STATE_KEY = 'jhJumpWeekState';

function saveJumpWeekState(state) {
  return new Promise((resolve) => {
    try {
      chrome.storage.local.set({ [JH_JUMP_WEEK_STATE_KEY]: state }, () => resolve());
    } catch (e) {
      resolve();
    }
  });
}

function loadJumpWeekState() {
  return new Promise((resolve) => {
    try {
      chrome.storage.local.get([JH_JUMP_WEEK_STATE_KEY], (result) => {
        resolve(result ? result[JH_JUMP_WEEK_STATE_KEY] || null : null);
      });
    } catch (e) {
      resolve(null);
    }
  });
}

function clearJumpWeekState() {
  return new Promise((resolve) => {
    try {
      chrome.storage.local.remove([JH_JUMP_WEEK_STATE_KEY], () => resolve());
    } catch (e) {
      resolve();
    }
  });
}

async function stepJumpOneWeek(direction, previousWeekNum) {
  // Tunggu sebentar jika tombol sedang di-render ulang atau disabled sementara setelah klik sebelumnya
  const readyBtn = await waitForCondition(() => {
    const candidate = findJumpWeekButton(direction);
    return candidate && !isElementDisabled(candidate) ? candidate : null;
  }, { timeout: 4000, interval: 100, observeDom: true });

  const btn = readyBtn || findJumpWeekButton(direction);
  if (!btn || isElementDisabled(btn)) {
    return {
      moved: false,
      reason: !btn ? 'button_not_found' : 'button_disabled'
    };
  }

  const prevSignature = getWeekSignature();
  const prevDates = getDailyDatesKey();
  const prevUrl = window.location.href;
  const prevMebText = (document.querySelector('#current-meb')?.textContent || '').replace(/\s+/g, ' ').trim();
  const prevRangeText = (document.querySelector('#range-week-habbit')?.textContent || '').replace(/\s+/g, ' ').trim();

  btn.scrollIntoView({ block: 'center', behavior: 'instant' });
  btn.click();

  const changed = await waitForCondition(() => {
    if (isPageLoading()) return false;

    const currentSignature = getWeekSignature();
    const currentDates = getDailyDatesKey();
    const currentInfo = getCurrentWeekInfoForJump();
    const currentMebText = (document.querySelector('#current-meb')?.textContent || '').replace(/\s+/g, ' ').trim();
    const currentRangeText = (document.querySelector('#range-week-habbit')?.textContent || '').replace(/\s+/g, ' ').trim();

    const urlChanged = window.location.href !== prevUrl;
    const signatureChanged = currentSignature !== prevSignature;
    const datesChanged = Boolean(prevDates && currentDates && currentDates !== prevDates);
    const mebChanged = Boolean(prevMebText && currentMebText && currentMebText !== prevMebText);
    const rangeChanged = Boolean(prevRangeText && currentRangeText && currentRangeText !== prevRangeText);
    const weekNumChanged = Boolean(
      previousWeekNum && currentInfo && currentInfo.currentWeek !== previousWeekNum
    );

    if (!urlChanged && !signatureChanged && !datesChanged && !mebChanged && !rangeChanged && !weekNumChanged) {
      return false;
    }

    const hasDailyDom = document.querySelectorAll('.column-daily-habit[data-date]').length > 0;
    const hasWeeklyDom = hasWeeklyDomContent();
    return hasDailyDom || hasWeeklyDom;
  }, { timeout: 14000, interval: 120, observeDom: true });

  if (stopProcess) {
    return { moved: false, reason: 'stopped' };
  }
  if (!changed) {
    return { moved: false, reason: 'timeout' };
  }

  await sleep(250);
  await waitForWeekContentReady({ wantDaily: false, wantWeekly: false, timeout: 3000 });
  return { moved: true };
}

async function jumpToTargetWeek(rawTargetWeek, { totalSteps: initialTotalSteps = null, isResume = false } = {}) {
  if (isJumpingWeek) {
    return { ok: false, message: 'Proses loncat minggu sedang berjalan.' };
  }

  const targetWeek = Number(rawTargetWeek);
  const weekInfo = getCurrentWeekInfoForJump();
  if (!weekInfo || !weekInfo.currentWeek) {
    await clearJumpWeekState();
    const msg = 'Tidak dapat mendeteksi minggu aktif saat ini dari halaman.';
    sendJumpWeekMessage({ action: 'jump_week_done', ok: false, message: msg });
    return { ok: false, message: msg };
  }

  const { currentWeek, totalWeeks } = weekInfo;
  const maxAllowed = totalWeeks || MAX_WEEKS_LIMIT;

  if (!Number.isInteger(targetWeek) || targetWeek < 1 || targetWeek > maxAllowed) {
    await clearJumpWeekState();
    const msg = `Minggu tujuan harus antara 1 dan ${maxAllowed}.`;
    sendJumpWeekMessage({ action: 'jump_week_done', ok: false, message: msg, currentWeek, totalWeeks });
    return { ok: false, message: msg };
  }

  if (targetWeek === currentWeek) {
    await clearJumpWeekState();
    const msg = isResume
      ? `Berhasil pindah ke minggu ${targetWeek}.`
      : `Sudah berada di minggu ${targetWeek}.`;
    sendJumpWeekMessage({ action: 'jump_week_done', ok: true, message: msg, currentWeek, totalWeeks });
    return { ok: true, message: msg };
  }

  const directUrl = tryBuildDirectWeekUrl(targetWeek);
  if (directUrl) {
    await clearJumpWeekState();
    sendJumpWeekMessage({
      action: 'jump_week_progress',
      message: `Membuka minggu ${targetWeek} via URL...`,
      currentWeek,
      totalWeeks
    });
    window.location.href = directUrl;
    return { ok: true, message: `Navigasi langsung ke minggu ${targetWeek}.` };
  }

  const totalSteps = Number.isInteger(initialTotalSteps) && initialTotalSteps > 0
    ? initialTotalSteps
    : Math.abs(targetWeek - currentWeek);
  const maxIterations = Math.max(totalSteps + 2, MAX_WEEKS_LIMIT);

  isJumpingWeek = true;
  stopProcess = false;

  try {
    let latestInfo = weekInfo;
    let iterations = 0;

    while (latestInfo && latestInfo.currentWeek !== targetWeek && iterations < maxIterations) {
      iterations++;
      const remaining = Math.abs(targetWeek - latestInfo.currentWeek);
      const direction = targetWeek > latestInfo.currentWeek ? 'next' : 'prev';
      const stepDisplay = Math.min(totalSteps, Math.max(1, totalSteps - remaining + 1));

      if (stopProcess) {
        await clearJumpWeekState();
        const msg = `Proses loncat dihentikan pada langkah ${stepDisplay - 1}/${totalSteps}.`;
        sendJumpWeekMessage({
          action: 'jump_week_done',
          ok: false,
          message: msg,
          currentWeek: latestInfo.currentWeek,
          totalWeeks: latestInfo.totalWeeks || totalWeeks
        });
        return { ok: false, message: msg };
      }

      sendJumpWeekMessage({
        action: 'jump_week_progress',
        message: `Menuju minggu ${targetWeek}... (${stepDisplay}/${totalSteps})`,
        currentWeek: latestInfo.currentWeek,
        totalWeeks: latestInfo.totalWeeks || totalWeeks
      });

      // Simpan state sebelum klik untuk berjaga-jaga jika klik memicu full page reload
      await saveJumpWeekState({
        active: true,
        targetWeek,
        totalSteps,
        updatedAt: Date.now()
      });

      const stepResult = await stepJumpOneWeek(direction, latestInfo.currentWeek);
      if (!stepResult.moved) {
        await clearJumpWeekState();
        const dirLabel = direction === 'prev' ? 'minggu sebelumnya' : 'minggu selanjutnya';
        let reasonMsg = `Gagal berpindah ke ${dirLabel} pada langkah ${stepDisplay}/${totalSteps}.`;
        if (stepResult.reason === 'button_not_found') {
          reasonMsg = `Tombol ${dirLabel} tidak ditemukan pada langkah ${stepDisplay}/${totalSteps}.`;
        } else if (stepResult.reason === 'button_disabled') {
          reasonMsg = `Tombol ${dirLabel} nonaktif sebelum mencapai minggu ${targetWeek} (${stepDisplay}/${totalSteps}).`;
        } else if (stepResult.reason === 'timeout') {
          reasonMsg = `Halaman tidak merespons (timeout) pada langkah ${stepDisplay}/${totalSteps}.`;
        }

        latestInfo = getCurrentWeekInfoForJump() || latestInfo;
        sendJumpWeekMessage({
          action: 'jump_week_done',
          ok: false,
          message: reasonMsg,
          currentWeek: latestInfo?.currentWeek || null,
          totalWeeks: latestInfo?.totalWeeks || totalWeeks
        });
        return { ok: false, message: reasonMsg };
      }

      latestInfo = getCurrentWeekInfoForJump() || latestInfo;
    }

    await clearJumpWeekState();
    const finalInfo = getCurrentWeekInfoForJump() || latestInfo;
    const reached = finalInfo && finalInfo.currentWeek === targetWeek;
    const doneMsg = reached
      ? `Berhasil pindah ke minggu ${finalInfo.currentWeek}.`
      : `Berhenti di minggu ${finalInfo?.currentWeek || '?'} sebelum mencapai minggu ${targetWeek}.`;
    sendJumpWeekMessage({
      action: 'jump_week_done',
      ok: Boolean(reached),
      message: doneMsg,
      currentWeek: finalInfo?.currentWeek || null,
      totalWeeks: finalInfo?.totalWeeks || totalWeeks
    });
    return { ok: Boolean(reached), message: doneMsg };
  } finally {
    isJumpingWeek = false;
  }
}

async function resumeJumpWeekIfAny() {
  const state = await loadJumpWeekState();
  if (!state || !state.active) return;

  const isExpired = !state.updatedAt || (Date.now() - state.updatedAt > 2 * 60 * 1000);
  if (isExpired) {
    await clearJumpWeekState();
    return;
  }

  const extRes = await new Promise((resolve) => {
    chrome.storage.local.get(['extensionActive'], (res) => resolve(res || {}));
  });
  if (extRes.extensionActive === false) {
    await clearJumpWeekState();
    return;
  }

  const ready = await waitForCondition(() => {
    if (isPageLoading()) return false;
    return Boolean(getCurrentWeekInfoForJump());
  }, { timeout: 10000, interval: 150, observeDom: true });

  if (!ready) {
    await clearJumpWeekState();
    return;
  }

  await jumpToTargetWeek(state.targetWeek, {
    totalSteps: state.totalSteps,
    isResume: true
  });
}

void resumeJumpWeekIfAny();

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (!request || !request.action) return;

  if (request.action === 'get_current_week') {
    const info = getCurrentWeekInfoForJump();
    sendResponse(info ? { ok: true, ...info } : { ok: false });
  } else if (request.action === 'stop_jump_week') {
    stopProcess = true;
    void clearJumpWeekState();
    sendResponse({ status: 'stopping' });
    if (!isJumpingWeek) {
      const info = getCurrentWeekInfoForJump();
      sendJumpWeekMessage({
        action: 'jump_week_done',
        ok: false,
        message: 'Proses loncat minggu dihentikan.',
        currentWeek: info?.currentWeek || null,
        totalWeeks: info?.totalWeeks || null
      });
    }
  } else if (request.action === 'jump_to_week') {
    chrome.storage.local.get(['extensionActive'], (res) => {
      if (res && res.extensionActive === false) {
        sendResponse({ status: 'rejected', message: 'Ekstensi sedang dalam posisi OFF!' });
        return;
      }
      if (isJumpingWeek) {
        sendResponse({ status: 'rejected', message: 'Proses loncat minggu masih berjalan.' });
        return;
      }
      sendResponse({ status: 'started' });
      void jumpToTargetWeek(request.targetWeek);
    });
    return true;
  }
});
