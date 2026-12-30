import { loadDraft } from '../onboarding/draft';
import { savePlan } from '../onboarding/savePlan';
import { api } from '../../shared/api';
import { authClient } from '../../shared/authClient';

const KEY = 'ingresa-registro-pendiente';

export function rememberProfile(profile) {
  try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch { /* sin almacenamiento */ }
}

// Guarda el perfil pendiente una vez que existe sesión; si falla, se reintenta en el próximo ingreso.
export async function flushProfile() {
  try {
    if (!authClient) return;
    const data = JSON.parse(localStorage.getItem(KEY));
    if (!data) return;
    const session = await authClient.getSession();
    if (session.data?.user?.email?.toLowerCase() !== data.email) return;
    await api.academico.createProfile({ alias: data.alias });
    await api.academico.savePhone({ telefono: data.phone, acepta: true });
    localStorage.removeItem(KEY);
  } catch (err) {
    console.warn('Ingresa: no se pudo guardar el perfil pendiente.', err);
  }
}

// Guarda el perfil y, después, el plan pendiente (sirve para correo y para Google).
export async function flushPending() {
  await flushProfile();
  try {
    if (loadDraft().pending) await savePlan();
  } catch (err) {
    console.warn('Ingresa: no se pudo guardar el plan pendiente.', err);
  }
}
