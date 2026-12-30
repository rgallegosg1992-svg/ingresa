import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { payments } from './api';

const RESULTS = {
  activado: 'Tu regalo está activo.',
  'falta-telefono': 'Primero registra tu teléfono.',
  'ya-tienes-plan': 'Ya tienes un plan activo.',
  'ya-usaste-prueba': 'Ya usaste tu prueba o regalo.',
  'campania-invalida': 'Ese código no es válido.',
  'campania-caducada': 'La campaña ya terminó.',
  'campania-agotada': 'La campaña se agotó.',
};

export default function Regalo() {
  const [params] = useSearchParams();
  const [code, setCode] = useState(params.get('campania') ?? 'semana');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);

  async function redeem() {
    setBusy(true);
    setMessage('');
    try {
      const result = await payments.redeemGift(code.trim().toLowerCase());
      setMessage(RESULTS[result.estado] ?? 'No se pudo activar. Verifica tu correo.');
    } catch (err) { setMessage(err.message); }
    finally { setBusy(false); }
  }

  return (
    <main className="page suscripcion">
      <header className="page-head"><h1>Activa tu regalo</h1></header>
      <label className="field-label" htmlFor="code">Código de campaña</label>
      <input id="code" className="field" value={code} onChange={(e) => setCode(e.target.value)} />
      <button className="primary-button" disabled={busy || code.trim().length < 2} onClick={redeem}>Activar</button>
      {message && <p role="status">{message}</p>}
      <p><Link to="/app/suscripcion">Ver mi suscripción</Link></p>
    </main>
  );
}
