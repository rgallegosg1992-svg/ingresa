import { Link } from 'react-router-dom';

export default function Results({ result, questions }) {
  const total = Number(result.total ?? 0);
  const correct = Number(result.correctas ?? 0);
  const ratio = total > 0 ? correct / total : 0;
  const stars = ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1;
  const title = ratio >= 0.85 ? 'Lo dominaste' : ratio >= 0.6 ? 'Buen avance' : 'A repasar';
  const precision = Math.round(ratio * 100);
  const answers = Array.isArray(result.respuestas) ? result.respuestas : [];
  const xp = Number(result.xp_ganado ?? 0);
  const coins = result.monedas_ganadas;

  return <main className="app sesion-estudio">
    <section className="result">
      <div className="result-stars" aria-label={`${stars} de 3 estrellas`}>
        {[0, 1, 2].map((star) => <span key={star} className={star < stars ? 'on' : ''} aria-hidden="true">★</span>)}
      </div>
      <h1>{title}</h1>
      <div className="result-grid">
        <div><b>{correct}/{total}</b><span>a la primera</span></div>
        <div><b>+{xp}</b><span>XP</span></div>
        <div><b>{precision}%</b><span>precisión</span></div>
      </div>
      {coins != null && <div className="result-coins" role="status">
        <div><span>MONEDAS GANADAS</span><b>+{Number(coins)}</b></div>
        <small>Solo cuentan los aciertos al primer intento.</small>
      </div>}
      <div className="result-review">
        {answers.map((answer) => {
          const question = questions.find((entry) => Number(entry.id) === Number(answer.pregunta_id));
          return <article key={answer.pregunta_id} className="explain-box">
            <b>{answer.correcta ? '¡Correcta!' : 'Por repasar'}</b>
            {question?.enunciado && <p>{question.enunciado}</p>}
            {!answer.correcta && answer.texto_correcto && <p>Respuesta correcta: {answer.texto_correcto}</p>}
            {answer.explicacion && <p>{answer.explicacion}</p>}
          </article>;
        })}
      </div>
      <div className="result-actions">
        <Link className="primary-button" to="/app/camino">Continuar el camino</Link>
      </div>
    </section>
  </main>;
}
