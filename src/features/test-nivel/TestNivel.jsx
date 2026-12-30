import { useState } from 'react';
import { Link } from 'react-router-dom';
import { publicPost } from '../../shared/apiCompat';
import QuestionCard from '../../shared/QuestionCard';
import { universities } from '../onboarding/universities';

export default function TestNivel() {
  const [university, setUniversity] = useState('');
  const [area, setArea] = useState('');
  const [test, setTest] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const needsArea = university === 'unmsm';

  async function run(action) {
    setBusy(true);
    setError('');
    try { await action(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }
  const start = () => run(async () => {
    setTest(await publicPost('test-de-nivel/publico/generar', { universidad: university, area: needsArea ? area : null }));
  });
  const submit = () => run(async () => {
    const respuestas = Object.entries(answers).map(([id, option]) => ({ pregunta_id: Number(id), opcion_elegida: option }));
    setResult(await publicPost(`test-de-nivel/publico/${test.sesion_id}/entregar`, { respuestas }));
  });
  const message = error && <div className="acceso-error">{error}</div>;

  if (result) return (
    <main className="page">
      <span className="eyebrow">TEST DE NIVEL</span>
      <h1>{result.correctas} de {result.total} · {result.porcentaje}%</h1>
      {result.por_curso.map((c) => (
        <div key={c.curso_id} className="course-progress">
          <div className="cp-head"><b>{c.curso}</b><span>{c.porcentaje}%</span></div>
          <div className="bar primary"><i style={{ width: `${c.porcentaje}%` }} /></div>
        </div>
      ))}
      <Link className="primary-button" to="/app/onboarding">Armar mi plan</Link>
    </main>
  );

  if (!test) return (
    <main className="page">
      <span className="eyebrow">TEST DE NIVEL · GRATIS · SIN REGISTRO</span>
      <h1>¿Cómo andas hoy?</h1>
      <select className="field" aria-label="Universidad" value={university} onChange={(e) => setUniversity(e.target.value)}>
        <option value="">Elige tu universidad</option>
        {universities.filter((u) => u.available).map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}
      </select>
      {needsArea && (
        <select className="field" aria-label="Área" value={area} onChange={(e) => setArea(e.target.value)}>
          <option value="">Elige tu área</option>
          {['A', 'B', 'C', 'D', 'E'].map((a) => <option key={a} value={a}>Área {a}</option>)}
        </select>
      )}
      {message}
      <button className="primary-button" disabled={!university || (needsArea && !area) || busy} onClick={start}>
        {busy ? 'Preparando…' : 'Empezar'}
      </button>
    </main>
  );

  const question = test.preguntas[index];
  const last = index === test.preguntas.length - 1;
  const chosen = answers[question.pregunta_id];
  return (
    <main className="app">
      <span className="eyebrow">{question.curso} · {index + 1}/{test.preguntas.length}</span>
      <QuestionCard question={question} chosen={chosen} onChoose={(i) => setAnswers({ ...answers, [question.pregunta_id]: i })} />
      {message}
      <button className="primary-button" disabled={chosen === undefined || busy} onClick={() => (last ? submit() : setIndex(index + 1))}>
        {busy ? 'Enviando…' : last ? 'Terminar' : 'Siguiente'}
      </button>
    </main>
  );
}
