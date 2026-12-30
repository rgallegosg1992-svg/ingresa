import { useState } from 'react';
import { Link } from 'react-router-dom';
import { payments } from './api';
import { useAsync } from './useAsync';

const STATUS_LABELS = {
  activa: 'Activa',
  prueba: 'En prueba',
  pendiente: 'Pendiente de pago',
  vencida: 'Vencida',
  cancelada: 'Cancelada',
};
const date = (value) => (value ? new Date(value).toLocaleDateString('es-PE', { dateStyle: 'long' }) : 'Sin vencimiento');

// Cada consulta se resuelve por separado para que un fallo no oculte las demás.
const load = async () => {
  await payments.claimAccess().catch(() => null);
  const access = await payments.access();
  const guarantee = await payments.guaranteeStatus().catch(() => null);
  return { data: { sub: access.suscripcion, guarantee } };
};

export default function MiSuscripcion() {
  const { data, loading, error, reload } = useAsync(load);
  const [message, setMessage] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const sub = data?.sub;
  const guarantee = data?.guarantee;

  async function run(action, question) {
    if (question && !window.confirm(question)) return;
    setBusy(true);
    setMessage('');
    try { setMessage(await action()); reload(); }
    catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return (
    <main className="page suscripcion subscription-account-page">
      <header className="page-head">
        <div><span className="eyebrow">TU CUENTA</span><h1>Mi suscripción</h1></div>
      </header>
      {loading && !data && <p role="status">Cargando.</p>}
      {(error || message) && <p className={error ? 'acceso-error' : 'acceso-aviso'} role="status">{error || message}</p>}

      {data && (
        <section className="subscription-info" aria-label="Estado de tu suscripción">
          {sub ? (
            <dl>
              <div>
                <dt>Estado</dt>
                <dd><span className={'subscription-status-pill subscription-status-' + (sub.estado ?? 'unknown')}>
                  {STATUS_LABELS[sub.estado] ?? sub.estado ?? '—'}
                </span></dd>
              </div>
              <div><dt>Plan</dt><dd>{sub.plan_nombre ?? '—'}</dd></div>
              <div>
                <dt>{sub.estado === 'prueba' && sub.renovacion_automatica
                  ? 'Primer cobro'
                  : sub.renovacion_automatica ? 'Próxima renovación' : 'Acceso hasta'}</dt>
                <dd>{date(sub.vence_en)}</dd>
              </div>
            </dl>
          ) : <p className="subscription-empty">No tienes un plan activo.</p>}
          <Link className="subscription-info-link" to="/app/pro">Ver planes</Link>
          {!sub && (
            <button className="ghost-button" disabled={busy}
              onClick={() => run(async () => (await payments.activateFree()).motivo)}>Activar plan gratis</button>
          )}
          {sub?.proveedor_pago === 'google_play' && <p className="subscription-note">Administra o cancela este plan desde Google Play.</p>}
          {sub?.proveedor_pago === 'mercado_pago' && sub.renovacion_automatica && (
            <button className="danger-button" disabled={busy}
              onClick={() => run(async () => { await payments.cancelRenewal(); return 'Renovación cancelada.'; },
                '¿Cancelar la renovación automática?')}>Cancelar renovación</button>
          )}
        </section>
      )}

      {guarantee?.ya_solicitado && <p className="subscription-note">Reembolso solicitado: {guarantee.estado_solicitud}.</p>}
      {guarantee?.puede_pedir && (
        <section className="subscription-guarantee">
          <h2>Garantía de devolución</h2>
          <p>{guarantee.plan}: {guarantee.moneda} {guarantee.monto}. Te quedan {guarantee.dias_restantes} día(s).</p>
          <textarea className="field" maxLength={500} placeholder="Motivo (opcional)" value={reason} onChange={(e) => setReason(e.target.value)} />
          <button className="ghost-button" disabled={busy}
            onClick={() => run(async () => (await payments.requestRefund(reason.trim() || null)).mensaje,
              '¿Pedir la devolución? Perderás el acceso de este plan.')}>Pedir devolución</button>
        </section>
      )}
    </main>
  );
}