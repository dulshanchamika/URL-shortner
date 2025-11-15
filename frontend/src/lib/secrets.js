const KEY = 'link_secrets_v1';

function load() {
  try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch { return {}; }
}
function save(map) { localStorage.setItem(KEY, JSON.stringify(map)); }

export const linkSecrets = {
  get(id) { const m = load(); return m[id] || null; },
  set(id, secret) { const m = load(); m[id] = secret; save(m); },
  remove(id) { const m = load(); delete m[id]; save(m); }
};
