import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCompat as api } from '../../shared/apiCompat';
import { useAsync } from '../../shared/useAsync';

const TITLES = { prueba: 'Tu prueba está activa', vencida: 'Tu prueba terminó', activa: 'Ya tienes un plan activo' };

export default function Prueba() {
  const { data, loading, error, reload } = useAsync(api.payments.trialStatus);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const trial = data?.[0];

  async function start() {
    setBusy(true);
    setMessage('');
    try { await api.payments.startTrial(); reload(); }
    catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return (
    <main className="page">
      <header className="page-head"><span className="eyebrow">PRUEBA GRATIS</span>
        <h1>{TITLES[trial?.estado] ?? 'Prueba gratis'}</h1></header>
      {loading && <p>Cargando…</p>}
      {(error || message) && <div className="acceso-error">{error || message}</div>}
      {trial?.estado === 'pendiente' && (
        <button className="primary-button" disabled={busy} onClick={start}>{busy ? 'Activando…' : 'Empezar mi prueba'}</button>
      )}
      {trial?.estado === 'prueba' && <p>Te quedan {trial.dias_restantes} día(s).</p>}
      <p><Link to="/app/camino">Ir a mi camino</Link> · <Link to="/app/pro">Ver planes</Link></p>
    </main>
  );
}
