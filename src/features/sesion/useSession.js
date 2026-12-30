import { useEffect, useRef, useState } from 'react';
import { api } from '../../shared/api';

export function useSession(item) {
  const nodeId = item?.nodo_id;
  const [questions, setQuestions] = useState(null);
  const [lesson, setLesson] = useState(null);
  const [lessonLoading, setLessonLoading] = useState(Boolean(item));
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const key = useRef({ nodeId: null, value: null });

  useEffect(() => {
    if (!item || nodeId == null) {
      setLesson(null);
      setQuestions(null);
      setLessonLoading(false);
      return undefined;
    }
    let live = true;
    setLesson(null);
    setQuestions(null);
    setError('');
    setResult(null);
    setLessonLoading(true);

    api.academico.lesson(nodeId)
      .then((r) => live && setLesson(r?.data ?? null))
      .catch(() => live && setLesson(null))
      .finally(() => live && setLessonLoading(false));

    api.academico.questions({
      curso_id: item.curso_id,
      tema_id: item.tema_id ?? item.temas?.[0],
      limit: Math.min(item.meta_preguntas || 5, 50),
      incluir_repetidas: true,
    })
      .then((r) => live && setQuestions(r?.data ?? []))
      .catch((err) => live && setError(err.message));
    return () => { live = false; };
  }, [nodeId, item?.curso_id, item?.tema_id, item?.meta_preguntas]);

  // El backend corrige, calcula XP y marca el nodo; la clave evita envíos duplicados.
  async function submit(answers) {
    setBusy(true);
    setError('');
    try {
      if (key.current.nodeId !== nodeId) {
        key.current = { nodeId, value: crypto.randomUUID() };
      }
      const r = await api.academico.submitAttempt({
        nodo_id: nodeId,
        tipo: 'practica',
        clave_idempotencia: key.current.value,
        respuestas: questions.map((q) => ({ pregunta_id: q.id, opcion_elegida: answers[q.id] })),
      });
      setResult(r.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }
  return { lesson, lessonLoading, questions, error, result, busy, submit };
}
