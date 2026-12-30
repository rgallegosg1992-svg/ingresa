import { useState } from 'react';
import { apiCompat as api } from '../../shared/apiCompat';
import { useAsync } from '../../shared/useAsync';

const loadSocial = async () => {
  const [referral, requests, ranking] = await Promise.all([
    api.community.referral(), api.community.requests(), api.community.friendRanking(),
  ]);
  return {
    data: {
      code: referral.data?.codigo_amistad,
      pending: (requests.data ?? []).filter((r) => r.estado === 'pendiente' && r.direccion === 'recibida'),
      ranking: ranking.data ?? [],
    },
  };
};

export default function Amigos() {
  const { data, loading, error, reload } = useAsync(loadSocial);
  const [code, setCode] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action, done = '') {
    setBusy(true);
    setMessage('');
    try { await action(); setMessage(done); reload(); }
    catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return (
    <main className="page">
      <header className="page-head"><h1>Amigos</h1></header>
      {loading && !data && <p>Cargando…</p>}
      {(error || message) && <p role="status">{error || message}</p>}
      <section className="settings-card">
        <p>Tu código: <b>{data?.code ?? '—'}</b></p>
        <label className="field-label" htmlFor="friend">Código de tu amigo</label>
        <input id="friend" className="field" maxLength={8} value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} />
        <button className="primary-button" disabled={busy || code.length !== 8}
          onClick={() => run(async () => { await api.community.addFriend(code); setCode(''); }, 'Solicitud enviada.')}>Agregar</button>
      </section>
      {data?.pending.map((r) => (
        <section className="settings-card" key={r.id}>
          <p><b>{r.solicitante_alias}</b> quiere ser tu amigo</p>
          <button className="primary-button" disabled={busy} onClick={() => run(() => api.community.respond(r.id, true))}>Aceptar</button>
          <button className="ghost-button" disabled={busy} onClick={() => run(() => api.community.respond(r.id, false))}>Rechazar</button>
        </section>
      ))}
      <h2>Ranking</h2>
      {data?.ranking.map((p) => (
        <section className="settings-card" key={p.id}>
          <b>{p.posicion}. {p.alias}{p.es_usuario ? ' (tú)' : ''}</b> · {p.xp} XP · 🔥 {p.racha_actual}
        </section>
      ))}
    </main>
  );
}
