import React, { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';

function Tag({ children }) {
  return <span className="tag">{children}</span>;
}

export default function Sidebar({ items, filteredItems, query, setQuery, open, onClose }) {
  const { pathname } = useLocation();
  const activeId = pathname.startsWith('/t/') ? pathname.split('/t/')[1] : null;

  const groups = useMemo(() => {
    // Group topics by their group key for a more "pro" navigation.
    const g = new Map();
    for (const t of items) {
      const key = t.group || 'Manual';
      if (!g.has(key)) g.set(key, []);
      g.get(key).push(t);
    }
    return Array.from(g.entries());
  }, [items]);

  const list = query.trim() ? filteredItems : items;
  const byId = new Map(list.map((t) => [t.id, t]));

  return (
    <aside className={open ? 'sidebar sidebar-open' : 'sidebar'}>
      <div className="sidebar-header">
        <div>
          <div className="sidebar-title">Índice</div>
          <div className="sidebar-sub">NASM x86-64 — modo pro</div>
        </div>
        <button className="icon-btn close-only" onClick={onClose} aria-label="Cerrar menú">
          ✕
        </button>
      </div>

      <div className="sidebar-search">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filtrar… (registros, syscall, stack)"
          aria-label="Filtrar temas"
        />
        {query.trim() && (
          <button className="ghost" onClick={() => setQuery('')} aria-label="Limpiar filtro">
            Limpiar
          </button>
        )}
      </div>

      <div className="sidebar-content">
        {!query.trim() &&
          groups.map(([groupName, groupTopics]) => (
            <div key={groupName} className="nav-group">
              <div className="nav-group-title">{groupName}</div>
              <nav className="nav">
                {groupTopics.map((t) => (
                  <Link
                    key={t.id}
                    to={`/t/${t.id}`}
                    className={t.id === activeId ? 'nav-link active' : 'nav-link'}
                    onClick={onClose}
                  >
                    <div className="nav-link-row">
                      <span className="nav-link-title">{t.title}</span>
                      {t.level && <span className={`badge ${t.level}`}>{t.level}</span>}
                    </div>
                    {t.excerpt && <div className="nav-link-excerpt">{t.excerpt}</div>}
                  </Link>
                ))}
              </nav>
            </div>
          ))}

        {query.trim() && (
          <div className="nav-group">
            <div className="nav-group-title">Resultados</div>
            <nav className="nav">
              {list.map((t) => (
                <Link
                  key={t.id}
                  to={`/t/${t.id}`}
                  className={t.id === activeId ? 'nav-link active' : 'nav-link'}
                  onClick={onClose}
                >
                  <div className="nav-link-row">
                    <span className="nav-link-title">{t.title}</span>
                    {t.level && <span className={`badge ${t.level}`}>{t.level}</span>}
                  </div>
                  <div className="nav-link-excerpt">{t.excerpt || 'Abrir sección'}</div>
                </Link>
              ))}

              {list.length === 0 && <div className="empty">No hay resultados. Prueba con “syscall”, “stack”, “ABI”…</div>}
            </nav>
          </div>
        )}
      </div>

      <div className="sidebar-footer">
        <div className="footer-card">
          <div className="footer-title">Tip rápido</div>
          <div className="footer-text">
            Usa <b>Ctrl + K</b> para buscar. Si estás en móvil, abre el menú con ☰.
          </div>
          <div className="footer-tags">
            <Tag>nasm</Tag>
            <Tag>x86-64</Tag>
            <Tag>linux</Tag>
            <Tag>syscalls</Tag>
          </div>
        </div>
      </div>

      <div className="backdrop" onClick={onClose} />
    </aside>
  );
}
