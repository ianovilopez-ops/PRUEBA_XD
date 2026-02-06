import React, { useEffect, useMemo, useState } from 'react';
import { BrowserRouter, Route, Routes, Navigate, useLocation } from 'react-router-dom';
import { manual } from './data/manual.js';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Home from './pages/Home.jsx';
import TopicPage from './pages/TopicPage.jsx';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    // Smooth scroll to top on navigation.
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);
  return null;
}

export default function App() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme', theme);
  }, [theme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return manual;
    return manual.filter((t) => {
      const haystack = `${t.title} ${t.tags?.join(' ') || ''} ${t.excerpt || ''}`.toLowerCase();
      return haystack.includes(q) || t.id.toLowerCase().includes(q);
    });
  }, [query]);

  const firstId = (filtered[0] || manual[0])?.id;

  return (
    <BrowserRouter>
      <ScrollToTop />
      <div className="app-shell">
        <Sidebar
          items={manual}
          filteredItems={filtered}
          query={query}
          setQuery={setQuery}
          open={drawerOpen}
          onClose={() => setDrawerOpen(false)}
        />

        <div className="app-main">
          <Topbar
            query={query}
            setQuery={setQuery}
            onMenu={() => setDrawerOpen((v) => !v)}
            theme={theme}
            onThemeToggle={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          />

          <Routes>
            <Route path="/" element={<Home topics={manual} />} />
            <Route path="/t/:id" element={<TopicPage topics={manual} />} />
            <Route path="/go" element={<Navigate to={`/t/${firstId}`} replace />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>
      </div>
    </BrowserRouter>
  );
}
