import { Link } from 'react-router-dom';

const ART = '/app/art/ingresa/';
const HIGHLIGHTS = [
  ['camino.png', 'Tu plan de hoy', 'Lecciones cortas y claras'],
  ['repaso.png', 'Repasas tus errores', 'Lo que fallas vuelve a salir'],
  ['misiones.png', 'Racha y misiones', 'Estudiar se siente como avanzar'],
];

export default function AuthLayout({ title, lead, children }) {
  return (
    <section className="acceso acceso2">
      <div className="acceso-shell">
        <aside className="acceso-visual" aria-hidden="true">
          <div className="acceso-orbita orbita-uno" />
          <div className="acceso-orbita orbita-dos" />
          <img className="acceso2-biko" src={`${ART}onboarding/biko.png`} alt="" />
          <h2>Tu meta ya es difícil.<br />Tu ruta no debería serlo.</h2>
          <p>Fija ordena lo que debes estudiar y ajusta el siguiente paso con tus resultados.</p>
          <div className="acceso-mini-ruta acceso2-ruta">
            {HIGHLIGHTS.map(([icon, name, text]) => (
              <div key={name}>
                <img src={ART + icon} alt="" />
                <span><b>{name}</b><small>{text}</small></span>
              </div>
            ))}
          </div>
        </aside>
        <div className="acceso-caja">
          <div className="acceso2-movil" aria-hidden="true">
            <img className="acceso2-movil-biko" src={`${ART}onboarding/biko.png`} alt="" />
            <div><b>Tu ruta hacia la universidad</b></div>
          </div>
          <Link to="/app/precios" style={{ textDecoration: 'none' }}>
            <div className="brand">fija<span>.</span></div>
          </Link>
          <h1>{title}</h1>
          {lead && <p className="acceso-lead">{lead}</p>}
          {children}
        </div>
      </div>
    </section>
  );
}
