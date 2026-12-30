import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import NavIcon from './NavIcon';
import { studyMenu } from './menu';

const studyItems = studyMenu.filter((item) => !['/app/mascota', '/app/tienda'].includes(item.to));
const moreItems = [
  ...studyMenu.filter((item) => ['/app/mascota', '/app/tienda'].includes(item.to)),
  { to: '/app/configuracion', label: 'Configuraci\u00f3n', detail: 'Letra, colores y sonidos', icon: 'configuracion' },
];

function MenuItem({ item, onNavigate }) {
  return <NavLink to={item.to} className={({ isActive }) => isActive ? 'activo' : ''} onClick={onNavigate}>
    {item.icon === 'configuracion'
      ? <span className="menu-celular-engranaje" aria-hidden="true">{'\u2699'}</span>
      : <NavIcon name={item.icon} size={30} />}
    <span><b>{item.label}</b><small>{item.detail}</small></span>
  </NavLink>;
}

export default function MobileMenu({ role }) {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  const isParent = role === 'apoderado';
  const isAdmin = ['admin_plataforma', 'admin_colegio'].includes(role);
  const roleItems = isParent
    ? [
      { to: '/app/apoderado', label: 'Informes', detail: 'Enlaces compartidos por el docente', icon: 'progreso' },
      { to: '/app/perfil', label: 'Mi perfil', detail: 'Información de tu cuenta', icon: 'perfil' },
    ]
    : role === 'docente'
      ? [{ to: '/app/docente', label: 'Seguimiento', detail: 'Informes para apoderados', icon: 'progreso' }]
      : ['admin_plataforma', 'admin_colegio'].includes(role)
        ? role === 'admin_plataforma'
          ? [{ to: '/app/admin', label: 'Administración', detail: 'Panel de plataforma', icon: 'configuracion' }]
          : [{ to: '/app/admin/colegios', label: 'Colegios', detail: 'Administrar institución', icon: 'mundos' }]
        : [];
  const visibleStudyItems = isParent || isAdmin ? roleItems : studyItems;
  const visibleMoreItems = isParent || isAdmin ? [] : [...moreItems, ...roleItems];
  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (event) => event.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    document.body.classList.add('menu-celular-abierto');
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.classList.remove('menu-celular-abierto');
    };
  }, [open]);

  return <>
    <button type="button" className="menu-celular-boton" aria-label={'Abrir men\u00fa'} aria-expanded={open} onClick={() => setOpen(true)}>
      <span /><span /><span />
    </button>
    {open && <div className="menu-celular" role="dialog" aria-modal="true" aria-label={'Men\u00fa'}>
      <button type="button" className="menu-celular-fondo" aria-label={'Cerrar men\u00fa'} onClick={() => setOpen(false)} />
      <nav className="menu-celular-panel">
        <header>
          <span className="marca">fija<b>.</b></span>
          <button type="button" aria-label={'Cerrar men\u00fa'} onClick={() => setOpen(false)}>{'\u00d7'}</button>
        </header>
        <p className="menu-celular-titulo">{isAdmin ? 'Administraci\u00f3n' : isParent ? 'Cuenta' : 'Estudiar'}</p>
        {visibleStudyItems.map((item) => <MenuItem key={item.to} item={item} onNavigate={() => setOpen(false)} />)}
        {!isParent && !isAdmin && <p className="menu-celular-titulo">M&aacute;s</p>}
        {visibleMoreItems.map((item) => <MenuItem key={item.to} item={item} onNavigate={() => setOpen(false)} />)}
      </nav>
    </div>}
  </>;
}
