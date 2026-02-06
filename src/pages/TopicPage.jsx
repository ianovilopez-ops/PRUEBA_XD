import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';

function Breadcrumbs({ title }) {
  return (
    <div className="breadcrumbs">
      <Link to="/">Inicio</Link>
      <span>›</span>
      <span>{title}</span>
    </div>
  );
}

function Callout({ type = 'info', children }) {
  return <div className={`callout-box ${type}`}>{children}</div>;
}

export default function TopicPage({ topics }) {
  const { id } = useParams();
  const idx = topics.findIndex((t) => t.id === id);
  const topic = topics[idx];
  const prev = idx > 0 ? topics[idx - 1] : null;
  const next = idx >= 0 && idx < topics.length - 1 ? topics[idx + 1] : null;

  const components = useMemo(
    () => ({
      h2: ({ children }) => <h2 className="h2">{children}</h2>,
      h3: ({ children }) => <h3 className="h3">{children}</h3>,
      code: ({ inline, className, children }) => {
        if (inline) return <code className="inline-code">{children}</code>;
        return <code className={className}>{children}</code>;
      },
      blockquote: ({ children }) => <blockquote className="quote">{children}</blockquote>,
      table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
      // Custom simple syntax for callouts: lines starting with [!TIP] etc.
      p: ({ children }) => <p>{children}</p>,
    }),
    []
  );

  if (!topic) {
    return (
      <div className="page">
        <div className="content-card">
          <h1>Sección no encontrada</h1>
          <p>Ese tema no existe en el índice. Vuelve al inicio o usa la búsqueda.</p>
          <Link className="btn" to="/">Ir al inicio</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <Breadcrumbs title={topic.title} />

      <div className="content-card">
        <div className="content-head">
          <div>
            <h1 className="title">{topic.title}</h1>
            <div className="meta">
              <span className="pill2">{topic.level || 'core'}</span>
              {topic.tags?.slice(0, 6).map((t) => (
                <span key={t} className="pill2 ghost">#{t}</span>
              ))}
            </div>
          </div>
          {topic.image && (
            <img className="topic-img" src={topic.image} alt={`Diagrama: ${topic.title}`} />
          )}
        </div>

        {topic.summary && (
          <Callout type="tip">
            <b>Idea clave:</b> {topic.summary}
          </Callout>
        )}

        <article className="markdown">
          <ReactMarkdown remarkPlugins={[remarkGfm]} rehypePlugins={[rehypeHighlight]} components={components}>
            {topic.content}
          </ReactMarkdown>
        </article>

        {topic.checklist?.length ? (
          <div className="check">
            <div className="check-title">Checklist para exponer (hablar como pro)</div>
            <ul>
              {topic.checklist.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="nav-nextprev">
          {prev ? (
            <Link className="nav-btn" to={`/t/${prev.id}`}>
              <div className="nav-small">Anterior</div>
              <div className="nav-big">← {prev.title}</div>
            </Link>
          ) : <div />}

          {next ? (
            <Link className="nav-btn" to={`/t/${next.id}`}>
              <div className="nav-small">Siguiente</div>
              <div className="nav-big">{next.title} →</div>
            </Link>
          ) : <div />}
        </div>
      </div>
    </div>
  );
}
