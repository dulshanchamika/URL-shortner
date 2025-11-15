import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ShortenForm } from './components/ShortenForm.jsx';
import { LinksList } from './components/LinksList.jsx';
import { SearchBar } from './components/SearchBar.jsx';
import { ThemeToggle } from './components/ThemeToggle.jsx';
import { api } from './lib/api.js';
import { EmptyState } from './components/EmptyState.jsx';
import { SampleLinks } from './components/SampleLinks.jsx';
import { BackgroundBubbles } from './components/BackgroundBubbles.jsx';

export default function App() {
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('newest');

  useEffect(() => {
    (async () => {
      setLoading(true); setError(null);
      try { setLinks(await api.list()); }
      catch (e) { setError(e.message); }
      finally { setLoading(false); }
    })();
  }, []);

  function onCreated(item) { setLinks(prev => [item, ...prev]); }
  async function onDelete(id) {
    const secret = (await import('./lib/secrets.js')).linkSecrets.get(id);
    await api.remove(id, secret);
    setLinks(prev => prev.filter(x => (x._id || x.id) !== id));
  }
  function onUpdate(updated) {
    setLinks(prev => prev.map(x => (x._id || x.id) === (updated._id || updated.id) ? updated : x));
  }

  return (
    <>
      <BackgroundBubbles />
      <div className="container">
        <motion.header className="header" initial={{ y: -30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 120 }}>
          <div className="logo">🔗 Rovo Short</div>
          <div className="subtitle">Fast, simple URL shortener with QR codes</div>
          <div style={{ flex: 1 }} />
          <ThemeToggle />
        </motion.header>

      <ShortenForm onCreated={onCreated} />
      <SearchBar query={query} setQuery={setQuery} sort={sort} setSort={setSort} />
      {loading ? <div className="loading">Loading...</div> : error ? <div className="error">{error}</div> : (
        links.length ? (
          <LinksList items={applySearchSort(links, query, sort)} onUpdate={onUpdate} onDelete={onDelete} />
        ) : (
          <>
            <EmptyState />
            <SampleLinks />
          </>
        )
      )}
      </div>
    </>
  );
}

function applySearchSort(data, query, sort) {
  const q = (query || '').toLowerCase().trim();
  let items = data;
  if (q) {
    items = items.filter(x =>
      (x.title || '').toLowerCase().includes(q) ||
      (x.url || '').toLowerCase().includes(q) ||
      (x.slug || '').toLowerCase().includes(q)
    );
  }
  const byNewest = (a, b) => new Date(b.createdAt) - new Date(a.createdAt);
  const byOldest = (a, b) => new Date(a.createdAt) - new Date(b.createdAt);
  const byTitle = (a, b) => (a.title || '').localeCompare(b.title || '');
  const byVisits = (a, b) => (b.visits || 0) - (a.visits || 0);
  const sorters = { newest: byNewest, oldest: byOldest, title: byTitle, visits: byVisits };
  return [...items].sort(sorters[sort] || byNewest);
}
