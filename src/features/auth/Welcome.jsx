import { Link } from 'react-router-dom';

export default function Welcome() {
  return (
    <section className="acceso acceso-bienvenida">
      <div className="acceso-caja welcome bienvenida-pago">
        <div className="bp-principal">
          <img className="bp-logo" src="/app/brand-logo.png" alt="Fija Preuniversitaria" />
          <div className="purchase-success-mark">
            <i>✓</i><span><b>Pago confirmado</b><small>Tu acceso ya está activo</small></span>
          </div>
          <h1>Bienvenido a Fija.</h1>
          <p className="acceso-lead">Tu plan ya está activo. Puedes estudiar aquí mismo o instalar la app de Google Play para continuar desde tu celular.</p>
          <Link className="primary-button" to="/app/camino">Empezar mi primera lección · 5 min</Link>
          <p className="note">¿Dudas? Escríbenos al <a href="https://wa.me/51949255376" target="_blank" rel="noreferrer">WhatsApp +51 949 255 376</a>: te respondemos en menos de 2 horas (8 a. m. – 10 p. m.).</p>
        </div>
      </div>
    </section>
  );
}
