import { Link, Navigate, NavLink, useLocation } from 'react-router-dom';
import { api } from '../../shared/api';
import { useAsync } from '../../shared/useAsync';
import MobileMenu from './MobileMenu';
import NavIcon from './NavIcon';
import { extraMenu, mainMenu } from './menu';

function SettingsIcon() {
  return <svg className="nav-art" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
    <path d="M10 3h4l.7 2.8 2 .9 2.5-1.4 2 3.5-2 2.1v2.2l2 2.1-2 3.5-2.5-1.4-2 .9L14 21h-4l-.7-2.8-2-.9-2.5 1.4-2-3.5 2-2.1v-2.2l-2-2.1 2-3.5 2.5 1.4 2-.9z" />
    <circle cx="12" cy="12" r="3" />
  </svg>;
}

function Item({ item }) {
  return (
    <NavLink to={item.to} className={({ isActive }) => [isActive && 'activo', item.className].filter(Boolean).join(' ')}>
      {item.icon === 'configuracion' ? <SettingsIcon /> : <NavIcon name={item.icon} ext={item.ext} className="nav-art" />}
      <small>{item.label}</small>
    </NavLink>
  );
}

export default function AppShell({ children }) {
  const { pathname } = useLocation();
  const { data: appSession, loading: sessionLoading, error: sessionError } = useAsync(api.session.me);
  const { data: academicProfile, loading: profileLoading } = useAsync(api.academico.profile);
  const roleCandidates = [
    appSession?.authorization?.role,
    appSession?.profile?.rol,
    appSession?.profile?.role,
    appSession?.perfil?.rol,
    appSession?.perfil?.role,
    appSession?.rol,
    appSession?.user?.authorization?.role,
    appSession?.user?.appProfile?.rol,
    appSession?.user?.appProfile?.role,
    appSession?.user?.profile?.rol,
    appSession?.user?.profile?.role,
    appSession?.user?.perfil?.rol,
    appSession?.user?.perfil?.role,
    appSession?.user?.rol,
    academicProfile?.rol,
    academicProfile?.role,
    academicProfile?.perfil?.rol,
    academicProfile?.perfil?.role,
    appSession?.role,
    appSession?.user?.role,
  ];
  const roleValue = roleCandidates
    .filter((candidate) => typeof candidate === 'string' && candidate.trim())
    .map((candidate) => candidate.trim().toLowerCase().replace(/[ -]+/g, '_'))
    .find((candidate) => ['admin', 'admin_plataforma', 'admin_colegio', 'docente', 'apoderado', 'alumno', 'estudiante', 'student'].includes(candidate)) ?? '';
  const role = roleValue === 'admin' ? 'admin_plataforma' : roleValue;
  const isParent = role === 'apoderado';
  const isAdmin = ['admin_plataforma', 'admin_colegio'].includes(role);
  const roleItems = isParent
    ? [
      { to: '/app/apoderado', label: 'Informes', icon: 'progreso' },
      { to: '/app/perfil', label: 'Mi perfil', icon: 'perfil' },
    ]
    : role === 'docente'
      ? [{ to: '/app/docente', label: 'Seguimiento', icon: 'progreso' }]
      : ['admin_plataforma', 'admin_colegio'].includes(role)
        ? role === 'admin_plataforma'
          ? [{ to: '/app/admin', label: 'Administración', icon: 'configuracion' }]
          : [{ to: '/app/admin/colegios', label: 'Colegios', icon: 'mundos' }]
        : [];
  const primaryItems = isParent || isAdmin ? roleItems : mainMenu;
  const extraRoleItems = isParent || isAdmin ? [] : roleItems;
  const inAdmin = pathname.startsWith('/app/admin');
  const roleLoading = sessionLoading || profileLoading;
  const hasAdminAccess = role === 'admin_plataforma'
    || (role === 'admin_colegio' && pathname === '/app/admin/colegios');

  if (pathname === '/app/camino' && roleLoading) {
    return <div className="marco"><main className="page" role="status">Comprobando tu acceso.</main></div>;
  }
  if (pathname === '/app/camino' && isAdmin) return <Navigate to="/app/admin" replace />;

  return (
    <div className="marco">
      <nav className="lateral" aria-label="Secciones">
        <Link to={isParent ? '/app/apoderado' : '/app/camino'} className="marca-lateral">fija<span>.</span></Link>
        {primaryItems.map((item) => <Item key={item.to} item={item} />)}
        {extraRoleItems.map((item) => <Item key={item.to} item={item} />)}
        {!isParent && !isAdmin && <Item item={{ to: '/app/configuracion', label: 'Configuraci\u00f3n', icon: 'configuracion', className: 'solo-escritorio lateral-configuracion' }} />}
        {!isParent && !isAdmin && <div className="lateral-extra">{extraMenu.map((item) => <Item key={item.to} item={item} />)}</div>}
      </nav>
      <MobileMenu role={role} />
      {inAdmin && roleLoading ? (
        <main className="page" role="status">Comprobando permisos.</main>
      ) : inAdmin && !hasAdminAccess ? (
        <main className="page" role="alert">
          <section className="settings-card">
            <h1>No tienes acceso a esta sección</h1>
            <p>{sessionError || 'La administración de plataforma está reservada a cuentas con el rol correspondiente.'}</p>
            <Link className="primary-button" to="/app/camino">Volver a la app</Link>
          </section>
        </main>
      ) : children}
    </div>
  );
}
