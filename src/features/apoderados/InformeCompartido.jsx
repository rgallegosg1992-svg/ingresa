import { useState } from 'react';
import '../colegios/roles.css';

const API_BASE = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function createReportUrl(input) {
  if (!API_BASE) throw new Error('Falta configurar VITE_API_BASE_URL en el archivo .env.');
  const apiBase = new URL(API_BASE);
  const reportPath = `${apiBase.pathname.replace(/\/$/, '')}/aula/informe-apoderado`;
  const value = input.trim();
  if (!value) throw new Error('Pega el enlace o token que te compartió el docente.');

  if (/^https?:\/\//i.test(value)) {
    const provided = new URL(value);
    if (provided.origin !== apiBase.origin || provided.pathname !== reportPath) {
      throw new Error('El enlace no corresponde al servicio de informes configurado.');
    }
    if (!provided.searchParams.get('token')) throw new Error('El enlace no incluye un token de acceso.');
    return provided.toString();
  }

  const report = new URL(reportPath, apiBase.origin);
  report.searchParams.set('token', value);
  return report.toString();
}

export default function InformeCompartido() {
  const [value, setValue] = useState('');
  const [error, setError] = useState('');

  function openReport(event) {
    event.preventDefault();
    setError('');
    try {
      const url = createReportUrl(value);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (err) {
      setError(err.message || 'No se pudo validar el enlace.');
    }
  }

  return (
    <main className="page parent-report-access">
      <header className="page-head"><div><span className="eyebrow">ACOMPAÑAMIENTO FAMILIAR</span><h1>Informe compartido</h1></div></header>
      <section className="settings-card">
        <p>Abre el informe con el enlace seguro o token que te compartió el docente.</p>
        <form onSubmit={openReport}>
          <label htmlFor="parent-report-link">Enlace o token</label>
          <input id="parent-report-link" className="field" value={value} onChange={(event) => setValue(event.target.value)} autoComplete="off" />
          {error && <p className="acceso-error" role="alert">{error}</p>}
          <button className="primary-button" type="submit">Abrir informe</button>
        </form>
      </section>
    </main>
  );
}
