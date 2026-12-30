import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { startCheckout } from './checkout';
import { payments } from './api';
import { useAsync } from './useAsync';

const isMonthly = (plan) => /mensual/i.test(plan.nombre) && Number(plan.dias_acceso) === 30;

export default function Premium() {
  const { data: plans, loading, error } = useAsync(payments.plans);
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
    <main className="page suscripcion subscription-plans-page">
      <header className="subscription-plans-head">
        <span className="eyebrow">PREMIUM</span>
        <h1>Elige tu plan</h1>
      </header>
      {loading && <p role="status">Cargando.</p>}
      {error && <Link to="/app/entrar">Entra a tu cuenta para ver los precios</Link>}
      {(error || message) && <div className="acceso-error" role="alert">{error || message}</div>}
      {Array.isArray(plans) && plans.length > 0 && (
        <div className="subscription-plan-grid" aria-label="Planes disponibles">
          {plans.map((plan) => (
            <article
              className={"subscription-plan-card" + (plan.destacado ? " subscription-plan-featured" : "")}
              key={plan.id}
            >
              {plan.etiqueta && <span className="subscription-plan-badge">{plan.etiqueta}</span>}
              <h2>{plan.nombre}</h2>
              <p className="subscription-plan-price">
                <b>S/ {Number(plan.precio ?? 0).toFixed(2)}</b>
                {plan.periodo && <small>{plan.periodo}</small>}
              </p>
              {plan.descripcion && <p className="subscription-plan-description">{plan.descripcion}</p>}
              {Array.isArray(plan.beneficios) && plan.beneficios.length > 0 && (
                <ul>{plan.beneficios.map((benefit) => <li key={benefit}>{benefit}</li>)}</ul>
              )}
              <div className="subscription-plan-actions">
                {isMonthly(plan) && plan.comprable && (
                  <Link to={"/app/pagar?mensual=" + plan.id}>Suscribirme con renovación automática</Link>
                )}
                {plan.comprable && Number(plan.precio) > 0 && (
                  <button className="primary-button" disabled={busy !== null} onClick={() => buy(plan.id)}>
                    {busy === plan.id ? 'Abriendo Mercado Pago…' : plan.cta || 'Comprar'}
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}
      <nav className="subscription-shortcuts" aria-label="Opciones de suscripción">
        <Link to="/app/prueba">Probar gratis</Link>
        <Link to="/app/suscripcion">Mi suscripción</Link>
        <Link to="/app/regalo">Tengo un regalo</Link>
      </nav>
    </main>
  );
}