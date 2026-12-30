import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { useAsync } from '../../shared/useAsync';
import { adminRecords, displayValue } from './adminRecords';
import './admin-tools.css';

const pendingStates = new Set(['pendiente', 'pending', 'en_revision']);

export default function AdminSolicitudes() {
  const { data, loading, error, reload } = useAsync(api.institutions.adminRequests);
  const [busyId, setBusyId] = useState('');
  const [notice, setNotice] = useState('');
  const requests = adminRecords(data, ['solicitudes', 'items', 'requests']);

  async function decide(request, estado) {
    if (request.id == null || busyId) return;
    setBusyId(String(request.id));
    setNotice('');
    try {
      await api.institutions.decideRequest(request.id, estado);
      setNotice('Solicitud actualizada.');
      reload();
    } catch (err) {
      setNotice(err.message || 'No se pudo actualizar la solicitud.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <main className="page admin-tools">
      <header className="page-head">
        <div><span className="eyebrow">ADMINISTRACIÓN</span><h1>Solicitudes</h1></div>
        <Link className="ghost-button" to="/app/admin">Volver a Administración</Link>
      </header>
      {error && <p className="acceso-error" role="alert">{error}</p>}
      {notice && <p className={notice.includes('No se pudo') ? 'acceso-error' : 'acceso-aviso'} role="status">{notice}</p>}
      {loading && <p role="status">Cargando solicitudes.</p>}
      {!loading && !error && requests.length === 0 && <section className="settings-card">No hay solicitudes registradas.</section>}
      {!loading && requests.length > 0 && <div className="admin-tools-list">
        {requests.map((request, index) => {
          const state = displayValue(request.estado).toLowerCase();
          const canDecide = !state || pendingStates.has(state);
          return <article className="settings-card admin-tools-card" key={request.id ?? index}>
            <h2>{displayValue(request.nombre_colegio, request.colegio?.nombre, request.institucion?.nombre, request.nombre, `Solicitud ${request.id ?? index + 1}`)}</h2>
            {displayValue(request.email, request.correo, request.contacto) && <p>{displayValue(request.email, request.correo, request.contacto)}</p>}
            {displayValue(request.nombre_solicitante, request.solicitante?.nombre, request.solicitante) && <p>{displayValue(request.nombre_solicitante, request.solicitante?.nombre, request.solicitante)}</p>}
            {state && <small>Estado: {displayValue(request.estado)}</small>}
            {request.id == null && <small>No se recibió un identificador para esta solicitud.</small>}
            {canDecide && request.id != null && <div className="admin-tools-actions">
              <button className="primary-button" type="button" disabled={Boolean(busyId)} onClick={() => decide(request, 'aprobada')}>
                {busyId === String(request.id) ? 'Guardando.' : 'Aprobar'}
              </button>
              <button className="ghost-button" type="button" disabled={Boolean(busyId)} onClick={() => decide(request, 'rechazada')}>Rechazar</button>
            </div>}
          </article>;
        })}
      </div>}
    </main>
  );
}
