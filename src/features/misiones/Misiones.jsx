import { useState } from 'react';
import { api } from '../../shared/api';
import { useAsync } from '../../shared/useAsync';

export default function Misiones() {
  const { data, loading, error, reload } = useAsync(api.academico.personalMissions);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function claim(id) {
    setBusy(true);
    setMessage('');
    try { await api.academico.claimPersonalMission(id); reload(); }
    catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return (
    <main className="page">
      <header className="page-head"><h1>Misiones</h1></header>
      {loading && <p>Cargando…</p>}
      {(error || message) && <div className="acceso-error">{error || message}</div>}
      {!loading && !error && !data?.length && <p>No hay misiones activas.</p>}
      {(data ?? []).map((m) => (
        <section className="settings-card" key={m.id}>
          <span className="eyebrow">{m.periodicidad}</span>
          <p><b>{m.titulo}</b><br />{m.descripcion}</p>
          <div className="bar primary"><i style={{ width: `${Math.min(100, (m.avance / m.meta) * 100)}%` }} /></div>
          <small>{Math.min(m.avance, m.meta)}/{m.meta}{m.completada ? ' · Completada' : ''}</small>
          {m.reclamable && <button className="primary-button" disabled={busy} onClick={() => claim(m.id)}>Reclamar</button>}
        </section>
      ))}
    </main>
  );
}
