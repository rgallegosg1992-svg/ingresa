import { useState } from 'react';
import { applyPreferences, getPreferences } from './preferences';

const SIZES = [['normal', 'Normal'], ['grande', 'Grande'], ['muy-grande', 'Muy grande']];
const THEMES = [['claro', 'Modo día'], ['oscuro', 'Modo noche']];

export default function Configuracion() {
  const [prefs, setPrefs] = useState(getPreferences);
  const change = (patch) => {
    const next = { ...prefs, ...patch };
    applyPreferences(next);
    setPrefs(next);
  };
  const group = (name, key, options) => (
    <div className="configuracion-tamanos">
      {options.map(([id, label]) => (
        <label key={id}>
          <input type="radio" name={name} checked={prefs[key] === id} onChange={() => change({ [key]: id })} />
          <span>{label}</span>
        </label>
      ))}
    </div>
  );
  return (
    <section className="page configuracion">
      <header className="page-header"><h1>Configuración</h1><p className="page-lead">Ajusta cómo lees y escuchas Fija.</p></header>
      <fieldset className="configuracion-card">
        <legend>Tamaño de letra</legend>
        <p>Se aplica a la plataforma en este navegador.</p>
        {group('tamano-letra', 'size', SIZES)}
        <p className="configuracion-muestra">Vista previa · Practica un tema y vuelve a repasarlo mañana.</p>
      </fieldset>
      <fieldset className="configuracion-card">
        <legend>Apariencia</legend>
        <p>Elige el modo de color.</p>
        {group('tema', 'theme', THEMES)}
      </fieldset>
    </section>
  );
}
