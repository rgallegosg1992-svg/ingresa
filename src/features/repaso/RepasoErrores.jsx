import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api';
import QuestionCard from '../../shared/QuestionCard';
import Results from '../sesion/Results';

export default function RepasoErrores() {
  const [questions, setQuestions] = useState(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const key = useRef(crypto.randomUUID());

  useEffect(() => {
    let live = true;
    api.academico.reviewErrors({ limit: 10 })
      .then((r) => live && setQuestions((r.data ?? []).map((q) => ({ ...q, id: q.pregunta_id }))))
      .catch((err) => live && setError(err.message));
    return () => { live = false; };
  }, []);

  if (result) return <Results result={result} questions={questions ?? []} />;

  if (questions && questions.length === 0) return (
    <main className="app page review-page">
      <header className="repaso-cabecera">
        <div><span className="eyebrow">REPASO DE ERRORES</span><h1 className="repaso-titulo">Tu bandeja de errores está limpia.</h1>
          <p>No tienes errores pendientes. Cuando falles una pregunta, aparecerá aquí.</p></div>
      </header>
      <Link className="primary-button" to="/app/camino">Volver a mi camino</Link>
    </main>
  );

  if (!questions?.length) return (
    <main className="app sesion-estudio"><section className="practice">
      <span className="eyebrow">REPASO DE ERRORES</span>
      <h1>{error ? 'No se pudo cargar el repaso' : 'Cargando tus errores'}</h1>
      {error && <div className="acceso-error" role="alert">{error}</div>}
      <Link to="/app/camino">Volver a mi camino</Link>
    </section></main>
  );

  const question = questions[index];
  const options = Array.isArray(question.opciones) ? question.opciones : [];
  const last = index === questions.length - 1;
  const chosen = answers[question.id];

  async function submit() {
    if (busy || questions.some((q) => answers[q.id] === undefined)) return;
    setBusy(true);
    setError('');
    try {
      const r = await api.academico.submitAttempt({
        tipo: 'revision_errores',
        clave_idempotencia: key.current,
        respuestas: questions.map((q) => ({ pregunta_id: q.id, opcion_elegida: answers[q.id] })),
      });
      setResult(r.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="app sesion-estudio">
      <section className="practice">
        <header className="lesson-top">
          <Link className="icon-btn" aria-label="Salir del repaso" to="/app/camino">×</Link>
          <div className="bar primary"><i style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div>
          <span className="lesson-count">{index + 1}/{questions.length}</span>
        </header>
        <div className="practice-meta"><span className="practice-title">Repaso de errores</span></div>
        <div className="mastery-strip" role="status"><span>TU REPASO</span><b>{questions.length} preguntas pendientes</b></div>
        <div className="question-area">
          <span className="q-topic">Pregunta {index + 1}</span>
          <QuestionCard question={{ ...question, opciones }} chosen={chosen}
            onChoose={(i) => setAnswers((current) => ({ ...current, [question.id]: i }))} />
        </div>
        {error && <div className="acceso-error" role="alert">{error}</div>}
        <div className="lesson-actions">
          {index > 0 && <button type="button" className="ghost-button" onClick={() => setIndex(index - 1)}>Anterior</button>}
          <button type="button" className="primary-button" disabled={chosen === undefined || busy}
            onClick={() => (last ? submit() : setIndex(index + 1))}>
            {busy ? 'Enviando...' : last ? 'Terminar repaso' : 'Siguiente'}
          </button>
        </div>
      </section>
    </main>
  );
}
