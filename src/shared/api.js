import { authClient } from './authClient';

const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function endpoint(service, path = '') {
  const clean = String(path).replace(/^\/+/, '');
  return `${base}/${service}${clean ? `/${clean}` : ''}`;
}

async function bearerToken() {
  if (!authClient) throw new Error('Falta configurar VITE_NEON_AUTH_URL.');
  // Canjea primero ?neon_auth_session_verifier=... (callback de Google) antes de pedir el JWT.
  const session = await authClient.getSession();
  if (session?.error) throw new Error(session.error.message || 'No se pudo validar la sesión.');
  if (!session?.data?.session) throw new Error('Tu sesión no está activa. Inicia sesión nuevamente.');
  const result = await authClient.token();
  if (result.error) throw new Error(result.error.message || 'No se pudo validar la sesión.');
  if (!result.data?.token) throw new Error('Tu sesión no está activa. Inicia sesión nuevamente.');
  return result.data.token;
}

async function request(service, path = '', options = {}) {
  if (!base) throw new Error('Falta configurar VITE_API_BASE_URL en el archivo .env.');
  const token = await bearerToken();
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${token}`,
    ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    ...options.headers
  };
  const response = await fetch(endpoint(service, path), { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = data.message || data.error || `Error de API (${response.status})`;
    throw new Error(message);
  }
  return data;
}

const get = (service, path, query) => {
  const suffix = query ? `?${new URLSearchParams(query)}` : '';
  return request(service, `${path || ''}${suffix}`, { method: 'GET' });
};
const post = (service, path, body = {}) => request(service, path, { method: 'POST', body: JSON.stringify(body) });
const patch = (service, path, body = {}) => request(service, path, { method: 'PATCH', body: JSON.stringify(body) });
const del = (service, path) => request(service, path, { method: 'DELETE' });

export const api = {
  configured: Boolean(base && authClient),
  request, get, post, patch, delete: del,
  session: { me: () => get('sesion') },
  catalog: { universities: () => get('catalogo', '', { resource: 'universidades' }) },
  academico: {
    profile: () => get('academico', 'perfil'),
    createProfile: body => post('academico', 'perfil', body),
    savePhone: body => post('academico', 'perfil/telefono', body),
    updateProfile: body => patch('academico', 'perfil', body),
    courses: () => get('academico', 'bancos/cobertura'),
    progress: () => get('academico', 'progreso'),
    lessons: params => get('academico', 'lecciones', params),
    lesson: id => get('academico', `lecciones/${encodeURIComponent(id)}`),
    questions: params => get('academico', 'preguntas', params),
    submitAttempt: body => post('academico', 'intentos', body),
    attempts: params => get('academico', 'intentos', params),
    adaptive: params => get('academico', 'adaptativo', params),
    reviewErrors: params => get('academico', 'errores/revision', params),
    evaluations: () => get('academico', 'evaluaciones'),
    generateEvaluation: body => post('academico', 'evaluaciones/generar', body),
    evaluation: id => get('academico', `evaluaciones/${encodeURIComponent(id)}`),
    startEvaluation: id => post('academico', `evaluaciones/${encodeURIComponent(id)}/iniciar`, {}),
    saveEvaluationAnswers: (id, respuestas) => patch('academico', `evaluaciones/${encodeURIComponent(id)}/respuestas`, { respuestas }),
    submitEvaluation: (id, respuestas) => post('academico', `evaluaciones/${encodeURIComponent(id)}/entregar`, { respuestas }),
    evaluationReview: id => get('academico', `evaluaciones/${encodeURIComponent(id)}/revision`),
    generateStandaloneExam: (kind, body) => post('academico', `${kind}/generar`, body),
    plans: () => get('academico', 'planes-estudio'),
    plan: id => get('academico', `planes-estudio/${encodeURIComponent(id)}`),
    createPlan: body => post('academico', 'planes-estudio', body),
    bankCoverage: params => get('academico', 'bancos/cobertura', params),
    personalMissions: () => get('academico', 'misiones-personales'),
    claimPersonalMission: missionId => post('academico', 'misiones-personales/reclamar', { mision_id: Number(missionId) }),
    subscription: () => get('academico', 'suscripcion'),
    generateLevelTest: body => post('academico', 'test-de-nivel/generar', body),
    generateWeeklyEvaluation: body => post('academico', 'evaluaciones/generar', body),
    adminLessons: params => get('academico', 'admin/lecciones', params),
    adminLesson: id => get('academico', `admin/lecciones/${encodeURIComponent(id)}`),
    createAdminLesson: body => post('academico', 'admin/lecciones', body),
    updateAdminLesson: (id, body) => patch('academico', `admin/lecciones/${encodeURIComponent(id)}`, body),
    adminQuestionReview: params => get('academico', 'admin/preguntas/revision', params),
    publishAdminQuestions: ids => post('academico', 'admin/preguntas/publicar', { ids, confirmadas: true })
  },
  institutions: {
    mine: () => get('instituciones', 'mis-instituciones'),
    list: () => get('instituciones'),
    classrooms: () => get('instituciones', 'salones'),
    teachers: () => get('instituciones', 'docentes'),
    adminSummary: () => get('instituciones', 'admin/resumen'),
    adminUsers: params => get('instituciones', 'admin/usuarios', params),
    adminRequests: params => get('instituciones', 'admin/solicitudes-colegio', params),
    decideRequest: (id, estado) => patch('instituciones', `admin/solicitudes-colegio/${encodeURIComponent(id)}`, { estado }),
    create: body => post('instituciones', '', body),
    update: (id, body) => patch('instituciones', `admin/${encodeURIComponent(id)}`, body),
    createClassroom: body => post('instituciones', 'salones', body),
    invitations: params => get('instituciones', 'invitaciones', params),
    createInvitation: body => post('instituciones', 'invitaciones', body),
    accesses: params => get('instituciones', 'accesos-colegio', params),
    grantAccess: body => post('instituciones', 'accesos-colegio/conceder', body),
    revokeAccess: body => post('instituciones', 'accesos-colegio/revocar', body)
  },
  classroom: {
    missions: () => get('aula', 'misiones'),
    announcements: () => get('aula', 'comunicados'),
    reports: () => get('aula', 'informes'),
    classes: () => get('aula', 'mis-salones'),
    students: classId => get('aula', `salones/${encodeURIComponent(classId)}/alumnos`),
    createParentReport: body => post('aula', 'informes-apoderado', body),
    revokeParentReport: body => post('aula', 'informes-apoderado/revocar', body)
  },
  tutoring: {
    tutors: () => get('tutorias', 'tutores'),
    classes: () => get('tutorias', 'clases'),
    myAvailability: () => get('tutorias', 'mi-disponibilidad')
  },
  community: {
    friends: () => get('comunidad', 'amigos'),
    groups: () => get('comunidad', 'grupos'),
    friendRanking: () => get('comunidad', 'ranking-amigos')
  },
  duels: {
    list: () => get('duelos'),
    detail: id => get('duelos', encodeURIComponent(id)),
    create: body => post('duelos', body),
    accept: id => post('duelos', `${encodeURIComponent(id)}/aceptar`, {}),
    reject: id => post('duelos', `${encodeURIComponent(id)}/rechazar`, {}),
    questions: id => get('duelos', `${encodeURIComponent(id)}/preguntas`),
    answer: (id, body) => post('duelos', `${encodeURIComponent(id)}/responder`, body),
    start: (id, countdown = 4) => post('duelos', `${encodeURIComponent(id)}/arrancar`, { cuenta_atras: countdown }),
    finish: id => post('duelos', `${encodeURIComponent(id)}/terminar`, {}),
    rematch: id => post('duelos', `${encodeURIComponent(id)}/revancha`, {}),
    queue: () => get('duelos', 'cola'),
    joinQueue: courseId => post('duelos', 'cola/entrar', { curso_id: courseId ? Number(courseId) : null }),
    leaveQueue: () => del('duelos', 'cola')
  },
  games: { list: () => get('juegos') },
  pets: {
    snapshot: () => get('mascotas', 'snapshot'),
    store: () => get('mascotas', 'tienda'),
    inventory: () => get('mascotas', 'inventario')
  },
  payments: {
    subscription: () => get('pagos', 'suscripcion-mensual')
  }
};
