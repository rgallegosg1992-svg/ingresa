import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { startCheckout } from '../pagos/checkout';
import { apiCompat as api } from '../../shared/apiCompat';
import { useAsync } from '../../shared/useAsync';

export default function Premium() {
  const { data: plans, loading, error } = useAsync(api.payments.plans);
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState('');
  const keys = useRef({});
  const navigate = useNavigate();

  // El pago se completa en Mercado Pago; el acceso lo activa el webhook del backend.
  async function buy(planId) {
    setBusy(planId);
    setMessage('');
    try {
      keys.current[planId] ??= crypto.randomUUID();
      if (await startCheckout(planId, keys.current[planId])) navigate('/app/pagar');
    } catch (err) {
      setMessage(err.message);
      setBusy(null);
    }
  }

  return (
    <main className="page">
      <header className="page-head"><span className="eyebrow">PREMIUM</span><h1>Elige tu plan</h1></header>
      {loading && <p>Cargando…</p>}
      {error && <Link to="/app/entrar">Entra a tu cuenta para ver los precios</Link>}
      <p><Link to="/app/prueba">Probar gratis</Link></p>
      {(error || message) && <div className="acceso-error">{error || message}</div>}
      {(plans ?? []).map((plan) => (
        <section className="settings-card" key={plan.id}>
          {plan.etiqueta && <span className="eyebrow">{plan.etiqueta}</span>}
          <h2>{plan.nombre}</h2>
          <p><b>S/ {Number(plan.precio ?? 0).toFixed(2)}</b> {plan.periodo}</p>
          {plan.descripcion && <p>{plan.descripcion}</p>}
          {Array.isArray(plan.beneficios) && <ul>{plan.beneficios.map((b) => <li key={b}>{b}</li>)}</ul>}
          {plan.comprable && Number(plan.precio) > 0 && (
            <button className="primary-button" disabled={busy !== null} onClick={() => buy(plan.id)}>
              {busy === plan.id ? 'Abriendo Mercado Pago…' : plan.cta || 'Comprar'}
            </button>
          )}
        </section>
      ))}
    </main>
  );
}
