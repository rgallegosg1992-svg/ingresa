import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { api } from '../../shared/api';
import { authClient } from '../../shared/authClient';
import { useAsync } from '../../shared/useAsync';
import { useStudyPlan } from '../camino/useStudyPlan';

export default function Perfil() {
  const { data: profile, loading, error } = useAsync(api.academico.profile);
  const { loading: planLoading, plan, error: planError } = useStudyPlan();
  const { data: petSnapshot, loading: petLoading, error: petError } = useAsync(api.pets.snapshot);
  const navigate = useNavigate();
  const sessionResult = authClient?.useSession?.();
  const session = sessionResult?.data ?? null;
  const [signingOut, setSigningOut] = useState(false);
  const name = profile?.alias || 'Perfil';
  const pet = petSnapshot?.pet;

  async function signOut() {
    if (!authClient || signingOut) return;
    setSigningOut(true);
    try {
      await authClient.signOut();
      navigate('/app/entrar', { replace: true });
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <main className="page perfil-pagina">
      <header className="page-head">
        <div><span className="eyebrow">TU CUENTA</span><h1>Perfil</h1></div>
      </header>
      <nav className="perfil-secciones" aria-label="Secciones de perfil">
        <NavLink to="/app/perfil" end><b>Cuenta</b></NavLink>
        <NavLink to="/app/progreso"><b>Progreso</b></NavLink>
        <NavLink to="/app/suscripcion"><b>Suscripción</b></NavLink>
      </nav>

      {loading && <p role="status">Cargando.</p>}
      {error && <div className="acceso-error" role="alert">{error}</div>}
      {profile && <>
        <section className="pf-hero fondo-azul" aria-label="Tu tarjeta de perfil">
          <div className="pf-escenario">
            {pet
              ? <Link to="/app/mascota" className="pf-biko pf-inicial" aria-label="Vestir a Fija">{pet.name?.[0]?.toLocaleUpperCase('es') || 'F'}</Link>
              : <div className="pf-biko pf-inicial" aria-hidden="true">{name[0]?.toLocaleUpperCase('es') || 'P'}</div>}
            <span className="pf-piso" aria-hidden="true" />
            <p className="pf-lleva">{petLoading ? 'Cargando.' : petError ? petError : pet ? <><b>{pet.name}</b> · <Link to="/app/mascota">Vestir a Fija</Link></> : <>Fija todavía no lleva ropa. <Link to="/app/tienda">Vístelo</Link></>}</p>
          </div>
          <div className="pf-datos">
            <h2>{name}</h2>
            {profile.carrera && <p className="pf-carrera">{profile.carrera}</p>}
            <div className="pf-cifras">
              <span><i aria-hidden="true">{'\u{1F525}'}</i><b>{Number(profile.racha_actual ?? 0)}</b><small>{Number(profile.racha_actual ?? 0) === 1 ? 'd&iacute;a de racha' : 'd&iacute;as de racha'}</small></span>
              <span><i aria-hidden="true">{'\u26A1'}</i><b>{Number(profile.xp ?? 0)}</b><small>XP</small></span>
              <span><i aria-hidden="true">{'\u{1FA99}'}</i><b>{Number(pet?.coin_balance ?? profile.monedas ?? 0)}</b><small>monedas</small></span>
            </div>
            <div className="pf-acciones">
              <Link to="/app/mascota">Vestir a Fija</Link>
            </div>
          </div>
        </section>

        <section className="settings-card pf-cuenta">
          <h2>Tu cuenta</h2>
          <div className="row"><span><b>Correo</b><br />{session?.user?.email ?? '-'}</span></div>
          <Link className="row" to="/app/configuracion"><span><b>Configuración</b><br />Tamaño de texto y apariencia</span></Link>
          <button type="button" className="row pf-salir" disabled={signingOut} onClick={signOut}>
            <span><b>{signingOut ? 'Cerrando sesión.' : 'Cerrar sesión'}</b><br />Tendrás que ingresar de nuevo</span>
          </button>
        </section>
        <section className="settings-card">
          <span className="eyebrow">TU RUTA ACTUAL</span>
          {planLoading ? <p role="status">Cargando.</p> : <p><b>{plan?.titulo ?? 'Todavía no tienes un plan'}</b></p>}
          {planError && <div className="acceso-error" role="alert">{planError}</div>}
          <div className="profile-plan-actions">
            <Link to="/app/onboarding">Editar mi plan</Link><Link to="/app/camino">Ver camino</Link>
          </div>
        </section>
      </>}
      {!profile && !loading && !error && <p>No se encontraron datos del perfil.</p>}
    </main>
  );
}
