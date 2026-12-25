// Парольный вход для статической сборки.
// Данные лежат в payload.enc (AES-256-GCM), ключ выводится из пароля через PBKDF2.
const STORAGE_KEY = 'trip-session-key';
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
  .unlock-mark {
    width: 42px; height: 42px; border-radius: 11px;
    display: grid; place-items: center; background: #1f5f8b; margin-bottom: 17px;
  }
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
  const response = await fetch('payload.enc?v=56eb114584c0', { cache: 'no-store' });
  if (!response.ok) throw Error('Не удалось загрузить защищённые данные');
  envelope = await response.json();
  if (envelope?.v !== 1) throw Error('Неизвестный формат данных');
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
  text.textContent = 'Строим маршрут…';
  loading.append(mark, text);
  return import('./app.js?v=5c084337dece');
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
    <span class="unlock-mark" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="white" stroke-width="1.8"><rect x="4" y="10" width="16" height="11" rx="2.5"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/><circle cx="12" cy="15.5" r="1.4" fill="white" stroke="none"/></svg></span>
    <h1>Личный маршрут</h1>
    <p>Это защищённая страница. Введите ключ, чтобы открыть даты, события и карту поездки.</p>
    <label for="unlock-password">Ключ доступа</label>
    <input id="unlock-password" type="password" autocomplete="current-password" required>
    <button type="submit">Открыть маршрут</button>
    <p class="unlock-error" id="unlock-error" role="alert"></p>
    <p class="unlock-note">Данные зашифрованы в браузере: ключ не передаётся на сервер и не хранится в репозитории. Ссылка вида <code>?pass=…</code> открывает страницу сразу — параметр убирается из адресной строки.</p>
  `;
  loading.append(form);
  const input = form.querySelector('input');
  const button = form.querySelector('button');
  input.focus();
  form.addEventListener('submit', async event => {
    event.preventDefault();
    const password = input.value;
    if (!password) return;
    button.disabled = true;
    button.textContent = 'Проверяем…';
    showError('');
    try {
      await unlockWith(password);
    } catch {
      button.disabled = false;
      button.textContent = 'Открыть маршрут';
      input.select();
      showError('Неверный ключ. Попробуйте ещё раз.');
    }
  });
  if (message) showError(message);
}

async function unlockWith(password) {
  const data = await getEnvelope();
  const key = await deriveKey(password, data);
  const payload = await decryptWithKey(key, data);
  sessionStorage.setItem(STORAGE_KEY, bytesToB64(new Uint8Array(await crypto.subtle.exportKey('raw', key))));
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
      showForm('Ключ из ссылки не подошёл. Введите ключ вручную.');
      return;
    }
  }
  try {
    const data = await getEnvelope();
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        const key = await importSessionKey(saved);
        await boot(await decryptWithKey(key, data));
        return;
      } catch {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    }
    showForm();
  } catch (error) {
    showForm(error.message);
  }
}

start();
