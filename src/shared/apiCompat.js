import { api } from './api';

// Mantiene la API configurada del proyecto y expone las operaciones que usa
// el frontend del APK, con las mismas rutas de su código fuente.
export const apiCompat = {
  ...api,
  community: {
    ...api.community,
    referral: () => api.request('comunidad', 'referidos'),
    requests: () => api.request('comunidad', 'solicitudes'),
    addFriend: (code) => api.post('comunidad', 'amigos', { codigo_amistad: code }),
    respond: (id, accept) => api.patch('comunidad', `solicitudes/${encodeURIComponent(id)}`, { aceptar: accept }),
  },
  pets: {
    ...api.pets,
    create: (name) => api.post('mascotas', 'crear', { nombre: name }),
    buy: (itemId) => api.post('mascotas', 'compras', { item_id: itemId }),
    equip: (itemId) => api.post('mascotas', 'equipar', { item_id: itemId }),
  },
  payments: {
    ...api.payments,
    plans: () => api.request('pagos', 'planes'),
    access: () => api.request('pagos', 'acceso/detalle'),
    trialStatus: () => api.request('pagos', 'prueba/estado'),
    startTrial: () => api.post('pagos', 'prueba/iniciar'),
    checkout: (planId, key) => api.post('pagos', 'checkout', {
      plan_id: Number(planId),
      idempotency_key: key,
    }),
  },
};

const base = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

export async function publicPost(path, body) {
  if (!base) throw new Error('Falta configurar VITE_API_BASE_URL en el archivo .env.');
  const response = await fetch(`${base}/academico/${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.error || `Error de API (${response.status})`);
  return data.data;
}
