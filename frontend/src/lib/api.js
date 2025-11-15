export const api = {
  async list() {
    const res = await fetch('/api/links');
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || 'Failed to load links');
    return j;
  },
  async shorten(data) {
    const res = await fetch('/api/shorten', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data) });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || 'Failed to shorten');
    return j; // includes secret
  },
  async update(id, data, secret) {
    const res = await fetch(`/api/links/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...data, secret }) });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || 'Failed to update');
    return j;
  },
  async remove(id, secret) {
    const res = await fetch(`/api/links/${id}`, { method: 'DELETE', headers: { 'X-Link-Secret': secret } });
    const j = await res.json();
    if (!res.ok) throw new Error(j.error || 'Failed to delete');
    return j;
  }
};
