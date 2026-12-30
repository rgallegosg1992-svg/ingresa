import { NavLink } from 'react-router-dom';
import { api } from '../../shared/api';
import { useAsync } from '../../shared/useAsync';

const byCourse = (rows) => Object.values(rows.reduce((acc, row) => {
  if (row.curso_id == null) return acc;
  const course = (acc[row.curso_id] ??= { id: row.curso_id, name: row.curso_titulo, total: 0, right: 0 });
  course.total += Number(row.preguntas_respondidas) || 0;
  course.right += Number(row.respuestas_correctas) || 0;
  return acc;
}, {}));

const percent = (right, total) => (total ? Math.round((right * 100) / total) : 0);

function Metric({ icon, value, label, color }) {
  return <div className="pf-ficha" style={{ '--c': color }}>
    <i aria-hidden="true">{icon}</i><b>{value}</b><span>{label}</span>
  </div>;
}

export default function Progreso() {
  const profile = useAsync(api.academico.profile);
  const progress = useAsync(api.academico.progress);
  const courses = byCourse(Array.isArray(progress.data) ? progress.data : []);
  const total = courses.reduce((count, course) => count + course.total, 0);
  const right = courses.reduce((count, course) => count + course.right, 0);
  const loading = profile.loading || progress.loading;
  const ready = !loading && !profile.error && !progress.error;

  return (
    <section className="page perfil-progreso" aria-labelledby="perfil-avance">
      <header className="page-head"><h1 id="perfil-avance">Tu progreso</h1></header>
      <nav className="perfil-secciones" aria-label="Secciones de perfil">
        <NavLink to="/app/perfil"><b>Cuenta</b></NavLink>
        <NavLink to="/app/progreso" end><b>Progreso</b></NavLink>
      </nav>
      {loading && <p role="status">Cargando tu progreso.</p>}
      {profile.error && <div className="acceso-error" role="alert">{profile.error}</div>}
      {progress.error && <div className="acceso-error" role="alert">{progress.error}</div>}
      {ready && <>
        <div className="pf-fichas">
          <Metric icon={'\u26A1'} value={Number(profile.data?.xp ?? 0)} label="XP total" color="#4C6FFF" />
          <Metric icon={'\u{1F525}'} value={Number(profile.data?.racha_actual ?? 0)}
            label={Number(profile.data?.racha_actual ?? 0) === 1 ? 'd&iacute;a de racha' : 'd&iacute;as de racha'} color="#E8590C" />
          <Metric icon={'\u{1F3AF}'} value={`${percent(right, total)}%`} label="precisi&oacute;n" color="#2B8A3E" />
          <Metric icon={'\u{1F4DA}'} value={total} label="preguntas respondidas" color="#7048E8" />
        </div>
        <div className="section-head"><h2>Por curso</h2></div>
        {!courses.length && <p>Todav&iacute;a no has respondido preguntas.</p>}
        {!!courses.length && <div className="course-progress">
          {courses.map((course) => {
            const value = percent(course.right, course.total);
            return <div key={course.id}>
              <div className="cp-head">
                <b>{course.name}</b><span>{value}%</span>
                <em>{course.right}/{course.total}</em>
              </div>
              <div className="bar primary" role="progressbar" aria-label={course.name}
                aria-valuemin="0" aria-valuemax="100" aria-valuenow={value}>
                <i style={{ width: `${value}%` }} />
              </div>
            </div>;
          })}
        </div>}
      </>}
    </section>
  );
}
