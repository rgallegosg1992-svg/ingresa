const read = (key, fallback) => { try { return localStorage.getItem(key) || fallback; } catch { return fallback; } };

export const getPreferences = () => ({ size: read('ingresa-tamano', 'normal'), theme: read('ingresa-tema', 'oscuro') });

export function applyPreferences({ size, theme } = getPreferences()) {
  document.documentElement.dataset.tamanoTexto = size;
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem('ingresa-tamano', size);
    localStorage.setItem('ingresa-tema', theme);
  } catch { /* sin almacenamiento */ }
}
