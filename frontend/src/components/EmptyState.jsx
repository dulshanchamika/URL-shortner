import React from 'react';
import { motion } from 'framer-motion';

export function EmptyState() {
  return (
    <motion.div className="empty-state card" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="empty-title">Create your first short link</div>
      <div className="empty-sub">Paste a long URL above. You can add a title, customize the slug, and instantly get a QR code.</div>
      <ul className="empty-list">
        <li>Copy short URL in one click</li>
        <li>Download QR as PNG</li>
        <li>Search and sort your links</li>
      </ul>
    </motion.div>
  );
}
