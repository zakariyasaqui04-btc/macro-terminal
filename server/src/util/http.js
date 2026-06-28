// fetch con timeout + retry leggero. Centralizza User-Agent e gestione errori
// cosi' ogni adapter resta pulito.
const DEFAULT_TIMEOUT_MS = 9000;
const UA =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 ' +
  '(KHTML, like Gecko) Chrome/124.0 Safari/537.36 CryptoNewsTerminal/0.1';

export async function fetchWithTimeout(url, opts = {}) {
  const { timeout = DEFAULT_TIMEOUT_MS, ...rest } = opts;
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(url, {
      ...rest,
      signal: ctrl.signal,
      headers: { 'User-Agent': UA, Accept: '*/*', ...(rest.headers || {}) },
    });
    return res;
  } finally {
    clearTimeout(t);
  }
}

export async function fetchJson(url, opts = {}) {
  const { retries = 1, ...rest } = opts;
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(url, rest);
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} @ ${url}`);
      return await res.json();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await sleep(400 * (attempt + 1));
    }
  }
  throw lastErr;
}

export async function fetchText(url, opts = {}) {
  const { retries = 1, ...rest } = opts;
  let lastErr;
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetchWithTimeout(url, rest);
      if (!res.ok) throw new Error(`HTTP ${res.status} ${res.statusText} @ ${url}`);
      return await res.text();
    } catch (err) {
      lastErr = err;
      if (attempt < retries) await sleep(400 * (attempt + 1));
    }
  }
  throw lastErr;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
