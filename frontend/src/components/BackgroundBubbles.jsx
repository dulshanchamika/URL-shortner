import React, { useEffect, useMemo, useRef, useState } from 'react';

// Simple animated bubbles using CSS only. Lightweight and perf-friendly.
export function BackgroundBubbles({ count = 14 }) {
  const bubbles = useMemo(() => {
    return Array.from({ length: count }).map((_, i) => {
      const size = Math.floor(60 + Math.random() * 140); // 60-200px
      const left = Math.random() * 100; // vw
      const delay = Math.random() * 8; // s
      const duration = 18 + Math.random() * 14; // 18-32s
      const blur = Math.random() < 0.5 ? 8 : 14;
      const opacity = 0.06 + Math.random() * 0.1; // 0.06 - 0.16
      return { id: i, size, left, delay, duration, blur, opacity };
    });
  }, [count]);

  return (
    <div className="bubbles" aria-hidden onMouseMove={undefined}>
      {bubbles.map(b => (
        <span
          key={b.id}
          className="bubble"
          style={{
            left: `${b.left}vw`,
            width: b.size,
            height: b.size,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.duration}s`,
            filter: `blur(${b.blur}px)`,
            opacity: b.opacity,
          }}
        />
      ))}
    </div>
  );
}
