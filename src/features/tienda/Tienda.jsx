import { useState } from 'react';
import { apiCompat as api } from '../../shared/apiCompat';
import { useAsync } from '../../shared/useAsync';

const loadShop = async () => {
  const [store, inventory, profile] = await Promise.all([api.pets.store(), api.pets.inventory(), api.academico.profile()]);
  return { data: { items: store.data, owned: inventory.data, coins: profile.data?.monedas ?? 0 } };
};

export default function Tienda() {
  const { data, loading, error, reload } = useAsync(loadShop);
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setBusy(true);
    setMessage('');
    try { await action(); reload(); }
    catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return (
    <main className="page">
      <header className="page-head"><h1>Tienda</h1>{data && <p>🪙 {data.coins} monedas</p>}</header>
      {loading && !data && <p>Cargando…</p>}
      {(error || message) && <div className="acceso-error">{error || message}</div>}
      {data && !data.items.length && <p>Todavía no hay artículos.</p>}
      {data?.items.map((item) => {
        const owned = data.owned.find((o) => Number(o.item_id) === Number(item.id));
        const key = item.sku ?? item.id;
        return (
          <section className="settings-card" key={item.id}>
            {item.imagen_url && <img src={item.imagen_url} alt="" width="72" />}
            <p><b>{item.nombre}</b>{item.requiere_pro && ' · Premium'}<br />🪙 {item.precio_monedas}</p>
            <button className="primary-button" disabled={busy || owned?.equipado}
              onClick={() => run(() => (owned ? api.pets.equip(key) : api.pets.buy(key)))}>
              {owned ? (owned.equipado ? 'En uso' : 'Usar') : 'Comprar'}
            </button>
          </section>
        );
      })}
    </main>
  );
}
