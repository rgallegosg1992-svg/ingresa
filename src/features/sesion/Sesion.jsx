import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useStudyPlan } from '../camino/useStudyPlan';
import LessonTheory from './LessonTheory';
import Results from './Results';
import { useSession } from './useSession';

function Message({ children }) {
  return <main className="app sesion-estudio"><section className="practice">{children}<Link to="/app/camino">Volver a mi camino</Link></section></main>;
}

export default function Sesion() {
  const { nodoId } = useParams();
  const navigate = useNavigate();
  const { loading, plan, error: planError } = useStudyPlan();
  const item = useMemo(() => plan?.items.find((entry) => String(entry.nodo_id) === nodoId), [plan, nodoId]);
  const { lesson, lessonLoading, questions, error, result, busy, submit } = useSession(item);
  const [theoryComplete, setTheoryComplete] = useState(false);
  const [localLesson, setLocalLesson] = useState(null);
  const [localLessonLoading, setLocalLessonLoading] = useState(false);
  const [localLessonReady, setLocalLessonReady] = useState(false);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    setTheoryComplete(false);
    setIndex(0);
    setAnswers({});
  }, [nodoId]);

  const hasPublishedLesson = Array.isArray(lesson?.steps) && lesson.steps.length > 0;
  useEffect(() => {
    if (!item || lessonLoading || hasPublishedLesson) {
      setLocalLesson(null);
      setLocalLessonLoading(false);
      setLocalLessonReady(!item || hasPublishedLesson);
      return undefined;
    }
    let live = true;
    setLocalLesson(null);
    setLocalLessonLoading(true);
    import('./lessonCatalog')
      .then(({ getLocalLesson }) => live && setLocalLesson(getLocalLesson(item, plan?.items, plan)))
      .catch(() => live && setLocalLesson(null))
      .finally(() => {
        if (!live) return;
        setLocalLessonLoading(false);
        setLocalLessonReady(true);
      });
    return () => { live = false; };
  }, [item, lessonLoading, hasPublishedLesson, plan?.items]);

  if (result) return <Results result={result} questions={questions ?? []} />;
  if (loading) return <Message><p>Cargando.</p></Message>;
  if (planError || !item) return <Message><p>{planError || 'Este tema no está en tu plan.'}</p></Message>;
  if (lessonLoading) return <Message><p>Preparando la lección.</p></Message>;

  if (localLessonLoading) return <Message><p>Preparando la lecci�n.</p></Message>;

  const publishedSteps = Array.isArray(lesson?.steps) ? lesson.steps : [];
  const steps = publishedSteps.length ? publishedSteps : (localLesson?.steps ?? []);
  if (!theoryComplete && steps.length > 0) {
    return <LessonTheory key={nodoId} item={item} steps={steps} onComplete={() => setTheoryComplete(true)} />;
  }

  // Una lección sin teoría publicada no debe saltar directamente a la práctica.
  // El APK abre primero la secuencia de lección del tema; aquí el contenido
  // debe venir de Supabase y no se debe completar con texto inventado.
  if (steps.length === 0) return <main className="app sesion-estudio">
    <section className="practice">
      <header className="lesson-top">
        <button type="button" className="icon-btn" aria-label="Volver a mi camino" onClick={() => navigate('/app/camino')}>
          x
        </button>
        <div className="bar primary"><i style={{ width: '0%' }} /></div>
        <span className="lesson-count">Lección</span>
      </header>
      <div className="practice-meta">
        <span className="practice-title">{item.titulo}</span>
      </div>
      <div className="question-area">
        <span className="q-topic">{item.curso}</span>
        <h1 className="question-text">La lección de este tema aún no está publicada.</h1>
        <p>Vuelve a Mi camino cuando el contenido esté disponible.</p>
      </div>
      <div className="lesson-actions">
        <button type="button" className="primary-button" onClick={() => navigate('/app/camino')}>
          Volver a Mi camino
        </button>
      </div>
    </section>
  </main>;

  if (!questions) return <Message><p>{error || 'Preparando preguntas.'}</p></Message>;
  if (!questions.length) return <Message>
    <h1>No hay ejercicios disponibles</h1>
    <p>Vuelve a tu camino para elegir otra lección. No se ha registrado progreso ni monedas.</p>
  </Message>;

  const question = questions[index];
  const options = Array.isArray(question.opciones) ? question.opciones : [];
  const last = index === questions.length - 1;
  const chosen = answers[question.id];

  return <main className="app sesion-estudio">
    <section className="practice">
      <header className="lesson-top">
        <button type="button" className="icon-btn" aria-label="Salir de la lección" onClick={() => navigate('/app/camino')}>
          ×
        </button>
        <div className="bar primary"><i style={{ width: `${((index + 1) / questions.length) * 100}%` }} /></div>
        <span className="lesson-count">{index + 1}/{questions.length}</span>
      </header>
      <div className="practice-meta">
        <span className="practice-title">{item.titulo}</span>
      </div>
      <div className="mastery-strip" role="status">
        <span>TU RETO DE HOY</span>
        <b>{questions.length} ejercicios · paso a paso</b>
      </div>
      <div className="question-area">
        <span className="q-topic">{item.curso}</span>
        <h1 className="question-text">{question.enunciado}</h1>
        {question.imagen && <figure className="lesson-visual"><img src={question.imagen} alt="Figura de la pregunta" /></figure>}
        <div className="options">
          {options.map((option, optionIndex) => <button type="button" key={`${option}-${optionIndex}`}
            className={chosen === optionIndex ? 'selected' : ''} aria-pressed={chosen === optionIndex}
            onClick={() => setAnswers({ ...answers, [question.id]: optionIndex })}>
            <span>{String.fromCharCode(65 + optionIndex)}</span><p>{option}</p>
          </button>)}
        </div>
      </div>
      {error && <div className="acceso-error" role="alert">{error}</div>}
      <div className="lesson-actions">
        <button type="button" className="primary-button" disabled={chosen === undefined || busy}
          onClick={() => (last ? submit(answers) : setIndex(index + 1))}>
          {busy ? 'Enviando.' : last ? 'Terminar' : 'Siguiente'}
        </button>
      </div>
    </section>
  </main>;
}
