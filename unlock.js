// Парольный вход для статической сборки.
// Данные лежат в payload.enc (AES-256-GCM), ключ выводится из пароля через PBKDF2.
const LANG_KEY = 'trip-lang';
const STORAGE_KEY = 'trip-device-key';
const LEGACY_STORAGE_KEY = 'trip-session-key';
(() => {
  try {
    const url = new URL(location.href);
    const langParam = url.searchParams.get('lang');
    if (langParam === 'en' || langParam === 'ru') {
      localStorage.setItem(LANG_KEY, langParam);
      url.searchParams.delete('lang');
      const rest = url.searchParams.toString();
      history.replaceState(null, '', url.pathname + (rest ? `?${rest}` : '') + url.hash);
    }
  } catch {}
})();
const getLang = () => {
  try { return localStorage.getItem(LANG_KEY) === 'en' ? 'en' : 'ru'; } catch { return 'ru'; }
};
const LANG = getLang();
document.documentElement.lang = LANG;

const STR = {
  ru: {
    loadingError: 'Не удалось загрузить защищённые данные',
    formatError: 'Неизвестный формат данных',
    building: 'Строим маршрут…',
    title: 'Личный маршрут',
    intro: 'Это защищённая страница. Введите ключ, чтобы открыть даты, события и карту поездки.',
    label: 'Ключ доступа',
    submit: 'Открыть маршрут',
    note: 'Данные зашифрованы в браузере: пароль не передаётся на сервер и не хранится в репозитории. На этом устройстве запоминается производный ключ (не сам пароль), чтобы не вводить его повторно; его можно удалить, очистив данные сайта. Ссылка вида <code>?pass=…</code> открывает страницу сразу — параметр убирается из адресной строки.',
    checking: 'Проверяем…',
    wrong: 'Неверный ключ. Попробуйте ещё раз.',
    badLink: 'Ключ из ссылки не подошёл. Введите ключ вручную.',
    switchText: 'EN',
    switchLabel: 'Switch to English'
  },
  en: {
    loadingError: 'Could not load the protected data',
    formatError: 'Unknown data format',
    building: 'Building your itinerary…',
    title: 'Personal itinerary',
    intro: 'This is a protected page. Enter the key to open the trip dates, events and map.',
    label: 'Access key',
    submit: 'Open itinerary',
    note: 'Data is decrypted in your browser: the password is not sent to the server and is not stored in the repository. A derived key (not the password itself) is remembered on this device so you do not have to enter it again; you can remove it by clearing the site data. A link like <code>?pass=…</code> opens the page immediately — the parameter is removed from the address bar.',
    checking: 'Checking…',
    wrong: 'Incorrect key. Try again.',
    badLink: 'The key from the link did not work. Enter it manually.',
    switchText: 'RU',
    switchLabel: 'Переключить на русский'
  }
};
const S = STR[LANG];

function toggleLang() {
  try { localStorage.setItem(LANG_KEY, LANG === 'en' ? 'ru' : 'en'); } catch {}
  location.reload();
}

const headerSwitch = document.getElementById('lang-switch');
if (headerSwitch) {
  headerSwitch.textContent = S.switchText;
  headerSwitch.setAttribute('aria-label', S.switchLabel);
  headerSwitch.addEventListener('click', toggleLang);
}

const loading = document.getElementById('loading');
let envelope = null;

const styles = document.createElement('style');
styles.textContent = `
  .unlock-card {
    width: min(410px, calc(100vw - 40px));
    background: #fffdf9;
    border: 1px solid #d7dfe7;
    border-radius: 14px;
    padding: 28px 26px 24px;
    box-shadow: 0 18px 50px rgba(31, 46, 65, .14);
    text-align: left;
  }
  .unlock-top { display: flex; align-items: center; justify-content: space-between; margin-bottom: 17px; }
  .unlock-mark {
    width: 42px; height: 42px; border-radius: 11px;
    display: grid; place-items: center; background: #1f5f8b; margin-bottom: 17px;
  }
  .unlock-top .unlock-mark { margin-bottom: 0; }
  .unlock-mark svg { width: 24px; height: 24px; }
  .unlock-card h1 { font-size: 21px; font-weight: 700; margin: 0 0 7px; color: #172536; letter-spacing: -.02em; }
  .unlock-card p { margin: 0 0 19px; font-size: 12.5px; line-height: 1.55; color: #69788a; }
  .unlock-card label { display: block; font-size: 11px; color: #536477; margin-bottom: 6px; font-weight: 600; }
  .unlock-card input {
    width: 100%; box-sizing: border-box; font: inherit; font-size: 14px;
    padding: 11px 12px; border: 1px solid #cbd6e1; border-radius: 7px;
    background: #fff; color: #172536; outline: none;
  }
  .unlock-card input:focus { border-color: #1f5f8b; box-shadow: 0 0 0 3px rgba(31,95,139,.14); }
  .unlock-card button {
    width: 100%; margin-top: 13px; padding: 11px; border: 0; border-radius: 7px;
    background: #1f5f8b; color: #fff; font: inherit; font-size: 13px; font-weight: 650; cursor: pointer;
  }
  .unlock-card button:hover { background: #174c70; }
  .unlock-card button:disabled { opacity: .6; cursor: default; }
  .unlock-card .unlock-lang {
    width: auto; margin: 0; padding: 5px 9px; border: 1px solid #cbd6e1; border-radius: 6px;
    background: #fff; color: #1f5f8b; font-size: 10.5px; font-weight: 750; letter-spacing: .04em;
  }
  .unlock-card .unlock-lang:hover { background: #e8f2fa; border-color: #9cbcd6; }
  .unlock-error { min-height: 17px; margin: 9px 0 0 !important; font-size: 12px !important; color: #a34b3c !important; }
  .unlock-note { margin: 13px 0 0 !important; font-size: 10px !important; line-height: 1.55 !important; color: #929eac !important; }
  .unlock-note code { font-size: 9.5px; }
`;
document.head.append(styles);

