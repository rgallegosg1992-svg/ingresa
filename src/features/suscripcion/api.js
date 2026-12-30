import { authClient } from '../../shared/authClient';

const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

async function request(path, body) {
  if (!base) throw new Error('Falta VITE_API_BASE_URL en el archivo .env.');
  const session = await authClient?.getSession();
  if (!session?.data?.session) throw new Error('Inicia sesión para continuar.');
  const token = (await authClient.token()).data?.token;
  if (!token) throw new Error('No se pudo validar la sesión.');
  const response = await fetch(`${base}/pagos/${path}`, {
    method: body ? 'POST' : 'GET',
    headers: { Authorization: `Bearer ${token}`, ...(body && { 'Content-Type': 'application/json' }) },
    body: body && JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Error de pagos (${response.status})`);
  return data;
}

export const payments = {
  plans: () => request('planes'),
  access: () => request('acceso/detalle'),
  claimAccess: () => request('acceso/reclamar', {}),
  checkout: (planId, key) => request('checkout', { plan_id: Number(planId), idempotency_key: key }),
  subscribeMonthly: (planId, token) => request('suscripcion-mensual', { plan_id: Number(planId), card_token_id: token }),
  cancelRenewal: () => request('suscripcion-mensual/cancelar', {}),
  trialStatus: () => request('prueba/estado'),
  startTrial: () => request('prueba/iniciar', {}),
  guaranteeStatus: () => request('garantia/estado'),
  requestRefund: (motivo) => request('garantia/solicitar', { motivo }),
  activateFree: () => request('plan-gratuito/activar', {}),
  redeemGift: (campania) => request('regalo/activar', { campania }),
};
