import catalog from './lessonCatalog.data.json';
import beca18Catalog from './lessonCatalog.beca18.json';

const COURSE_IDS = new Map([
  ['competencia matematica', 'b18-matematica'], ['competencia matemática', 'b18-matematica'],
  ['competencia lectora', 'b18-lectora'],
  ['habilidad matematica', 'rm'], ['habilidad matemática', 'rm'],
  ['habilidad verbal', 'rv'], ['economia y civica', 'economia'], ['economía y cívica', 'economia'],
  ['aritmetica uni', 'aritmetica'], ['algebra uni', 'algebra'], ['geometria uni', 'geometria'],
  ['trigonometria uni', 'trigonometria'], ['fisica uni', 'fisica'], ['quimica uni', 'quimica'],
  ['razonamiento matematico uni', 'rm'], ['razonamiento verbal uni', 'rv'],
  ['comunicacion y lengua uni', 'lenguaje'], ['literatura uni', 'literatura'],
  ['filosofia uni', 'filosofia'], ['logica uni', 'filosofia'],
  ['historia del peru y del mundo uni', 'historia'], ['geografia y desarrollo nacional uni', 'geografia'],
  ['economia uni', 'economia'], ['psicologia uni', 'psicologia'], ['ingles uni', 'rv'],
  ['razonamiento verbal unalm', 'rv'], ['razonamiento matematico unalm', 'rm'],
  ['aritmetica unalm', 'aritmetica'], ['algebra unalm', 'algebra'], ['geometria unalm', 'geometria'],
  ['trigonometria unalm', 'trigonometria'], ['biologia unalm', 'biologia'], ['quimica unalm', 'quimica'],
  ['fisica unalm', 'fisica'], ['economia unalm', 'economia'],
  ['historia del peru y del mundo unalm', 'historia'], ['geografia unalm', 'geografia'],
  ['comprension de lectura pucp', 'rv'], ['numeros y operaciones pucp', 'aritmetica'],
  ['algebra pucp', 'algebra'], ['geometria y medida pucp', 'geometria'],
  ['estadistica y probabilidad pucp', 'aritmetica'], ['matematica para ciencias pucp', 'algebra'],
  ['aritmetica', 'aritmetica'], ['aritmética', 'aritmetica'],
  ['algebra', 'algebra'], ['álgebra', 'algebra'],
  ['geometria', 'geometria'], ['geometría', 'geometria'],
  ['trigonometria', 'trigonometria'], ['trigonometría', 'trigonometria'],
  ['razonamiento matematico', 'rm'], ['razonamiento matemático', 'rm'], ['rm', 'rm'],
  ['fisica', 'fisica'], ['física', 'fisica'],
  ['quimica', 'quimica'], ['química', 'quimica'],
  ['biologia', 'biologia'], ['biología', 'biologia'],
  ['historia', 'historia'], ['geografia', 'geografia'], ['geografía', 'geografia'],
  ['psicologia', 'psicologia'], ['psicología', 'psicologia'],
  ['filosofia', 'filosofia'], ['filosofía', 'filosofia'],
  ['economia', 'economia'], ['economía', 'economia'],
  ['lenguaje', 'lenguaje'], ['comunicacion', 'lenguaje'], ['comunicación', 'lenguaje'],
  ['literatura', 'literatura'],
  ['razonamiento verbal', 'rv'], ['comprension lectora', 'rv'], ['comprensión lectora', 'rv'], ['rv', 'rv'],
]);

const UNIVERSITY_COURSE_IDS = new Map([
  ['uni-aritmetica', 'aritmetica'], ['uni-algebra', 'algebra'], ['uni-geometria', 'geometria'],
  ['uni-trigonometria', 'trigonometria'], ['uni-fisica', 'fisica'], ['uni-quimica', 'quimica'],
  ['uni-rm', 'rm'], ['uni-rv', 'rv'], ['uni-lenguaje', 'lenguaje'], ['uni-literatura', 'literatura'],
  ['uni-filosofia', 'filosofia'], ['uni-logica', 'filosofia'], ['uni-historia', 'historia'],
  ['uni-geografia', 'geografia'], ['uni-economia', 'economia'], ['uni-psicologia', 'psicologia'],
  ['uni-ingles', 'rv'],
  ['unalm-rv', 'rv'], ['unalm-rm', 'rm'], ['unalm-aritmetica', 'aritmetica'],
  ['unalm-algebra', 'algebra'], ['unalm-geometria', 'geometria'], ['unalm-trigonometria', 'trigonometria'],
  ['unalm-biologia', 'biologia'], ['unalm-quimica', 'quimica'], ['unalm-fisica', 'fisica'],
  ['unalm-economia', 'economia'], ['unalm-historia', 'historia'], ['unalm-geografia', 'geografia'],
  ['pucp-lectura', 'rv'], ['pucp-numeros', 'aritmetica'], ['pucp-algebra', 'algebra'],
  ['pucp-geometria', 'geometria'], ['pucp-estadistica', 'aritmetica'], ['pucp-ciencias', 'algebra'],
]);
const VALID_COURSE_IDS = new Set([...catalog, ...beca18Catalog].map((record) => record.courseId));

function normalize(value) {
  return String(value ?? '').trim().toLocaleLowerCase('es-PE').normalize('NFD').replace(/[\u0300-\u036f]/g, '');
}

function courseIdFor(item, plan) {
  for (const value of [item?.course_key, item?.courseId, item?.curso_key, item?.curso]) {
    const candidate = normalize(value);
    if (VALID_COURSE_IDS.has(candidate)) return candidate;
    const generatorCourseId = UNIVERSITY_COURSE_IDS.get(candidate) ?? COURSE_IDS.get(candidate);
    if (generatorCourseId) return generatorCourseId;
  }
  const label = normalize(item?.curso);
  const program = normalize([
    item?.programa, item?.programa_id, item?.program_id, item?.plan, item?.plan_nombre, item?.universidad,
    plan?.titulo, plan?.programa, plan?.programa_id, plan?.universidad,
  ].join(' '));
  if (/beca\s*18|b18/.test(program) && label === 'ciencia y tecnologia') return 'b18-cyt';
  return '';
}

