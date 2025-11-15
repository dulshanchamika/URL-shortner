import React from 'react';
import { motion } from 'framer-motion';

const samples = [
  { id: 's1', title: 'My Portfolio', slug: 'me', url: 'https://your-portfolio.example.com' },
  { id: 's2', title: 'GitHub Repo', slug: 'repo', url: 'https://github.com/your/repo' },
  { id: 's3', title: 'Product Page', slug: 'product', url: 'https://example.com/product' },
];

export function SampleLinks() {
  return (
    <motion.div layout className="grid" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {samples.map(s => (
        <div className="card link-item skeleton" key={s.id}>
          <div className="top">
            <div className="meta">
              <div className="title shimmer" style={{ width: '60%' }} />
              <div className="short shimmer" style={{ width: '80%', height: 14, borderRadius: 6 }} />
            </div>
            <div className="actions">
              <div className="btn shimmer" />
              <div className="btn shimmer" />
            </div>
          </div>
          <div className="url-row">
            <div className="full shimmer" style={{ height: 14, borderRadius: 6 }} />
          </div>
          <div className="qr">
            <div className="qrbox shimmer" />
            <div className="btn shimmer" style={{ width: 120 }} />
          </div>
        </div>
      ))}
    </motion.div>
  );
}
