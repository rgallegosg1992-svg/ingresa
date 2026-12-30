import { api } from '../../shared/api';
import { authClient } from '../../shared/authClient';
import { loadDraft, saveDraft } from './draft';

// Crea en el backend el plan pendiente. Devuelve false si todavía no hay sesión.
export async function savePlan() {
  const draft = loadDraft();
  const session = authClient ? await authClient.getSession() : null;
  if (!session?.data?.session) return false;
  // El plan exige que el perfil exista; si ya existe, el backend no lo modifica.
  const alias = (draft.name || session.data.user?.name || '').trim();
  await api.academico.createProfile({ alias: alias.length >= 2 ? alias : 'Estudiante' });
  await api.academico.createPlan({
    universidad: draft.university,
    nivel: draft.level,
    modalidad: draft.modality,
  });
  saveDraft({ ...draft, pending: false });
  return true;
}
