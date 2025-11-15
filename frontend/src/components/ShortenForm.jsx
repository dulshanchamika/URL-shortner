import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { api } from '../lib/api.js';
import confetti from 'canvas-confetti';
import { linkSecrets } from '../lib/secrets.js';

export function ShortenForm({ onCreated }) {
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [customSlug, setCustomSlug] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  async function submit(e) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const created = await api.shorten({ url, title, customSlug: customSlug || undefined });
      if (created && created.id) linkSecrets.set(created.id || created._id, created.secret);
      if (created && created._id) linkSecrets.set(created._id, created.secret);
      setUrl(''); setTitle(''); setCustomSlug('');
      onCreated(created);
      // celebratory confetti
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.2 } });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <motion.form className="card form" onSubmit={submit} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
      <div className="row">
        <input type="url" required placeholder="https://example.com" value={url} onChange={e => setUrl(e.target.value)} />
      </div>
      <div className="row two">
        <input type="text" placeholder="Title (optional)" value={title} onChange={e => setTitle(e.target.value)} />
        <input type="text" placeholder="Custom slug (optional)" value={customSlug} onChange={e => setCustomSlug(e.target.value)} />
      </div>
      <div className="row actions">
        <button className="primary" disabled={busy}>Shorten</button>
        {error && <div className="error">{error}</div>}
      </div>
    </motion.form>
  );
}
