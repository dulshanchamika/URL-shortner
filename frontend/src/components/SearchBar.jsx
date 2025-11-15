import React from 'react';
import { motion } from 'framer-motion';

export function SearchBar({ query, setQuery, sort, setSort }) {
  return (
    <motion.div className="card form" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="row two">
        <input
          placeholder="Search by title, URL, or slug"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="title">Title (A→Z)</option>
          <option value="visits">Most visits</option>
        </select>
      </div>
    </motion.div>
  );
}
