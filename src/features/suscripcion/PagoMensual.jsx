import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { payments } from './api';

const PUBLIC_KEY = import.meta.env.VITE_MP_PUBLIC_KEY;

const loadSdk = () => new Promise((resolve, reject) => {
  if (window.MercadoPago) return resolve();
  const script = document.createElement('script');
  script.src = 'https://sdk.mercadopago.com/js/v2';
  script.onload = resolve;
  script.onerror = () => reject(new Error('No se pudo cargar Mercado Pago.'));
  document.head.appendChild(script);
});

// La tarjeta se escribe en el formulario de Mercado Pago; la app solo recibe un token.
export default function PagoMensual({ planId }) {
  const [error, setError] = useState(PUBLIC_KEY ? '' : 'Falta VITE_MP_PUBLIC_KEY en el archivo .env.');
  const navigate = useNavigate();

  useEffect(() => {
    if (!PUBLIC_KEY) return undefined;
    let brick;
    let live = true;
    (async () => {
      const [{ data: plans }] = await Promise.all([payments.plans(), loadSdk()]);
      const plan = plans.find((p) => Number(p.id) === planId);
      if (!plan) throw new Error('Plan no disponible.');
      if (!live) return;
      const mp = new window.MercadoPago(PUBLIC_KEY, { locale: 'es-PE' });
      brick = await mp.bricks().create('cardPayment', 'tarjeta', {
        initialization: { amount: Number(plan.precio) },
        customization: { paymentMethods: { maxInstallments: 1 } },
        callbacks: {
          onReady: () => {},
          onError: () => setError('Revisa los datos de la tarjeta.'),
          onSubmit: async ({ token }) => {
            try {
              await payments.subscribeMonthly(planId, token);
              navigate('/app/suscripcion');
            } catch (err) { setError(err.message); throw err; }
          },
        },
      });
    })().catch((err) => live && setError(err.message));
    return () => { live = false; brick?.unmount(); };
  }, [planId, navigate]);

  return (
    <main className="page suscripcion">
      <header className="page-head"><span className="eyebrow">PLAN MENSUAL</span><h1>Renovación automática</h1>
        <p>Se cobra cada mes hasta que la canceles.</p></header>
      {error && <div className="acceso-error">{error}</div>}
      <div id="tarjeta" />
      <p><Link to="/app/pro">Volver a los planes</Link></p>
    </main>
  );
}
