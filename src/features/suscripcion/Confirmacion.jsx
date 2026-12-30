import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { payments } from './api';
import { pendingPlan } from './checkout';

// Solo el backend decide si el pago fue aprobado; los parámetros de la URL no dan acceso.
export default function Confirmacion() {
  const [status, setStatus] = useState('esperando');
  const [error, setError] = useState('');
  const planId = pendingPlan();

  const check = useCallback(async () => {
    try {
      const access = await payments.access();
      const sub = access.suscripcion;
      const paid = sub && ['mercado_pago', 'google_play'].includes(sub.proveedor_pago)
        && (!planId || Number(sub.plan_id) === planId);
      if (paid) setStatus('confirmado');
      setError('');
    } catch (err) { setError(err.message); }
  }, [planId]);

  useEffect(() => {
    if (status === 'confirmado') return undefined;
    check();
    const timer = setInterval(check, 5000);
    return () => clearInterval(timer);
  }, [check, status]);

  return (
    <main className="page suscripcion">
      {status === 'confirmado' ? (
        <>
          <h1>{planId ? '✓ Pago confirmado' : 'Tu plan está activo'}</h1>
          <p>Tu acceso ya está activo.</p>
          <Link className="primary-button" to="/app/camino">Ir a mi camino</Link>
        </>
      ) : (
        <>
          <h1>Esperando la confirmación</h1>
          <p>Termina el pago en Mercado Pago. Esta pantalla se actualiza sola.</p>
          {error && <div className="acceso-error">{error}</div>}
          <button className="primary-button" onClick={check}>Comprobar ahora</button>
          <p><Link to="/app/pro">Volver a los planes</Link></p>
        </>
      )}
    </main>
  );
}
