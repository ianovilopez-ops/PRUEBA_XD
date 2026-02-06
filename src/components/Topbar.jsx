import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

function Icon({ name }) {
  const common = { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', xmlns: 'http://www.w3.org/2000/svg' };
  switch (name) {
    case 'menu':
      return (
        <svg {...common}>
          <path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'search':
      return (
        <svg {...common}>
          <path d="M21 21l-4.3-4.3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          <path d="M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14Z" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
    case 'sun':
      return (
        <svg {...common}>
          <path d="M12 18a6 6 0 1 0 0-12 6 6 0 0 0 0 12Z" stroke="currentColor" strokeWidth="2" />
          <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M4.93 19.07l1.41-1.41M17.66 6.34l1.41-1.41" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'moon':
    default:
      return (
        <svg {...common}>
          <path d="M21 13.2A8 8 0 0 1 10.8 3a6.5 6.5 0 1 0 10.2 10.2Z" stroke="currentColor" strokeWidth="2" />
        </svg>
      );
  }
}

export default function Topbar({ onMenu, query, setQuery, theme, onThemeToggle }) {
  const inputRef = useRef(null);
  const [hint, setHint] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    // Ctrl/Cmd + K focuses search.
    const onKey = (e) => {
      const isK = e.key?.toLowerCase?.() === 'k';
      if ((e.ctrlKey || e.metaKey) && isK) {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select?.();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    // Small UX: show shortcut hint after first navigation.
    if (pathname !== '/') setHint(true);
  }, [pathname]);

  return (
    <header className="topbar">
      <div className="topbar-left">
        <button className="icon-btn" onClick={onMenu} aria-label="Abrir menú">
          <Icon name="menu" />
        </button>
        <Link className="brand" to="/">
          Manual <span>NASM</span>
        </Link>
      </div>

      <div className="topbar-search">
        <span className="search-icon" aria-hidden>
          <Icon name="search" />
        </span>
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Buscar temas, tags o conceptos…"
          aria-label="Buscar"
        />
        {hint && <span className="kbd">Ctrl K</span>}
      </div>

      <div className="topbar-right">
        <button className="icon-btn" onClick={onThemeToggle} aria-label="Cambiar tema">
          {theme === 'dark' ? <Icon name="sun" /> : <Icon name="moon" />}
        </button>
        <a className="pill" href="/go">Empezar</a>
      </div>
    </header>
  );
}
