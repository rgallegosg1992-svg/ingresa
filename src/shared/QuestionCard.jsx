export default function QuestionCard({ question, chosen, onChoose }) {
  const options = Array.isArray(question.opciones) ? question.opciones : [];
  return (
    <>
      <h2>{question.enunciado}</h2>
      {question.imagen && <img src={question.imagen} alt="Figura de la pregunta" style={{ maxWidth: '100%' }} />}
      <div className="choice-list">
        {options.map((option, i) => (
          <button key={i} type="button" className={chosen === i ? 'selected' : ''} aria-pressed={chosen === i}
            onClick={() => onChoose(i)}>{option}</button>
        ))}
      </div>
    </>
  );
}
