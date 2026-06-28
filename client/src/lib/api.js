// Client REST minimale. I path sono relativi (/api/...) e Vite fa da proxy al backend.
export async function getJSON(path) {
  const res = await fetch(path, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

// URL del WebSocket prezzi (relativo all'host corrente, proxato da Vite verso :4000).
export function wsUrl(path = '/ws') {
  const proto = window.location.protocol === 'https:' ? 'wss' : 'ws';
  return `${proto}://${window.location.host}${path}`;
}
