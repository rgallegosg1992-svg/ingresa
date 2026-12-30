import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import FinalSteps from './FinalSteps';
import { savePlan } from './savePlan';
import { universities } from './universities';
import { loadDraft, saveDraft } from './draft';
import { areas } from './areas';
import { header } from './headers';
import CareerPicker from './CareerPicker';

const STEPS = ['universidad', 'nombre', 'area', 'carrera', 'postula', 'nivel', 'tiempo', 'listo'];

const DEFAULT_AREA = { uni: 'UNI', unalm: 'UNALM', beca18: 'B18' };
const SHARED_EXAM = {
  unalm: 'No hay áreas: el examen es el mismo para todas las carreras.',
  uni: 'Tu carrera define tu meta; el temario general mantiene los mismos 17 mundos.',
};

export default function Onboarding() {
  const [draft, setDraft] = useState(loadDraft);
  const [index, setIndex] = useState(0);
  const step = STEPS[index];
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const name = (draft.name ?? '').trim();
  const { tag, title, help } = header(step, draft);
  const finish = async () => {
    setBusy(true);
    setError('');
    saveDraft({ ...draft, pending: true });
    try {
      navigate((await savePlan()) ? '/app/camino' : '/app/registro');
    } catch (err) {
      setError(err.message || 'No se pudo guardar tu plan.');
      setBusy(false);
    }
  };
  const choose = (patch) => { update(patch); setIndex(index + 1); };
  const areaOptions = draft.university === 'pucp' ? ['PUCPC', 'PUCPL'] : ['A', 'B', 'C', 'D', 'E'];
  const update = (patch) => setDraft((current) => saveDraft({ ...current, ...patch }));

  return (
    <section className={`onboarding ob2 ob2-paso-${step}`}>
      <div className="ob2-cielo">
        <header className="onboarding-top ob2-top">
          <div className="brand small">fija<span>.</span></div>
          <ol className="ob2-ruta" aria-label={`Paso ${index + 1} de ${STEPS.length}`}>
            {STEPS.map((id, i) => (
              <li key={id} className={i < index ? 'hecho' : i === index ? 'actual' : ''} aria-hidden="true">
                <span>{i < index ? '✓' : i === STEPS.length - 1 ? '★' : i + 1}</span>
              </li>
            ))}
          </ol>
          <span className="lesson-count">{index + 1}/{STEPS.length}</span>
        </header>
        <div className="ob2-hero">
          <div className="ob2-globo">
            <span className="eyebrow">{tag}</span>
            <h1>{title}</h1>
            {help && <p aria-live="polite">{help}</p>}
          </div>
        </div>
      </div>
      <div className="onboarding-body">
        {step === 'universidad' && (
          <div className="ob2-opciones dos">
            {universities.map((u) => (
              <button key={u.id} type="button" aria-disabled={!u.available} aria-pressed={draft.university === u.id}
                className={`ob2-op ${draft.university === u.id ? 'selected' : ''} ${u.available ? '' : 'bloqueada program-locked'}`}
                onClick={() => { if (u.available) { update({ university: u.id, areaId: DEFAULT_AREA[u.id] ?? '', career: '' }); setIndex(1); } }}>
                <div><b>{u.name}</b><small>{u.available ? u.blurb : 'Próximamente'}</small></div>
                {draft.university === u.id && <i className="ob2-op-check" aria-hidden="true">✓</i>}
              </button>
            ))}
          </div>
        )}
        {step === 'nombre' && (
          <div className="ob2-nombre">
            <label className="ob2-nombre-campo">
              <span className={`ob2-inicial ${name ? 'con-letra' : ''}`} aria-hidden="true">{name.charAt(0).toLocaleUpperCase('es') || '?'}</span>
              <input className="field" autoFocus aria-label="Tu nombre" placeholder="Tu nombre" value={draft.name ?? ''}
                onChange={(e) => update({ name: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && name.length >= 2 && setIndex(2)} />
            </label>
            <p className="ob2-nota">Así te va a llamar Fija en tus lecciones.</p>
            <button className="primary-button" disabled={name.length < 2} onClick={() => setIndex(2)}>Continuar</button>
          </div>
        )}
        {step === 'area' && draft.university === 'beca18' && (
          <CareerPicker careers={areas.B18.careers} selected={draft.career} onSelect={(career) => choose({ career })} />
        )}
        {step === 'area' && SHARED_EXAM[draft.university] && (
          <div className="ob2-info">
            <div className="explain-box">{SHARED_EXAM[draft.university]}</div>
            <button className="primary-button" onClick={() => setIndex(index + 1)}>Continuar</button>
          </div>
        )}
        {step === 'area' && ['unmsm', 'pucp'].includes(draft.university) && (
          <div className="ob2-opciones">
            {areaOptions.map((id) => (
              <button key={id} type="button" aria-pressed={draft.areaId === id} className={`ob2-op ${draft.areaId === id ? 'selected' : ''}`}
                onClick={() => choose({ areaId: id, career: '' })}>
                <div><b>{areas[id].name}</b><small>{areas[id].blurb}</small></div>
              </button>
            ))}
          </div>
        )}
        {step === 'carrera' && draft.university === 'beca18' && (
          <div className="ob2-info">
            <div className="explain-box">30 preguntas de matemática y 30 de lectura. Las respuestas incorrectas no descuentan puntos.</div>
            <button className="primary-button" onClick={() => setIndex(index + 1)}>Continuar</button>
          </div>
        )}
        {step === 'carrera' && draft.university !== 'beca18' && areas[draft.areaId] && (
          <CareerPicker careers={areas[draft.areaId].careers} selected={draft.career} onSelect={(career) => choose({ career })} />
        )}
        <FinalSteps step={step} draft={draft} choose={choose} onFinish={finish} busy={busy} error={error} />
        {index > 0 && <button className="ghost-button" onClick={() => setIndex(index - 1)}>Volver</button>}
      </div>
    </section>
  );
}
