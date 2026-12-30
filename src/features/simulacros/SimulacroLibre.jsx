import { useState } from 'react';
import { Link } from 'react-router-dom';
import QuestionCard from '../../shared/QuestionCard';
import { useExam } from './useExam';

const optionText = (q, value) => (typeof value === 'number' ? q.opciones?.[value] : value) ?? 'Sin responder';

export default function SimulacroLibre({ type, path, title = 'Simulacro libre', intro = '20 preguntas en 30 minutos. Uno por día.' }) {
  const { exam, answers, result, left, busy, error, start, choose, finish } = useExam(type, path);
  const [index, setIndex] = useState(0);
  const back = <Link to="/app/camino">Volver a mi camino</Link>;
  const reviewed = Array.isArray(result?.preguntas) ? result.preguntas : [];

  if (result) return (
    <main className="app sesion-estudio"><section className="result">
      <span className="eyebrow">{title.toUpperCase()}</span>
      <h1>{result.resumen?.correctas ?? 0} de {result.resumen?.total ?? reviewed.length}</h1>
      {reviewed.length > 0 ? <div className="result-review">{reviewed.map((q) => (
        <article key={q.pregunta_id} className="explain-box">
          <b>{q.correcta ? 'Correcta' : 'Por repasar'}</b><p>{q.enunciado}</p>
          {!q.correcta && <p>Respuesta correcta: {optionText(q, q.respuesta_correcta)}</p>}
          {q.explicacion && <p>{q.explicacion}</p>}
        </article>
      ))}</div> : <p>La evaluación terminó, pero el servidor no devolvió el detalle de las respuestas.</p>}
      <div className="result-actions">{back}</div>
    </section></main>
  );

  if (!exam) return (
    <main className="app page">
      <section className="practice">
        <span className="eyebrow">EVALUACIÓN</span><h1>{title}</h1><p>{intro}</p>
        {error && <div className="acceso-error" role="alert">{error}</div>}
        <div className="lesson-actions">
          <button className="primary-button" disabled={busy} onClick={start}>{busy ? 'Preparando...' : 'Empezar'}</button>{back}
        </div>
      </section>
    </main>
  );

  const questions = Array.isArray(exam.preguntas) ? exam.preguntas : [];
  if (questions.length === 0) return (
    <main className="app sesion-estudio"><section className="practice">
      <span className="eyebrow">{title.toUpperCase()}</span><h1>La evaluación no tiene preguntas</h1>
      <p>No se envió ninguna respuesta.</p>{back}
    </section></main>
  );

  const safeIndex = Math.min(index, questions.length - 1);
  const question = questions[safeIndex];
  const last = safeIndex === questions.length - 1;
  const answered = Object.keys(answers).length;
  const time = left == null ? '—:—' : `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}`;
  return (
    <main className="app sesion-estudio"><section className="practice">
      <header className="lesson-top">
        <Link className="icon-btn" aria-label="Salir de la evaluación" to="/app/camino">×</Link>
        <div className="bar primary"><i style={{ width: `${((safeIndex + 1) / questions.length) * 100}%` }} /></div>
        <span className="lesson-count">{safeIndex + 1}/{questions.length}</span>
      </header>
      <div className="practice-meta"><span className="practice-title">{title}</span><span className="lesson-count" role="timer">{time}</span></div>
      <div className="mastery-strip"><span>RESPUESTAS</span><b>{answered} de {questions.length}</b></div>
      <div className="question-area">
        <span className="q-topic">Pregunta {safeIndex + 1}</span>
        <h1 className="question-text">{question.enunciado}</h1>
        {question.imagen && <figure className="lesson-visual"><img src={question.imagen} alt="Figura de la pregunta" /></figure>}
        <div className="options">{(Array.isArray(question.opciones) ? question.opciones : []).map((option, optionIndex) => (
          <button type="button" key={`${option}-${optionIndex}`} className={answers[question.pregunta_id] === optionIndex ? 'selected' : ''}
            aria-pressed={answers[question.pregunta_id] === optionIndex} onClick={() => choose(question.pregunta_id, optionIndex)}>
            <span>{String.fromCharCode(65 + optionIndex)}</span><p>{option}</p>
          </button>
        ))}</div>
      </div>
      {error && <div className="acceso-error" role="alert">{error}</div>}
      <div className="lesson-actions">
        {safeIndex > 0 && <button type="button" className="ghost-button" disabled={busy} onClick={() => setIndex(safeIndex - 1)}>Anterior</button>}
        {!last && <button type="button" className="ghost-button" disabled={busy} onClick={() => setIndex(safeIndex + 1)}>Siguiente</button>}
        <button type="button" className="primary-button" disabled={busy || answered === 0} onClick={finish}>{busy ? 'Enviando...' : 'Entregar'}</button>
      </div>
    </section></main>
  );
}
