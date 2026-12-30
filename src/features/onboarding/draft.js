const KEY = 'ingresa-onboarding';

export function loadDraft() {
  try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; }
}

export function saveDraft(draft) {
  try { localStorage.setItem(KEY, JSON.stringify(draft)); } catch { /* sin almacenamiento */ }
  return draft;
}
