import { apiCompat as api } from '../../shared/apiCompat';

const KEY = 'ingresa-pago';

export function pendingPlan() {
  try { return Number(localStorage.getItem(KEY)) || null; } catch { return null; }
}

// Abre Mercado Pago en otra pestaña; esta se queda esperando la confirmación del backend.
export async function startCheckout(planId, idempotencyKey) {
  const tab = window.open('', '_blank');
  try {
    const { data } = await api.payments.checkout(planId, idempotencyKey);
    try { localStorage.setItem(KEY, String(planId)); } catch { /* sin almacenamiento */ }
    if (tab) { tab.opener = null; tab.location.href = data.checkout_url; return true; }
    window.location.assign(data.checkout_url);
    return false;
  } catch (err) {
    tab?.close();
    throw err;
  }
}
