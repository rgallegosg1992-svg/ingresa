import { useState } from 'react';
import { Link } from 'react-router-dom';
import { apiCompat as api } from '../../shared/apiCompat';
import { useAsync } from '../../shared/useAsync';

const loadPet = async () => ({ data: await api.pets.snapshot() });

export default function Mascota() {
  const { data, loading, error, reload } = useAsync(loadPet);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true);
    setMessage('');
    try { await action(); reload(); } catch (err) { setMessage(err.message); } finally { setBusy(false); }
  }

  return (
    <main className="page">
      <header className="page-head"><h1>Tu mascota</h1></header>
      {loading && !data && <p>Cargando…</p>}
      {(error || message) && <div className="acceso-error">{error || message}</div>}
      {data && !data.pet && (
        <section className="settings-card">
          <label className="field-label" htmlFor="pet">Ponle nombre</label>
          <input id="pet" className="field" maxLength={30} value={name} onChange={(e) => setName(e.target.value)} />
          <button className="primary-button" disabled={busy || name.trim().length < 2} onClick={() => run(() => api.pets.create(name.trim()))}>Crear</button>
        </section>
      )}
      {data?.pet && (
        <section className="settings-card">
          <h2>{data.pet.name}</h2>
          <p>Nivel {data.pet.current_stage} · {data.pet.total_xp} XP · 🪙 {data.pet.coin_balance}</p>
        </section>
      )}
      {data?.inventory?.map((item) => (
        <section className="settings-card" key={item.item_id}>
          <b>{item.name}</b>
          <button className="ghost-button" disabled={busy || item.equipped} onClick={() => run(() => api.pets.equip(item.item_id))}>
            {item.equipped ? 'En uso' : 'Usar'}
          </button>
        </section>
      ))}
      <Link to="/app/tienda">Ir a la tienda</Link>
    </main>
  );
}
