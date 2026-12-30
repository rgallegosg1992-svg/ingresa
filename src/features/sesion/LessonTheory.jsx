import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

const RESOLVES_STEP = new Set(['comprueba', 'ordena', 'empareja']);

function shuffled(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function ExplainSimple({ text }) {
  const [open, setOpen] = useState(false);
  if (!text) return null;
  return (
    <div className={`explica-simple ${open ? 'abierta' : ''}`}>
      <button type="button" className="explica-simple-boton" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span>¿No se entendió? Explícamelo fácil</span><i aria-hidden="true">{open ? '−' : '+'}</i>
      </button>
      {open && <p className="explica-simple-cuerpo">{text}</p>}
    </div>
  );
}

function StepContent({ step, onResolved }) {
  const [revealed, setRevealed] = useState([]);
  const [choice, setChoice] = useState(null);
  const [ordered, setOrdered] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matched, setMatched] = useState([]);
  const [range, setRange] = useState(step.initial ?? step.min ?? 0);
  const [exampleIndex, setExampleIndex] = useState(0);
  const pool = useMemo(() => shuffled(step.items ?? []), [step]);
  const rightPairs = useMemo(() => shuffled((step.pairs ?? []).map((pair, id) => ({ id, text: pair.right }))), [step]);

  if (step.kind === 'gancho') return <>
    <span className="eyebrow">SITUACIÓN</span><h1>{step.title}</h1><p className="lesson-lead">{step.body}</p>
    {step.caption && <p className="lesson-caption">{step.caption}</p>}<ExplainSimple text={step.simple} />
  </>;

  if (step.kind === 'idea') return <>
    <span className="eyebrow">IDEA CLAVE</span><h1>{step.title}</h1><div className="idea-box"><p>{step.body}</p></div>
    {step.formula && <div className="formula">{step.formula}</div>}<ExplainSimple text={step.simple} />
  </>;

  if (step.kind === 'revela') return <>
    <span className="eyebrow">TOCA PARA DESCUBRIR</span><h1>{step.title}</h1>
    {step.intro && <p className="lesson-lead">{step.intro}</p>}
    <div className="reveal-list">{(step.cards ?? []).map((card, index) => {
      const open = revealed.includes(index);
      return <button type="button" key={`${card.front}-${index}`} className={`reveal-card ${open ? 'open' : ''}`}
        aria-expanded={open} onClick={() => setRevealed(open ? revealed.filter((value) => value !== index) : [...revealed, index])}>
        <b>{card.front}</b>{open ? <p>{card.back}</p> : <span className="reveal-hint">Toca para ver</span>}
      </button>;
    })}</div>
  </>;

  if (step.kind === 'comprueba') return <>
    <span className="eyebrow">COMPRUEBA</span><h1>{step.title}</h1><p className="lesson-lead">{step.prompt}</p>
    <div className="options">{(step.choices ?? []).map((option, index) => {
      const correct = choice !== null && option.correct;
      const wrong = choice === index && !option.correct;
      return <button type="button" key={`${option.text}-${index}`} className={correct ? 'correct' : wrong ? 'wrong' : choice !== null ? 'dim' : ''}
        disabled={choice !== null} onClick={() => { setChoice(index); onResolved(); }}>
        <span>{String.fromCharCode(65 + index)}</span><p>{option.text}</p>
      </button>;
    })}</div>
    {choice !== null && <><div className={`feedback ${step.choices[choice]?.correct ? 'good' : 'bad'}`}>
      <b>{step.choices[choice]?.correct ? 'Correcto' : 'Revisa esto'}</b><p>{step.choices[choice]?.feedback ?? step.explain}</p>
    </div><div className="explain-box">{step.explain}</div></>}
  </>;

  if (step.kind === 'ordena') {
    const done = ordered.length === (step.items ?? []).length;
    const pick = (value) => {
      if (ordered.includes(value) || done) return;
      if (value === step.items[ordered.length]) {
        const next = [...ordered, value]; setOrdered(next);
        if (next.length === step.items.length) onResolved();
      }
    };
    return <>
      <span className="eyebrow">ORDENA</span><h1>{step.title}</h1><p className="lesson-lead">{step.prompt}</p>
      <ol className="order-slots">{(step.items ?? []).map((value, index) => <li className={ordered[index] ? 'filled' : ''} key={`${value}-${index}`}>
        <span>{index + 1}</span><p>{ordered[index] ?? '—'}</p>
      </li>)}</ol>
      <div className="order-pool">{pool.map((value, index) => <button type="button" key={`${value}-${index}`}
        className={ordered.includes(value) ? 'used' : ''} disabled={ordered.includes(value)} onClick={() => pick(value)}>{value}</button>)}</div>
      {done && <div className="explain-box">{step.explain}</div>}
    </>;
  }

  if (step.kind === 'empareja') {
    const pairs = step.pairs ?? [];
    const done = matched.length === pairs.length;
    const match = (right) => {
      if (selectedLeft === null || done || matched.includes(right.id)) return;
      if (pairs[selectedLeft]?.right === right.text) {
        const next = [...matched, right.id]; setMatched(next); setSelectedLeft(null);
        if (next.length === pairs.length) onResolved();
      }
    };
    return <>
      <span className="eyebrow">EMPAREJA</span><h1>{step.title}</h1><p className="lesson-lead">{step.prompt}</p>
      <div className="match-grid"><div className="match-col">{pairs.map((pair, index) => <button type="button" key={`${pair.left}-${index}`}
        className={`${matched.includes(index) ? 'matched' : ''} ${selectedLeft === index ? 'active' : ''}`}
        disabled={matched.includes(index)} onClick={() => setSelectedLeft(index)}>{pair.left}</button>)}</div>
        <div className="match-col">{rightPairs.map((pair) => <button type="button" key={pair.id}
          className={matched.includes(pair.id) ? 'matched' : ''} disabled={matched.includes(pair.id)} onClick={() => match(pair)}>{pair.text}</button>)}</div>
      </div>
      {!done && <p className="lesson-caption">Toca un concepto de la izquierda y luego su definición.</p>}
      {done && <div className="explain-box">Listo. Si pudiste emparejarlos sin dudar, este bloque ya está.</div>}
    </>;
  }

  if (step.kind === 'explora') {
    const readout = (step.readout ?? '').split('{v2}').join(String(range * range)).split('{v}').join(String(range));
    return <>
      <span className="eyebrow">EXPLORA</span><h1>{step.title}</h1><p className="lesson-lead">{step.prompt}</p>
      <div className="explore-box"><div className="explore-value">{range}{step.unit ?? ''}</div>
        <input type="range" min={step.min} max={step.max} step={step.step} value={range} aria-label={step.variable} onChange={(event) => setRange(Number(event.target.value))} />
        <div className="explore-scale"><span>{step.min}</span><span>{step.variable}</span><span>{step.max}</span></div>
        <p className="explore-readout">{readout}</p>
      </div><div className="explain-box">{step.explain}</div>
    </>;
  }

  if (step.kind === 'ejemplo') {
    const visible = step.steps?.slice(0, exampleIndex) ?? [];
    return <>
      <span className="eyebrow">EJEMPLO GUIADO</span><h1>{step.title}</h1><div className="statement">{step.statement}</div>
      <ol className="worked">{visible.map((part) => <li key={part.label}><span>{part.label}</span><p>{part.body}</p></li>)}</ol>
      {exampleIndex >= (step.steps?.length ?? 0) ? <div className="answer-box"><span>RESPUESTA</span><p>{step.answer}</p></div> :
        <button type="button" className="secondary-button" onClick={() => setExampleIndex(exampleIndex + 1)}>
          {exampleIndex === 0 ? 'Ver el primer paso' : 'Ver el siguiente paso'}
        </button>}
    </>;
  }

  if (step.kind === 'error') return <>
    <span className="eyebrow">ERROR FRECUENTE</span><h1>{step.title}</h1>
    <div className="pitfall wrong"><span>ASÍ NO</span><p>{step.wrong}</p></div>
    <p className="lesson-lead">{step.why}</p><div className="pitfall right"><span>ASÍ SÍ</span><p>{step.right}</p></div>
  </>;

  if (step.kind === 'cierre') return <>
    <span className="eyebrow">CIERRE</span><h1>{step.title}</h1><ul className="takeaways">{(step.points ?? []).map((point) => <li key={point}>{point}</li>)}</ul>
  </>;

  return <>
    {step.title && <h1>{step.title}</h1>}{step.body && <p className="lesson-lead">{step.body}</p>}
    {step.prompt && <p className="lesson-lead">{step.prompt}</p>}
  </>;
}

