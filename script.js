// 12.2026 Сікан І.В.
const WORKER_URL = 'https://base-sing-in.i087.workers.dev/';
const MIN_LOADING_MS = 2000;
const isLetter = (char) => /^[a-zA-Z]$/.test(char);

const el = {
  form: document.getElementById('access-form'),
  codeInput: document.getElementById('access-code'),
  loadingToggle: document.getElementById('on-loading'),
  errorToggle: document.getElementById('error-toggle'),
  errorText: document.getElementById('error-msg'),
  accessToggle1: document.getElementById('access-on-off-group'),
  accessToggle2: document.getElementById('access-on-off-material')
};

let state = {
  adminAuth: { signature: null, time: null, token: null },
  groups: [],
};

let hideTimer = null;
let clearTimer = null;

async function sendApiRequest(payload = {}) {
  try {
    const response = await fetch(WORKER_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    return await response.json();
  } catch (error) {
    console.log('Помилка запиту:', error);
    return null;
  }
}

function loadScript(src, onReady) {
  const script = document.createElement('script');
  script.src = src;
  script.onload = onReady;
  document.body.appendChild(script);
}

function statusEvent(loading, error, message) {
  el.loadingToggle.checked = loading;
  el.loadingToggle.disabled = loading;
  el.codeInput.readOnly = loading;

  if (!error) return;

  clearTimeout(hideTimer);
  clearTimeout(clearTimer);

  el.errorToggle.checked = true;
  el.errorText.textContent = message;

  hideTimer = setTimeout(() => {
    el.errorToggle.checked = false;
    clearTimer = setTimeout(() => {
      el.errorText.textContent = 'невірний код доступу';
    }, 1000);
  }, 2000);
}

function resetInput(errorMsg = '') {
  el.codeInput.value = '';
  el.codeInput.type = 'text';
  statusEvent(false, Boolean(errorMsg), errorMsg);
}

function openWorkspace(scriptSrc, onLoaded) {
  loadScript(scriptSrc, () => {
    onLoaded?.();
    resetInput();
  });
}

el.codeInput.addEventListener('input', () => {
  if (el.errorToggle.checked) el.errorToggle.checked = false;
  const key = el.codeInput.value;
  el.codeInput.type = !key ? 'text' : isLetter(key[0]) ? 'text' : 'password';
});

el.form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const code = el.codeInput.value.trim();
  if (!code) {
    statusEvent(false, true, 'введіть код доступу');
    return;
  }

  statusEvent(true, false, '');
  const startedAt = Date.now();
  const data = await sendApiRequest({ action: 'enter', code });

  const elapsed = Date.now() - startedAt;
  if (elapsed < MIN_LOADING_MS) {
    await new Promise((resolve) => setTimeout(resolve, MIN_LOADING_MS - elapsed));
  }

  if (!data) {
    resetInput('Помилка з’єднання з сервером');
    return;
  }

  if (!data.success) {
    console.log(data.message);
    resetInput(data.message);
    return;
  }

  if (data.token) {
    state.adminAuth = {
      signature: data.signature,
      time: data.time,
      token: data.token,
    };
    window.appState = state;
    state.groups = Array.isArray(data.groups) ? data.groups : [];
    openWorkspace('./admin.js', () => window.initApp?.(true, state.groups));
    el.accessToggle1.checked = false;
  } else {
    el.accessToggle2.checked = false;
    //const materials = Array.isArray(data.materials) ? data.materials : [];
    //openWorkspace('./user.js', () => window.initUserApp?.(materials));
  }
});

el.loadingToggle.addEventListener('change', () => {
  if (!el.loadingToggle.disabled) el.form.requestSubmit();
});