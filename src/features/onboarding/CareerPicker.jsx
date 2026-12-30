import { useState } from 'react';

const normalize = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function CareerPicker({ careers, selected, onSelect }) {
  const [query, setQuery] = useState('');
  const matches = careers.filter((career) => normalize(career).includes(normalize(query.trim())));

  return (
    <>
      {careers.length > 8 && (
        <label className="ob2-buscar">
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Busca tu carrera" aria-label="Busca tu carrera" />
        </label>
      )}
      <div className="ob2-carreras">
        {matches.map((career) => (
          <button key={career} type="button" aria-pressed={selected === career}
            className={`ob2-ficha ${selected === career ? 'selected' : ''}`} onClick={() => onSelect(career)}>
            <span>{career}</span>{selected === career && <i aria-hidden="true">✓</i>}
          </button>
        ))}
      </div>
      {!matches.length && <p className="ob2-nota">No encontré esa carrera. Prueba con otra palabra.</p>}
    </>
  );
}
