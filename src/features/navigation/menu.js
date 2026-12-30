export const mainMenu = [
  { to: '/app/camino', label: 'En camino', icon: 'camino' },
  { to: '/app/social', label: 'Amigos', icon: 'dinamicas' },
  { to: '/app/misiones', label: 'Misiones', icon: 'misiones' },
  { to: '/app/tienda', label: 'Tienda', icon: 'tienda-local', className: 'solo-escritorio' },
  { to: '/app/pro', label: 'Premium', icon: 'modo-pro', ext: 'svg', className: 'lateral-pro' },
  { to: '/app/perfil', label: 'Perfil', icon: 'perfil' },
];

export const extraMenu = [
  { to: '/app/mundos', label: 'Materias', icon: 'mundos' },
  { to: '/app/simulacro-libre', label: 'Simulacro', icon: 'simulacro' },
];

export const studyMenu = [
  { to: '/app/mundos', label: 'Zona de estudio', detail: 'Tus mundos y materias', icon: 'mundos' },
  { to: '/app/simulacro-libre', label: 'Simulacros', detail: 'Evaluación semanal y simulacro completo', icon: 'simulacro' },
  { to: '/app/repaso-errores', label: 'Repaso de errores', detail: 'Tus errores, hasta dominarlos', icon: 'repaso' },
  { to: '/app/progreso', label: 'Progreso', detail: 'Cómo vas, tema por tema', icon: 'progreso' },
  { to: '/app/mini-prueba', label: 'Mini prueba', detail: 'Evaluación corta', icon: 'simulacro' },
  { to: '/app/mascota', label: 'Mascota', detail: 'Cuida a tu compañero', icon: 'perfil' },
  { to: '/app/tienda', label: 'Tienda', detail: 'Artículos para tu mascota', icon: 'tienda-local' },
];
