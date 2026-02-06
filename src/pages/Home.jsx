import React from 'react';
import { Link } from 'react-router-dom';

function Card({ title, text, to, meta }) {
  return (
    <Link className="card" to={to}>
      <div className="card-title">{title}</div>
      <div className="card-text">{text}</div>
      <div className="card-meta">{meta}</div>
    </Link>
  );
}

export default function Home({ topics }) {
  const startId = topics[0]?.id;
  return (
    <div className="page">
      <section className="hero">
        <div className="hero-glow" />
        <div className="hero-content">
          <div className="kicker">Manual de ensamblador • NASM • x86-64</div>
    
          <div className="hero-actions">
            <Link className="btn" to={`/t/${startId}`}>Empezar el manual</Link>
            <a className="btn secondary" href="#temario">Ver temario</a>
          </div>
          <div className="hero-badges">
            <span className="chip">✨ Markdown + código</span>
            <span className="chip">🧠 Syscalls + ABI</span>
            <span className="chip">🧪 Ejercicios</span>
          </div>
        </div>
      </section>

      <section className="grid" id="temario">
        {topics.slice(0, 6).map((t) => (
          <Card key={t.id} title={t.title} text={t.excerpt || 'Abrir sección'} to={`/t/${t.id}`} meta={(t.tags || []).slice(0, 3).join(' • ')} />
        ))}
      </section>

      <section className="callout">
        <div>
          <h2>¿Cómo lo uso en clase/expo?</h2>
          <ul>
            <li>Abre la sección, muestra el diagrama, y explica con el ejemplo de código.</li>
            <li>Usa el bloque “Checklist” al final de cada tema para hablar como pro.</li>
            <li>En ejercicios: presenta el problema, la idea y luego el ensamblador paso a paso.</li>
          </ul>
        </div>
        <div className="mini">
          <div className="mini-title">Atajos</div>
          <div className="mini-row"><span>Buscar</span><b>Ctrl + K</b></div>
          <div className="mini-row"><span>Inicio</span><b>Home</b></div>
          <div className="mini-row"><span>Tema</span><b>Prev/Next</b></div>
          <div className="mini-row"><span>Menú</span><b>☰</b></div>
        </div>
      </section>
    </div>
  );
}
