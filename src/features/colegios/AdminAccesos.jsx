import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../../shared/api';
import { adminRecords, displayValue } from './adminRecords';
import './admin-tools.css';

export default function AdminAccesos() {
  const [users, setUsers] = useState([]);
  const [accesses, setAccesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState([]);

  useEffect(() => {
    let live = true;
    Promise.allSettled([api.institutions.adminUsers(), api.institutions.accesses()]).then((results) => {
      if (!live) return;
      setUsers(results[0].status === 'fulfilled'
        ? adminRecords(results[0].value, ['usuarios', 'users', 'items'])
        : []);
      setAccesses(results[1].status === 'fulfilled'
        ? adminRecords(results[1].value, ['accesos', 'items', 'accesses'])
        : []);
      setErrors(results.filter((result) => result.status === 'rejected').map((result) => result.reason?.message || 'No se pudo consultar este recurso.'));
      setLoading(false);
    });
    return () => { live = false; };
  }, []);

  return (
    <main className="page admin-tools">
      <header className="page-head">
        <div><span className="eyebrow">ADMINISTRACIÓN</span><h1>Usuarios y accesos</h1></div>
        <Link className="ghost-button" to="/app/admin">Volver a Administración</Link>
      </header>
      {loading && <p role="status">Cargando usuarios y accesos.</p>}
      {errors.map((message, index) => <p className="acceso-error" role="alert" key={index}>{message}</p>)}
      {!loading && <>
        <section className="settings-card admin-tools-section">
          <h2>Usuarios</h2>
          {users.length === 0 ? <p>No hay usuarios para mostrar.</p> : <div className="admin-tools-table-wrap"><table className="admin-tools-table">
            <thead><tr><th>Cuenta</th><th>Correo</th><th>Rol</th></tr></thead>
            <tbody>{users.map((user, index) => <tr key={user.id ?? index}>
              <td>{displayValue(user.nombre, user.name, user.alias, user.id)}</td>
              <td>{displayValue(user.email, user.correo)}</td>
              <td>{displayValue(user.rol, user.role)}</td>
            </tr>)}</tbody>
          </table></div>}
        </section>
        <section className="settings-card admin-tools-section">
          <h2>Accesos de colegio</h2>
          {accesses.length === 0 ? <p>No hay accesos de colegio para mostrar.</p> : <div className="admin-tools-table-wrap"><table className="admin-tools-table">
            <thead><tr><th>Cuenta</th><th>Colegio</th><th>Rol</th><th>Estado</th></tr></thead>
            <tbody>{accesses.map((access, index) => <tr key={access.id ?? index}>
              <td>{displayValue(access.email, access.usuario?.email, access.usuario?.alias, access.usuario_id)}</td>
              <td>{displayValue(access.colegio?.nombre, access.institucion?.nombre, access.colegio_nombre, access.colegio_id)}</td>
              <td>{displayValue(access.rol)}</td>
              <td>{displayValue(access.estado, access.activo == null ? '' : (access.activo ? 'Activo' : 'Inactivo'))}</td>
            </tr>)}</tbody>
          </table></div>}
        </section>
        <p className="admin-tools-note">El API disponible permite consultar usuarios y accesos de colegio. No incluye una operación para conceder Pro ni registrar pagos manuales.</p>
      </>}
    </main>
  );
}
