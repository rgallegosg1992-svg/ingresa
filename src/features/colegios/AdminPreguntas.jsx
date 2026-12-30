import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { useAsync } from '../../shared/useAsync';
import { adminRecords, displayValue } from './adminRecords';
import './admin-tools.css';

export default function AdminPreguntas() {
  const { data, loading, error, reload } = useAsync(api.academico.adminQuestionReview);
  const [selected, setSelected] = useState([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState('');
  const questions = adminRecords(data, ['preguntas', 'items', 'resultados', 'pendientes']);

  function toggle(id) {
    setSelected((current) => current.includes(id) ? current.filter((value) => value !== id) : [...current, id]);
    setNotice('');
  }

  async function publish() {
    if (!selected.length || saving) return;
    setSaving(true);
    setNotice('');
    try {
      await api.academico.publishAdminQuestions(selected);
      setSelected([]);
      setNotice('Preguntas publicadas.');
      reload();
    } catch (err) {
      setNotice(err.message || 'No se pudieron publicar las preguntas seleccionadas.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="page admin-tools">
      <header className="page-head">
        <div><span className="eyebrow">ADMINISTRACIÓN</span><h1>Preguntas</h1></div>
        <Link className="ghost-button" to="/app/admin">Volver a Administración</Link>
      </header>
      <p>Revisa las preguntas recibidas y publica las que confirmes.</p>
      {error && <p className="acceso-error" role="alert">{error}</p>}
      {notice && <p className={notice.includes('No se pudieron') ? 'acceso-error' : 'acceso-aviso'} role="status">{notice}</p>}
      {loading && <p role="status">Cargando preguntas.</p>}
      {!loading && !error && questions.length === 0 && <section className="settings-card">No hay preguntas pendientes de revisión.</section>}
      {!loading && questions.length > 0 && <>
        <div className="admin-tools-actions">
          <button className="primary-button" type="button" disabled={!selected.length || saving} onClick={publish}>
            {saving ? 'Publicando.' : `Publicar seleccionadas (${selected.length})`}
          </button>
          <button className="ghost-button" type="button" onClick={() => { setSelected(questions.map((item) => item.id).filter((id) => id != null)); setNotice(''); }}>
            Seleccionar todas
          </button>
          <button className="ghost-button" type="button" onClick={() => setSelected([])}>Quitar selección</button>
        </div>
        <div className="admin-tools-list">
          {questions.map((question, index) => {
            const id = question.id;
            const prompt = displayValue(question.enunciado, question.pregunta, question.texto, question.question, question.statement);
            const topic = displayValue(question.tema?.nombre, question.tema_nombre, question.tema, question.curso?.nombre, question.curso);
            return <article className="settings-card admin-tools-card" key={id ?? index}>
              <label className="admin-tools-select">
                <input type="checkbox" checked={selected.includes(id)} disabled={id == null} onChange={() => toggle(id)} />
                <span>Pregunta {id == null ? index + 1 : `#${id}`}</span>
              </label>
              <p>{prompt || 'La API no devolvió el enunciado de esta pregunta.'}</p>
              {topic && <small>{topic}</small>}
              {question.estado && <small>Estado: {String(question.estado)}</small>}
            </article>;
          })}
        </div>
      </>}
    </main>
  );
}
