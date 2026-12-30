function Node({ item, index, next, onOpen }) {
  const done = item.completado;
  const locked = !done && !next;
  return (
    <button type="button" className={`node-row ${index % 2 ? 'right' : 'left'}`} aria-disabled={locked}
      onClick={() => !locked && onOpen(item)}>
      <span aria-hidden="true" className={`node leccion ${done ? 'done' : ''} ${next ? 'next' : ''} ${locked ? 'locked' : ''}`}>
        <span className="node-icon">{done ? '✓' : item.orden}</span>
        {next && <span className="node-pulse" />}
      </span>
      <span className="node-label">
        {(done || next) && <span className="fundamentos-estado">{done ? 'Completada' : 'Siguiente paso'}</span>}
        <b>{item.titulo}</b>
        <small>{locked ? 'Primero termina el paso anterior' : item.subtitulo || item.curso}</small>
      </span>
    </button>
  );
}

export default function WeekUnit({ week, items, nextId, open, onToggle, onOpen }) {
  const completed = items.filter((i) => i.completado).length;
  return (
    <div className={`unit unit-camino ${items.some((i) => i.id === nextId) ? 'current' : ''}`}>
      <button type="button" className="unit-head" aria-expanded={open} onClick={onToggle}>
        <div className="unit-badge">{week}</div>
        <div className="unit-title">
          <b>Semana {week}</b>
          <div className="unit-bar"><i style={{ width: `${(completed / items.length) * 100}%` }} /></div>
        </div>
        <div className="unit-count">{completed}/{items.length}<i className={`chevron ${open ? 'open' : ''}`} aria-hidden="true" /></div>
      </button>
      {open && (
        <div className="nodes nodes-zigzag">
          {items.map((item, index) => (
            <Node key={item.id} item={item} index={index} next={item.id === nextId} onOpen={onOpen} />
          ))}
        </div>
      )}
    </div>
  );
}
