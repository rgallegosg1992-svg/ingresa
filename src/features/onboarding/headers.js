const area = {
  beca18: ['PASO 3', '¿Por qué modalidad de Beca 18 postulas?', 'El ENP es el mismo; esto nos ayuda a mantener clara tu meta.'],
  unalm: ['PASO 3 · UN SOLO EXAMEN', 'La Agraria toma el mismo examen a todos', 'No hay áreas: el examen es igual para las doce carreras.'],
  pucp: ['PASO 3 · TU VERSIÓN DE LA PRUEBA', '¿Ciencias o Letras?', 'La Católica evalúa Comprensión de lectura y Matemática. Lo que cambia es cuánta Matemática te toca.'],
  uni: ['PASO 3 · EXAMEN GENERAL', 'Una ruta común para todas las carreras', 'La ruta UNI prioriza Matemática, Física y Química, sin dejar fuera Aptitud Académica y Humanidades.'],
  unmsm: ['PASO 3', '¿Qué área te toca?', 'De esto depende cuánto pesa cada curso en tu examen.'],
};
const career = {
  beca18: ['PASO 4 · FORMATO ENP', 'Así será tu simulacro', 'Tu preparación se enfoca en el formato real del Examen Nacional de Preselección.'],
  unalm: ['PASO 4 · TU CARRERA', '¿A qué carrera de La Molina postulas?', ''],
  pucp: ['PASO 4 · TU CARRERA', '¿A qué carrera de la PUCP postulas?', ''],
  uni: ['PASO 4 · TU ESPECIALIDAD', '¿A qué carrera UNI postulas?', ''],
  unmsm: ['PASO 4', '¿Qué carrera quieres?', ''],
};

const final = {
  postula: ['PASO 5', '¿En cuánto tiempo postulas?', 'Con eso armo tu plan a tu medida.'],
  nivel: ['PASO 6', '¿Cómo andas hoy?', 'Tu plan cambia según lo que elijas. Después lo puedes ajustar.'],
  tiempo: ['PASO 7', '¿Cuánto puedes estudiar al día?', 'Con 15 minutos al día ya avanzas.'],
};

export function header(step, { university, name = '' }) {
  const first = name.trim().split(' ')[0];
  if (step === 'universidad') return { tag: "PASO 1", title: "¿A qué universidad postulas?", help: "Soy Fija. Con unas preguntas rápidas armo tu plan." };
  if (step === 'nombre') return { tag: 'PASO 2', title: '¿Cómo te llamas?', help: first ? `¡Mucho gusto, ${first}!` : 'Para que Fija sepa a quién le habla.' };
  if (step === 'listo') return { tag: 'TU RUTA ESTÁ LISTA', title: first ? `¡Listo, ${first}! Esta es tu ruta.` : '¡Listo! Esta es tu ruta.', help: '' };
  const entry = final[step] ?? { area, carrera: career }[step]?.[university];
  if (!entry) return { tag: '', title: 'Pantalla pendiente de migrar.', help: '' };
  const [tag, title, help] = entry;
  return { tag, title, help };
}
