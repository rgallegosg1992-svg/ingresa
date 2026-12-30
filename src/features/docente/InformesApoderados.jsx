import { useEffect, useState } from 'react';
import { api } from '../../shared/api';
import '../colegios/roles.css';

const apiBase = (import.meta.env.VITE_API_BASE_URL || '').replace(/\/$/, '');

function listFrom(result, key) {
  if (Array.isArray(result)) return result;
  if (Array.isArray(result?.data)) return result.data;
  if (Array.isArray(result?.[key])) return result[key];
  if (Array.isArray(result?.data?.[key])) return result.data[key];
  return [];
}

function reportUrl(token) {
  if (!apiBase) throw new Error('Falta configurar VITE_API_BASE_URL en el archivo .env.');
  return `${apiBase}/aula/informe-apoderado?token=${encodeURIComponent(token)}`;
}

export default function InformesApoderados() {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [reports, setReports] = useState({});
  const [loading, setLoading] = useState(true);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [busyId, setBusyId] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    let live = true;
    api.classroom.classes()
      .then((result) => { if (live) setClasses(listFrom(result, 'salones')); })
      .catch((err) => { if (live) setError(err.message || 'No se pudieron consultar las aulas.'); })
      .finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, []);

  useEffect(() => {
    if (!selectedClass) { setStudents([]); return undefined; }
    let live = true;
    setStudentsLoading(true);
    setError('');
    api.classroom.students(selectedClass)
      .then((result) => { if (live) setStudents(listFrom(result, 'alumnos')); })
      .catch((err) => { if (live) setError(err.message || 'No se pudo consultar el aula.'); })
      .finally(() => { if (live) setStudentsLoading(false); });
    return () => { live = false; };
  }, [selectedClass]);

  async function createReport(student) {
    setBusyId(String(student.id));
    setError('');
    setMessage('');
    try {
      const result = await api.classroom.createParentReport({ salon_id: Number(selectedClass), alumno_id: student.id });
      const token = result?.data?.token ?? result?.token;
      if (!token) throw new Error('El servidor no devolvió el enlace del informe.');
      const url = reportUrl(token);
      setReports((current) => ({ ...current, [student.id]: url }));
      setMessage(`Informe generado para ${student.alias || student.nombre || 'el estudiante'}.`);
    } catch (err) {
      setError(err.message || 'No se pudo generar el informe.');
    } finally {
      setBusyId('');
    }
  }

  async function copyReport(studentId) {
    try {
      await navigator.clipboard.writeText(reports[studentId]);
      setMessage('Enlace copiado. Compártelo con el apoderado.');
    } catch {
      setError('No se pudo copiar automáticamente. Abre el enlace y cópialo desde el navegador.');
    }
  }

  function whatsappReport(student) {
    const url = reports[student.id];
    let phone = String(student.telefono_apoderado || '').replace(/\D/g, '');
    if (phone.length === 9) phone = `51${phone}`;
    if (!url || phone.length < 8 || phone.length > 15) {
      setError('El teléfono del apoderado no tiene un formato válido.');
      return;
    }
    const text = encodeURIComponent(`Hola${student.nombre_apoderado ? ` ${student.nombre_apoderado}` : ''}. Compartimos el informe semanal de progreso de ${student.alias || student.nombre || 'tu estudiante'} en Ingresa.\n\nPuedes consultar o descargar el informe PDF desde este enlace:\n${url}`);
    window.open(`https://wa.me/${phone}?text=${text}`, '_blank', 'noopener,noreferrer');
  }

  function emailDraft(student) {
    const url = reports[student.id];
    if (!url || !student.email_apoderado) return;
    const subject = encodeURIComponent('Informe semanal de progreso - Ingresa');
    const body = encodeURIComponent(`Hola${student.nombre_apoderado ? ` ${student.nombre_apoderado}` : ''},\n\nCompartimos el informe semanal de progreso de ${student.alias || student.nombre || 'tu estudiante'} en Ingresa.\n\n${url}\n\nEquipo Ingresa`);
    window.location.href = `mailto:${encodeURIComponent(student.email_apoderado)}?subject=${subject}&body=${body}`;
  }

  return (
    <main className="page teacher-reports">
      <header className="page-head"><div><span className="eyebrow">GESTIÓN DEL AULA</span><h1>Seguimiento de estudiantes</h1></div></header>
      <p>Consulta los alumnos de tus aulas y genera informes de progreso para compartir con sus apoderados.</p>
      {error && <p className="acceso-error" role="alert">{error}</p>}
      {message && <p className="acceso-aviso" role="status">{message}</p>}
      <label className="teacher-class-select">Aula
        <select value={selectedClass} onChange={(event) => { setSelectedClass(event.target.value); setReports({}); setMessage(''); }}>
          <option value="">Selecciona un aula</option>
          {classes.map((classroom) => <option key={classroom.id} value={classroom.id}>{classroom.nombre}</option>)}
        </select>
      </label>
      {loading && <p role="status">Cargando aulas.</p>}
      {selectedClass && studentsLoading && <p role="status">Cargando estudiantes.</p>}
      {selectedClass && !studentsLoading && students.length === 0 && !error && <p className="settings-card">Este aula todavía no tiene estudiantes vinculados.</p>}
      {students.length > 0 && (
        <div className="teacher-student-grid">
          {students.map((student) => {
            const url = reports[student.id];
            return (
              <article className="settings-card teacher-student-card" key={student.id}>
                <span className="eyebrow">ALUMNO · {Number(student.xp ?? 0)} XP</span>
                <h2>{student.alias || student.nombre || 'Estudiante'}</h2>
                <p>Apoderado: {student.nombre_apoderado || 'No registrado'}</p>
                {url ? (
                  <div className="teacher-report-actions">
                    <button className="ghost-button" type="button" onClick={() => copyReport(student.id)}>Copiar enlace</button>
                    <button className="ghost-button" type="button" onClick={() => window.open(url, '_blank', 'noopener,noreferrer')}>Abrir PDF</button>
                    {student.telefono_apoderado && <button className="primary-button" type="button" onClick={() => whatsappReport(student)}>Compartir por WhatsApp</button>}
                    {student.email_apoderado && <button className="ghost-button" type="button" onClick={() => emailDraft(student)}>Preparar correo</button>}
                  </div>
                ) : (
                  <button className="primary-button" type="button" disabled={busyId === String(student.id)} onClick={() => createReport(student)}>
                    {busyId === String(student.id) ? 'Generando…' : 'Generar informe PDF'}
                  </button>
                )}
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
