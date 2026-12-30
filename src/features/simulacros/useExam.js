import { useEffect, useRef, useState } from 'react';
import { api } from '../../shared/api';

export function useExam(type = 'simulacro_libre', path = 'simulacro-libre') {
  const [exam, setExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [result, setResult] = useState(null);
  const [left, setLeft] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const sending = useRef(false);

  async function run(action) {
    setBusy(true);
    setError('');
    try { await action(); } catch (err) { setError(err.message); } finally { setBusy(false); }
  }

  const start = () => run(async () => {
    const plans = await api.academico.plans();
    const plan = plans.data?.find((p) => p.activo);
    if (!plan) throw new Error('Primero arma tu plan de estudio.');
    // Retoma un simulacro abierto antes de gastar el del día.
    const list = await api.academico.evaluations();
    const open = list.data?.find((e) => e.tipo === type && !['completado', 'entregado', 'vencido'].includes(e.estado));
    const id = open?.id ?? (await api.academico.generateStandaloneExam(path, { plan_id: plan.id })).data.id;
    const attempt = await api.academico.startEvaluation(id);
    if (attempt.data.expired) throw new Error('El simulacro venció. Inténtalo de nuevo.');
    const detail = await api.academico.evaluation(id);
    setAnswers(Object.fromEntries(detail.data.preguntas
      .filter((q) => q.respuesta_guardada != null)
      .map((q) => [q.pregunta_id, q.respuesta_guardada])));
    setExam({ ...detail.data, id, deadline: new Date(attempt.data.vence_en).getTime() });
  });

  const toList = (map) => Object.entries(map).map(([id, option]) => ({ pregunta_id: Number(id), opcion_elegida: option }));

  const choose = (questionId, option) => {
    setAnswers((current) => ({ ...current, [questionId]: option }));
    api.academico.saveEvaluationAnswers(exam.id, [{ pregunta_id: Number(questionId), opcion_elegida: option }])
      .catch(() => setError('No se pudo guardar la respuesta; se enviará al entregar.'));
  };

  const finish = () => {
    if (sending.current) return;
    sending.current = true;
    run(async () => {
      try {
        await api.academico.submitEvaluation(exam.id, toList(answers));
        setResult((await api.academico.evaluationReview(exam.id)).data);
      } finally { sending.current = false; }
    });
  };

  useEffect(() => {
    if (!exam || result) return undefined;
    const tick = () => setLeft(Math.max(0, Math.ceil((exam.deadline - Date.now()) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [exam, result]);

  useEffect(() => { if (left === 0 && exam && !result && !error) finish(); }, [left]); // eslint-disable-line

  return { exam, answers, result, left, busy, error, start, choose, finish };
}
