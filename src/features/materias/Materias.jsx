import { Link } from 'react-router-dom';
import { useStudyPlan } from '../camino/useStudyPlan';

export default function Materias() {
  const { loading, plan, error } = useStudyPlan();
  const courses = Object.values((plan?.items ?? []).reduce((acc, item) => {
    (acc[item.curso_id] ??= { id: item.curso_id, name: item.curso, items: [] }).items.push(item);
    return acc;
  }, {}));

  return (
    <main className="page">
      <header className="page-head"><span className="eyebrow">ESTUDIAR</span><h1>Materias</h1></header>
      {loading && <p>Cargando…</p>}
      {error && <div className="acceso-error">{error}</div>}
      {!loading && !plan && <Link to="/app/onboarding">Arma tu plan para ver tus materias</Link>}
      {courses.map((course) => {
        const done = course.items.filter((i) => i.completado).length;
        const next = course.items.find((i) => !i.completado);
        return (
          <section className="settings-card" key={course.id}>
            <b>{course.name}</b>
            <div className="bar primary"><i style={{ width: `${(done / course.items.length) * 100}%` }} /></div>
            <small>{done}/{course.items.length} temas</small>
            {next && <p><Link to={`/app/sesion/${next.nodo_id}`}>Continuar: {next.titulo}</Link></p>}
          </section>
        );
      })}
    </main>
  );
}
