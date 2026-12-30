import { dailyTimes, levels, terms } from './options';
import { areas } from './areas';
import { universities } from './universities';

function Option({ className, selected, onClick, title, detail, extra }) {
  return (
    <button type="button" className={`${className} ${selected ? 'selected' : ''}`} aria-pressed={selected} onClick={onClick}>
      <span><b>{title}</b><small>{detail}</small>{extra && <em>{extra}</em>}</span>
      {selected && <i className="ob2-op-check" aria-hidden="true">✓</i>}
    </button>
  );
}

export default function FinalSteps({ step, draft, choose, onFinish, busy, error }) {
  if (step === 'postula') return (
    <div className="ob2-tiempos ob2-postula">
      {terms.map((t) => <Option key={t.id} className="ob2-tiempo" selected={draft.term === t.id} title={t.titulo} detail={t.detalle}
        onClick={() => choose({ term: t.id, modality: t.modalidad })} />)}
    </div>
  );
  if (step === 'nivel') return (
    <div className="ob2-niveles">
      {levels.map((l) => <Option key={l.id} className="ob2-nivel" selected={draft.level === l.id} title={l.label} detail={l.detail}
        onClick={() => choose({ level: l.id })} />)}
    </div>
  );
  if (step === 'tiempo') return (
    <div className="ob2-tiempos">
      {dailyTimes.map((t) => <Option key={t.minutes} className="ob2-tiempo" selected={draft.studyMinutes === t.minutes} title={t.label}
        detail={t.detail} extra={`${t.goal} ${t.goal === 1 ? 'lección' : 'lecciones'} al día`}
        onClick={() => choose({ studyMinutes: t.minutes, dailyGoal: t.goal })} />)}
    </div>
  );
  if (step !== 'listo') return null;
  const rows = [
    universities.find((u) => u.id === draft.university)?.name,
    draft.career || areas[draft.areaId]?.name,
    terms.find((t) => t.id === draft.term)?.titulo,
    levels.find((l) => l.id === draft.level)?.label,
    dailyTimes.find((t) => t.minutes === draft.studyMinutes)?.label,
  ].filter(Boolean);
  return (
    <>
      <article className="ob2-carne" aria-label="Resumen de tus respuestas">
        {rows.map((row) => <p key={row}>{row}</p>)}
      </article>
      {error && <div className="acceso-error">{error}</div>}
      <button className="primary-button" disabled={busy} onClick={onFinish}>{busy ? 'Un momento…' : 'Empezar'}</button>
    </>
  );
}
