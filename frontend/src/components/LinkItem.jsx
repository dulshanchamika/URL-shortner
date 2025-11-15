import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { QRCodeCanvas as QRCode } from 'qrcode.react';
import { api } from '../lib/api.js';
import { linkSecrets } from '../lib/secrets.js';

export function LinkItem({ item, onUpdate, onDelete }) {
  const shortUrl = window.location.origin + '/' + item.slug;
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(item.title || '');
  const [url, setUrl] = useState(item.url);
  const qrRef = useRef(null);

  async function save() {
    const secret = linkSecrets.get(item._id || item.id);
    const updated = await api.update(item._id || item.id, { title, url }, secret);
    onUpdate(updated);
    setEditing(false);
  }

  function copyShort() {
    navigator.clipboard.writeText(shortUrl);
  }

  function downloadQR() {
    const canvas = qrRef.current?.querySelector('canvas');
    if (!canvas) return;
    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `qr-${item.slug}.png`;
    link.click();
  }

  return (
    <motion.div className="card link-item" layout initial={{ opacity: 0, y: 10, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} whileHover={{ y: -2, scale: 1.01 }} transition={{ type: 'spring', stiffness: 200, damping: 20 }}>
      <div className="top">
        <div className="meta">
          <div className="title">{editing ? <input value={title} onChange={e => setTitle(e.target.value)} /> : (item.title || 'Untitled')}</div>
          <a className="short" href={shortUrl} target="_blank" rel="noreferrer">{shortUrl}</a>
        </div>
        <div className="actions">
          <button onClick={copyShort}>Copy</button>
          {editing ? (
            <>
              <button onClick={save} className="primary">Save</button>
              <button onClick={() => setEditing(false)}>Cancel</button>
            </>
          ) : (
            <>
              <button onClick={() => setEditing(true)}>Edit</button>
              <button className="danger" onClick={() => onDelete(item._id || item.id)}>Delete</button>
            </>
          )}
        </div>
      </div>
      <div className="url-row">
        {editing ? (
          <input className="full" value={url} onChange={e => setUrl(e.target.value)} />
        ) : (
          <span className="full url">{item.url}</span>
        )}
      </div>
      <div className="qr" ref={qrRef}>
        <QRCode value={shortUrl} size={128} includeMargin={true} />
        <button onClick={downloadQR}>Download QR</button>
      </div>
    </motion.div>
  );
}