const b64ToBytes = value => {
  const binary = atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
  return bytes;
};

const bytesToB64 = bytes => {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
};

async function getEnvelope() {
  if (envelope) return envelope;
  const response = await fetch('payload.enc?v=25e22cbe679f', { cache: 'no-store' });
  if (!response.ok) throw Error(S.loadingError);
  envelope = await response.json();
  if (envelope?.v !== 1) throw Error(S.formatError);
  return envelope;
}

async function decryptWithKey(key, data) {
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: b64ToBytes(data.cipher.iv), tagLength: 128 },
    key,
    b64ToBytes(data.data)
  );
  return JSON.parse(new TextDecoder().decode(plain));
}

async function deriveKey(password, data) {
  const material = await crypto.subtle.importKey(
    'raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', salt: b64ToBytes(data.kdf.salt), iterations: data.kdf.iterations, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    true,
    ['decrypt']
  );
}

async function importSessionKey(raw) {
  return crypto.subtle.importKey('raw', b64ToBytes(raw), { name: 'AES-GCM' }, true, ['decrypt']);
}

function boot(payload) {
  window.__TRIP__ = payload;
  loading.replaceChildren();
  const mark = document.createElement('span');
  mark.className = 'loading-mark';
  const text = document.createElement('p');
  text.textContent = S.building;
  loading.append(mark, text);
  return import('./app.js?v=f7522d6b73b4');
}

function showError(message) {
  const error = document.querySelector('#unlock-error');
  if (error) error.textContent = message;
}

function showForm(message = '') {
  loading.replaceChildren();
  const form = document.createElement('form');
  form.className = 'unlock-card';
  form.innerHTML = `
    <div class="unlock-top">
      <span class="unlock-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.4" fill="white" stroke="none"/></svg></span>
      <button type="button" class="unlock-lang" aria-label="${S.switchLabel}">${S.switchText}</button>
    </div>
    <h1>${S.title}</h1>
    <p>${S.intro}</p>
    <label for="unlock-password">${S.label}</label>
    <input id="unlock-password" type="password" autocomplete="current-password" required>
    <button type="submit">${S.submit}</button>
    <p class="unlock-error" id="unlock-error" role="alert"></p>
    <p class="unlock-note">${S.note}</p>
  `;
  loading.append(form);
  const input = form.querySelector('input');
  const button = form.querySelector('button[type="submit"]');
  const langButton = form.querySelector('.unlock-lang');
  if (langButton) langButton.addEventListener('click', toggleLang);
  input.focus();
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const password = input.value;
    if (!password) return;
    button.disabled = true;
    button.textContent = S.checking;
    showError('');
    try {
      await unlockWith(password);
    } catch {
      button.disabled = false;
      button.textContent = S.submit;
      input.select();
      showError(S.wrong);
    }
  });
  if (message) showError(message);
}

function readStoredKey() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    if (value) return value;
  } catch {}
  try { return sessionStorage.getItem(LEGACY_STORAGE_KEY); } catch { return null; }
}

function saveStoredKey(value) {
  let persisted = false;
  try {
    localStorage.setItem(STORAGE_KEY, value);
    persisted = true;
  } catch {}
  try { sessionStorage.removeItem(LEGACY_STORAGE_KEY); } catch {}
  if (!persisted) {
    try { sessionStorage.setItem(LEGACY_STORAGE_KEY, value); } catch {}
  }
}

function clearStoredKey() {
  try { localStorage.removeItem(STORAGE_KEY); } catch {}
  try { sessionStorage.removeItem(LEGACY_STORAGE_KEY); } catch {}
}

async function unlockWith(password) {
  const data = await getEnvelope();
  const key = await deriveKey(password, data);
  const payload = await decryptWithKey(key, data);
  saveStoredKey(bytesToB64(new Uint8Array(await crypto.subtle.exportKey('raw', key))));
  await boot(payload);
}

function takePasswordFromLink() {
  const url = new URL(location.href);
  const pass = url.searchParams.get('pass');
  if (!pass) return '';
  url.searchParams.delete('pass');
  const rest = url.searchParams.toString();
  history.replaceState(null, '', url.pathname + (rest ? `?${rest}` : '') + url.hash);
  return pass;
}

async function start() {
  const fromLink = takePasswordFromLink();
  if (fromLink) {
    try {
      await unlockWith(fromLink);
      return;
    } catch {
      showForm(S.badLink);
      return;
    }
  }
  try {
    const data = await getEnvelope();
    const saved = readStoredKey();
    if (saved) {
      try {
        const key = await importSessionKey(saved);
        const payload = await decryptWithKey(key, data);
        saveStoredKey(saved);
        await boot(payload);
        return;
      } catch {
        clearStoredKey();
      }
    }
    showForm();
  } catch (error) {
    showForm(error.message);
  }
}

start();
