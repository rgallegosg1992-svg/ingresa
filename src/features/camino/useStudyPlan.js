import { useEffect, useState } from 'react';
import { api } from '../../shared/api';
import { authClient } from '../../shared/authClient';
import { flushPending } from '../auth/saveProfile';

export function useStudyPlan() {
  const [state, setState] = useState({ loading: true, plan: null, error: '' });
  useEffect(() => {
    let live = true;
    (async () => {
      if (authClient) {
        const session = await authClient.getSession();
        if (session?.error) throw new Error(session.error.message || 'No se pudo validar la sesión.');
      }
      await flushPending();
      const result = await api.academico.plans();
      const plans = Array.isArray(result?.data) ? result.data : [];
      const active = plans.find((candidate) => candidate.activo) ?? null;
      if (!active) {
        if (live) setState({ loading: false, plan: null, error: '' });
        return;
      }

      let plan = active;
      if ((!Array.isArray(active.items) || active.items.length === 0) && active.id != null) {
        const detail = await api.academico.plan(active.id);
        if (detail?.data && typeof detail.data === 'object') {
          plan = { ...active, ...detail.data };
        }
      }

      const items = Array.isArray(plan.items) ? plan.items : [];
      if (live) setState({ loading: false, plan: items.length ? { ...plan, items } : null, error: '' });
    })().catch((err) => live && setState({ loading: false, plan: null, error: err.message }));
    return () => { live = false; };
  }, []);
  return state;
}
