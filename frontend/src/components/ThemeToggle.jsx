import React, { useEffect, useState } from 'react';

const KEY = 'theme_pref_v1';
const getPref = () => typeof localStorage !== 'undefined' ? (localStorage.getItem(KEY) || 'dark') : 'dark';
const setPref = (v) => { try { localStorage.setItem(KEY, v); } catch {} };

export function ThemeToggle() {
  const [theme, setTheme] = useState(getPref());

  useEffect(() => {
    document.body.classList.remove('theme-dark', 'theme-light');
    document.body.classList.add(theme === 'light' ? 'theme-light' : 'theme-dark');
    setPref(theme);
  }, [theme]);

  const isLight = theme === 'light';
  const next = isLight ? 'dark' : 'light';

  return (
    <button
      className="theme-toggle"
      aria-label={`Switch to ${next} mode`}
      title={`Switch to ${next} mode`}
      onClick={() => setTheme(next)}
    >
      <span className="track">
        <span className="thumb" data-mode={theme}>{isLight ? '☀️' : '🌙'}</span>
      </span>
      <span className="label">{isLight ? 'Light' : 'Dark'}</span>
    </button>
  );
}