export default function LessonTheory({ item, steps, onComplete }) {
  const [index, setIndex] = useState(0);
  const [resolved, setResolved] = useState(false);
  if (!Array.isArray(steps) || steps.length === 0) return null;

  const step = steps[index];
  const needsResolution = RESOLVES_STEP.has(step.kind);
  const last = index === steps.length - 1;
  const advance = () => {
    if (!last) {
      setIndex(index + 1);
      setResolved(false);
      window.scrollTo(0, 0);
      return;
    }
    onComplete();
  };

  return <main className="app sesion-estudio">
    <section className="lesson">
      <header className="lesson-top">
        <Link className="icon-btn" to="/app/camino" aria-label="Salir">×</Link>
        <div className="bar primary"><i style={{ width: `${((index + 1) / steps.length) * 100}%` }} /></div>
        <span className="lesson-count">{index + 1}/{steps.length}</span>
      </header>
      <div className="lesson-context">
        <span className="course-dot" />
        <b>{item.curso}</b>
        <small>{item.subtitulo || item.titulo}</small>
      </div>
      <div className="lesson-body" key={index}>
        <StepContent step={step} onResolved={() => setResolved(true)} />
      </div>
      <div className="lesson-actions">
        <button type="button" className="primary-button" disabled={needsResolution && !resolved} onClick={advance}>
          {last ? 'Ir a las preguntas' : needsResolution && !resolved ? 'Resuelve para continuar' : 'Continuar'}
        </button>
      </div>
    </section>
  </main>;
}
