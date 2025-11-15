import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LinkItem } from './LinkItem.jsx';

const containerVariants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.05 } }
};
const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 200, damping: 20 } }
};

export function LinksList({ items, onUpdate, onDelete }) {
  if (!items.length) return <div className="empty">No links yet. Create one above!</div>;
  return (
    <motion.div layout className="grid" variants={containerVariants} initial="hidden" animate="show">
      <AnimatePresence>
        {items.map(item => (
          <motion.div key={item._id || item.id} layout variants={itemVariants} exit={{ opacity: 0, y: -10 }}>
            <LinkItem item={item} onUpdate={onUpdate} onDelete={onDelete} />
          </motion.div>
        ))}
      </AnimatePresence>
    </motion.div>
  );
}
