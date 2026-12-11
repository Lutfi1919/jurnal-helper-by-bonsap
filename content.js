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
const AUTO_NEXT_WEEK_ENABLED = false;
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
  log.call(console, `[Jurnal Helper][${level.toUpperCase()}]`, entry);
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
      const credentials = request.signatureCredentials || {};
      if (autoSign && (!credentials.signatureUsername || !credentials.signaturePassword)) {
        diagnosticLog('warn', 'Auto tanda tangan dibatalkan karena kredensial belum lengkap');
        showNeoAlert('Isi username dan password tanda tangan di pengaturan akun terlebih dahulu.', 'warning');
        return;
      }

      const journalType = ['daily', 'weekly', 'both'].includes(request.journalType)
        ? request.journalType
        : 'daily';
      const journalTypes = autoSign || journalType === 'both'
        ? ['daily', 'weekly']
        : [journalType];
      checkOnlyIncomplete = true;
      await jalankanWorkflowMingguan({
        speedMode: request.speed,
        journalTypes,
        allWeeks: request.weekScope === 'all',
        autoSign,
        credentials
      });
    } else if (request.action === 'jalankan_otomatis') {
      await jalankanDenganKontrol(request.speed);
    } else if (request.action === 'jalankan_mingguan') {
      const autoNext = AUTO_NEXT_WEEK_ENABLED && request.autoNext === true;
      await jalankanMingguanLintasMinggu(request.speed, autoNext);
    }
  } catch (error) {
    outcome = 'failed';
    diagnosticLog('error', 'Unhandled exception saat menjalankan perintah', {
      message: error && error.message ? error.message : String(error),
      stack: error && error.stack ? error.stack : null
    });
    finishFloatingWidget(false, 'Proses gagal. Buka Console untuk detail.', 5000);
    showNeoAlert('Terjadi error saat menjalankan proses. Buka Console untuk melihat detail.', 'error');
  } finally {
    checkOnlyIncomplete = false;
    if (outcome !== 'failed' && stopProcess) outcome = 'stopped';
    finishDiagnosticRun(outcome);
    chrome.runtime.sendMessage({ action: 'proses_selesai' });
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (['cek_jurnal', 'jalankan_otomatis', 'jalankan_mingguan'].includes(request.action)) {
    checkOnlyIncomplete = request.action === 'cek_jurnal';
    stopProcess = false;
    sendResponse({ status: 'started' });
    void runRequestedAction(request);
  } else if (request.action === "hentikan_proses") {
    stopProcess = true;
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

  const dates = [...new Set(allCells.map(c => c.getAttribute('data-date')))];
  diagnosticLog('info', 'Data jurnal harian ditemukan', { cellCount: allCells.length, dateCount: dates.length });
  const allowedDays = rules.dailyDays.map(Number);
  showFloatingWidget("Jurnal Harian", "Menyiapkan data...");
  
  for (let d = 0; d < dates.length; d++) {
    if (stopProcess) break;
    const date = dates[d];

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
        await sleep(delay > 0 ? 250 : 40); 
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
  const maxWeeks = 10;

  diagnosticLog('info', 'Persiapan jurnal mingguan', { autoNext });
  showFloatingWidget("Jurnal Mingguan", "Menyiapkan data...");

  while (weekLoopCount < maxWeeks && !stopProcess) {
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

    const nextWeekBtn = document.querySelector('#next-week');
    if (!isVisible(nextWeekBtn)) {
      break;
    }

    nextWeekBtn.click();
    await sleep(1500);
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

async function jalankanMingguanOtomatis(speedMode, strict = false) {
  let delay = 400;
  if (speedMode === "normal") delay = 1000;
  if (speedMode === "instant") delay = 120;

  let safetyCounter = 0;
  const maxItems = 20;
  const weeklyConfig = await getWeeklyRules();

  while (!stopProcess && safetyCounter < maxItems) {
    const link = document.querySelector('#render-habituation-weekly a.habit-weekly');
    if (!link) {
      diagnosticLog('info', 'Tidak ada habit mingguan tersisa');
      break;
    }

    const tr = link.closest('tr');
    const habitName = tr ? (tr.querySelector('td') ? tr.querySelector('td').textContent : '').trim() : '';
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

    let modal = null;
    let attempts = 0;
    while (!modal && attempts < 25 && !stopProcess) {
      await sleep(100);
      modal = Array.from(document.querySelectorAll('.modal-content')).find(isVisible);
      attempts++;
    }

    if (!modal) {
      diagnosticLog('warn', 'Modal habit mingguan tidak muncul', {
        habit: habitName || `habit ${safetyCounter + 1}`,
        attempts,
        timeoutMs: attempts * 100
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
      await sleep(delay > 0 ? 800 : 250); 
    } else {
      diagnosticLog('warn', 'Tombol simpan habit mingguan tidak ditemukan', {
        habit: habitName || `habit ${safetyCounter + 1}`
      });
      const closeBtn = modal.querySelector('.close, [data-dismiss="modal"]');
      if (closeBtn) closeBtn.click();
      await sleep(400);
      if (strict) throw new Error(`Tombol simpan habit mingguan tidak ditemukan untuk "${habitName || habitId || 'tidak diketahui'}".`);
    }

    safetyCounter++;
  }
}

function isDailyCellIncomplete(cell) {
  const caption = cell.querySelector('.button-dropdown-caption');
  const text = (caption ? caption.textContent : cell.textContent || '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
  return !text || /^(isi|pilih|belum diisi|belum dikerjakan|-)$/i.test(text);
}