import { useEffect, useState } from 'react';
import { api } from '../../shared/api';
import './roles.css';

const emptyForm = {
  nombre: '', nombre_corto: '', tipo: '', lema: '', logo_url: '', publicada: false,
  color_primario: '', color_acento: '', color_secundario: '', mensaje_bienvenida: '',
};

function institutionsFrom(result) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.colegios)) return result.colegios;
  if (Array.isArray(result?.data?.colegios)) return result.data.colegios;
  return [];
}

function formFrom(institution) {
  return Object.fromEntries(Object.keys(emptyForm).map((key) => [
    key,
    key === 'publicada' ? Boolean(institution?.[key]) : institution?.[key] ?? '',
  ]));
}

export default function ColegiosAdmin() {
  const [rows, setRows] = useState([]);
  const [selectedId, setSelectedId] = useState('');
  const [form, setForm] = useState(emptyForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function load() {
    setLoading(true);
    setError('');
    try {
      const nextRows = institutionsFrom(await api.institutions.list());
      setRows(nextRows);
      const selected = nextRows.find((row) => String(row.id) === String(selectedId)) ?? nextRows[0];
      setSelectedId(selected ? String(selected.id) : '');
      setForm(formFrom(selected));
    } catch (err) {
      setError(err.message || 'No se pudo consultar la lista de colegios.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function selectInstitution(id) {
    const institution = rows.find((row) => String(row.id) === String(id));
    setSelectedId(id);
    setForm(formFrom(institution));
    setMessage('');
    setError('');
  }

  function change(key, value) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function save(event) {
    event.preventDefault();
    if (!selectedId || saving) return;
    setSaving(true);
    setMessage('');
    setError('');
    try {
      await api.institutions.update(selectedId, { ...form, id: selectedId });
      setMessage('Datos del colegio actualizados.');
      await load();
    } catch (err) {
      setError(err.message || 'No se pudo guardar el colegio.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page colleges-admin">
      <header className="page-head"><div><span className="eyebrow">ADMINISTRACIÓN</span><h1>Colegios</h1></div></header>
      {error && <p className="acceso-error" role="alert">{error}</p>}
      {message && <p className="acceso-aviso" role="status">{message}</p>}
      {loading && <p role="status">Cargando colegios.</p>}
      {!loading && rows.length === 0 && !error && <p className="settings-card">Todavía no hay colegios ni academias registrados.</p>}
      {rows.length > 0 && (
        <>
          <label className="colleges-select">Colegio
            <select value={selectedId} onChange={(event) => selectInstitution(event.target.value)}>
              {rows.map((row) => <option key={row.id} value={row.id}>{row.nombre}</option>)}
            </select>
          </label>
          <form className="settings-card colleges-form" onSubmit={save}>
            <h2>Datos del colegio</h2>
            <label>Nombre<input value={form.nombre} onChange={(event) => change('nombre', event.target.value)} required maxLength={160} /></label>
            <label>Nombre corto<input value={form.nombre_corto} onChange={(event) => change('nombre_corto', event.target.value)} maxLength={60} /></label>
            <label>Tipo<input value={form.tipo} onChange={(event) => change('tipo', event.target.value)} maxLength={60} /></label>
            <label>Lema<input value={form.lema} onChange={(event) => change('lema', event.target.value)} maxLength={180} /></label>
            <label>URL del logotipo<input type="url" value={form.logo_url} onChange={(event) => change('logo_url', event.target.value)} /></label>
            <div className="colleges-colors">
              <label>Color primario<input value={form.color_primario} onChange={(event) => change('color_primario', event.target.value)} /></label>
              <label>Color de acento<input value={form.color_acento} onChange={(event) => change('color_acento', event.target.value)} /></label>
              <label>Color secundario<input value={form.color_secundario} onChange={(event) => change('color_secundario', event.target.value)} /></label>
            </div>
            <label>Mensaje de bienvenida<textarea value={form.mensaje_bienvenida} onChange={(event) => change('mensaje_bienvenida', event.target.value)} rows={3} /></label>
            <label className="colleges-published"><input type="checkbox" checked={form.publicada} onChange={(event) => change('publicada', event.target.checked)} /> Colegio publicado</label>
            <button className="primary-button" type="submit" disabled={saving}>{saving ? 'Guardando…' : 'Guardar cambios'}</button>
          </form>
        </>
      )}
    </main>
  );
}
