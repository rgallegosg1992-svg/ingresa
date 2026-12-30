import { Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { useAsync } from '../../shared/useAsync';
import './admin.css';

const actions = [
  { to: '/app/admin/preguntas', label: 'Gestionar preguntas', primary: true },
  { to: '/app/admin/accesos', label: 'Dar acceso (Pro y pagos por WhatsApp)' },
  { to: '/app/admin/colegios', label: 'Colegios y academias' },
  { to: '/app/admin/solicitudes', label: 'Solicitudes de entrega' },
  { to: '/app/camino', label: 'Ver la app como alumno' },
];

function Metric({ value, children }) {
  return <div className="admin-metric"><b>{value ?? '—'}</b><span>{children}</span></div>;
}

export default function AdminPlataforma() {
  const summary = useAsync(api.institutions.adminSummary);
  const session = useAsync(api.session.me);
  const data = summary.data?.resumen ?? summary.data;
  const draftQuestions = Number.isFinite(data?.preguntas) && Number.isFinite(data?.publicadas)
    ? Math.max(0, data.preguntas - data.publicadas)
    : null;
  const name = session.data?.profile?.nombre
    ?? session.data?.profile?.name
    ?? session.data?.user?.name
    ?? 'administrador';

  return (
    <main className="admin-home">
      <header className="admin-home-top">
        <Link to="/app/camino" className="admin-home-brand" aria-label="Volver a la app">fija<span>.</span></Link>
        <div>
          <h1>Administración</h1>
          <p className="note">Sesión de {name}</p>
        </div>
      </header>

      {summary.loading && <p role="status">Cargando resumen.</p>}
      {summary.error && <p className="acceso-error" role="alert">{summary.error}</p>}
      {!summary.loading && !summary.error && data && (
        <div className="admin-home-metrics">
          <Metric value={data.cursos}>cursos</Metric>
          <Metric value={data.temas}>temas</Metric>
          <Metric value={data.publicadas}>preguntas publicadas</Metric>
          <Metric value={draftQuestions}>en borrador</Metric>
          <Metric value={data.alumnos}>cuentas</Metric>
        </div>
      )}

      <nav className="admin-home-actions" aria-label="Administración">
        {actions.map(({ to, label, primary }) => (
          <Link key={to} className={primary ? 'primary-button' : 'ghost-button'} to={to}>{label}</Link>
        ))}
      </nav>

      <aside className="admin-home-note">
        <b>Cómo se combina el contenido</b>
        <p>El temario y los ejercicios automáticos viven en el código y son los mismos en la web y en el teléfono. Las preguntas que escribas aquí se suman a esos ejercicios y aparecen primero en el tema al que las asignes, en cuanto las marques como publicadas.</p>
        <p className="note">Si cambias el temario en el código, corre <code>npm run temario:sincronizar</code> para que los temas nuevos estén disponibles aquí.</p>
      </aside>
    </main>
  );
}