function normalizeTopic(value) {
  return normalize(value).replace(/[^a-z0-9]+/g, ' ').trim();
}

function beca18Steps(record) {
  if (!record.detailed) {
    return [
      { kind: 'gancho', title: record.topic, body: record.lesson.objective, caption: `${record.courseTitle} · Beca 18` },
      { kind: 'idea', title: 'La estrategia', body: record.lesson.strategy },
      { kind: 'revela', title: 'Pistas del tema', intro: 'Toca cada tarjeta y después intenta explicarla sin leerla.', cards: record.lesson.keys.map((text, index) => ({ front: `Clave ${index + 1}`, back: text })) },
      { kind: 'cierre', title: 'Listo para practicar', points: [record.lesson.objective, record.lesson.strategy, 'En Beca 18 cada pregunta tiene cuatro alternativas y no descuenta puntos por error.'] },
    ];
  }
  const lesson = record.detailed;
  return [
    { kind: 'gancho', title: record.topic, body: lesson.gancho, caption: `${record.courseTitle} · Beca 18` },
    { kind: 'idea', title: 'La idea que tienes que retener', body: lesson.idea, ...(lesson.formula ? { formula: lesson.formula } : {}) },
    { kind: 'ejemplo', title: 'Resuelto paso a paso', statement: lesson.ejemplo.enunciado, steps: lesson.ejemplo.pasos.map(([label, body]) => ({ label, body })), answer: lesson.ejemplo.respuesta },
    { kind: 'error', title: 'El error que cuesta el punto', wrong: lesson.error.mal, why: lesson.error.porque, right: lesson.error.bien },
    { kind: 'cierre', title: 'Lo que te llevas', points: lesson.cierre },
  ];
}

function nextCourseTopic(items, item, direction) {
  const course = normalize(item?.curso);
  const week = Number(item?.semana ?? item?.week ?? 0);
  const siblings = (items ?? []).filter((candidate) => normalize(candidate.curso) === course);
  const ordered = siblings
    .filter((candidate) => direction < 0
      ? Number(candidate.semana ?? candidate.week ?? 0) < week
      : Number(candidate.semana ?? candidate.week ?? 0) > week)
    .sort((a, b) => Number(a.semana ?? a.week ?? 0) - Number(b.semana ?? b.week ?? 0));
  return (direction < 0 ? ordered.at(-1) : ordered.at(0)) ?? null;
}

function generatedLesson(item, items, records) {
  const week = Number(item.semana ?? item.week ?? 1);
  const allWeeks = (items ?? [])
    .filter((candidate) => normalize(candidate.curso) === normalize(item.curso))
    .map((candidate) => Number(candidate.semana ?? candidate.week ?? 0))
    .filter(Number.isFinite);
  const totalWeeks = Math.max(week, ...allWeeks);
  const previous = nextCourseTopic(items, item, -1);
  const next = nextCourseTopic(items, item, 1);
  const courseTitle = item.curso || '';
  const title = item.titulo || '';
  const general = records.find((record) => record.id.endsWith('-general'));
  const terms = (general?.terms ?? records.flatMap((record) => record.terms ?? [])).slice(0, 12);
  const steps = [{
    kind: 'gancho',
    title,
    body: `Semana ${week} de ${courseTitle}. ${previous ? `Vienes de «${previous.titulo}», así que esa base ya la tienes.` : 'Es el punto de partida del curso.'}`,
    caption: `${courseTitle} · semana ${week} de ${totalWeeks}`,
  }];

  if (terms.length >= 2) {
    steps.push({
      kind: 'revela',
      title: 'El vocabulario del tema',
      intro: 'Toca cada tarjeta. Si no puedes explicar estos términos con tus palabras, la pregunta de examen se te va a caer.',
      cards: terms.slice(0, 4).map((term) => ({ front: term.word, back: term.clue })),
    });
  }
  if (terms.length >= 4) {
    steps.push({
      kind: 'empareja',
      title: 'Ahora sin ayuda',
      prompt: 'Une cada concepto con lo que significa.',
      pairs: terms.slice(0, 4).map((term) => ({ left: term.word, right: term.clue })),
    });
  }

  steps.push({
    kind: 'cierre',
    title: 'Lo que te llevas',
    points: [
      `«${title}» es la clase de la semana ${week} de ${courseTitle}.`,
      next ? `La próxima sesión de este curso es «${next.titulo}»: se apoya en lo de hoy.` : 'Con esto cierras el curso.',
      'Ahora vienen las preguntas. Si fallas, la explicación te dice exactamente dónde se rompió el razonamiento.',
    ],
  });
  return { steps, source: 'apk-generated' };
}

export function getLocalLesson(item, items = [], plan = null) {
  const courseId = courseIdFor(item, plan);
  if (courseId.startsWith('b18-')) {
    const exact = beca18Catalog.find((record) => record.courseId === courseId
      && normalizeTopic(record.topic) === normalizeTopic(item?.titulo));
    return exact ? { steps: beca18Steps(exact), source: 'apk-beca18' } : null;
  }
  const records = catalog.filter((record) => record.courseId === courseId);
  const match = records.find((record) => new RegExp(record.match.pattern, record.match.flags).test(item?.titulo ?? ''));
  if (match?.steps?.length) return { steps: match.steps, source: 'apk-curated' };
  return generatedLesson(item, items, records);
}
