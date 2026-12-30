import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { authClient, authErrorMessage } from '../../shared/authClient';
import AuthLayout from './AuthLayout';

function recoveryRedirect() {
  const configuredOrigin = import.meta.env.VITE_APP_URL?.trim().replace(/\/$/, '');
  const isLocalHost = ['localhost', '127.0.0.1', '::1'].includes(window.location.hostname);
  if (!configuredOrigin && isLocalHost) {
    throw new Error('Configura VITE_APP_URL con el dominio de tu app antes de enviar el enlace.');
  }
  return `${configuredOrigin || window.location.origin}/app/recuperar`;
}

export default function Recover() {
  const [params] = useSearchParams();
  const token = params.get('token');
  const navigate = useNavigate();
  const [value, setValue] = useState('');
  const [error, setError] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const valid = token ? value.length >= 8 : value.includes('@');

  async function submit() {
    if (!valid) return;
    setError('');
    setBusy(true);
    try {
      if (!authClient) throw new Error('Falta configurar VITE_NEON_AUTH_URL.');
      const result = token
        ? await authClient.resetPassword({ newPassword: value, token })
        : await authClient.requestPasswordReset({ email: value, redirectTo: recoveryRedirect() });
      if (result.error) throw result.error;
      if (token) navigate('/app/entrar', { replace: true });
      else setSent(true);
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthLayout
      title={token ? 'Crea tu contraseña nueva' : 'Recuperar contraseña'}
      lead={token ? 'Escribe una que puedas recordar.' : 'Te enviamos un enlace para crear una contraseña nueva.'}>
      <label className="field-label" htmlFor="value">{token ? 'Contraseña nueva' : 'Correo'}</label>
      <input id="value" className="field" type={token ? 'password' : 'email'} value={value}
        placeholder={token ? 'Mínimo 8 caracteres' : 'tucorreo@ejemplo.com'}
        onChange={(e) => setValue(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} />
      {error && <div className="acceso-error">{error}</div>}
      {sent && <div className="recovery-sent"><i>✓</i><div><b>Correo enviado</b><p>Te enviamos un correo con el enlace para crear una contraseña nueva.</p></div></div>}
      <button className="primary-button" disabled={!valid || busy} onClick={submit}>
        {busy ? 'Guardando…' : token ? 'Guardar y entrar' : 'Enviar enlace'}
      </button>
    </AuthLayout>
  );
}
