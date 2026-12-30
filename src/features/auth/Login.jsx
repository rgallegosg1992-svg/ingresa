import { useEffect, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { authClient, authErrorMessage } from '../../shared/authClient';
import AuthLayout from './AuthLayout';
import GoogleIcon from './GoogleIcon';
import { flushPending } from './saveProfile';

const HOME = '/app/camino';

export default function Login() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const oauthError = params.get('error');
  const oauthDescription = params.get('error_description');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(() => (
    oauthError ? authErrorMessage({ code: oauthError, message: oauthDescription || oauthError }) : ''
  ));
  const [busy, setBusy] = useState(null);
  const valid = email.includes('@') && password.length >= 6;

  useEffect(() => {
    if (!oauthError) return;
    setError(authErrorMessage({ code: oauthError, message: oauthDescription || oauthError }));
    const next = new URLSearchParams(params);
    next.delete('error');
    next.delete('error_description');
    setParams(next, { replace: true });
  }, [oauthError, oauthDescription, params, setParams]);

  async function run(kind, action) {
    setError('');
    setBusy(kind);
    try {
      if (!authClient) throw new Error('Falta configurar VITE_NEON_AUTH_URL.');
      const result = await action();
      if (result.error) throw result.error;
      if (kind === 'email') await flushPending();
      if (kind === 'email') navigate(HOME, { replace: true });
    } catch (err) {
      setError(authErrorMessage(err));
      setBusy(null);
    }
  }
  const withEmail = () => valid && run('email', () => authClient.signIn.email({ email, password }));
  const withGoogle = () => run('google', () => authClient.signIn.social({
    provider: 'google',
    callbackURL: `${location.origin}${HOME}`,
    errorCallbackURL: `${location.origin}/app/entrar`,
  }));

  return (
    <AuthLayout title="Bienvenido de vuelta" lead="Entra con el correo con el que creaste tu cuenta.">
      <button className="google-button" disabled={Boolean(busy)} onClick={withGoogle}>
        <GoogleIcon />{busy === 'google' ? 'Abriendo Google…' : 'Entrar con Google'}
      </button>
      <div className="acceso-separador"><span>o con tu correo</span></div>
      <label className="field-label" htmlFor="email">Correo</label>
      <input id="email" className="field" type="email" inputMode="email" autoComplete="email"
        value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tucorreo@ejemplo.com" />
      <label className="field-label" htmlFor="clave">Contraseña</label>
      <input id="clave" className="field" type="password" autoComplete="current-password"
        value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Mínimo 6 caracteres"
        onKeyDown={(e) => e.key === 'Enter' && withEmail()} />
      {error && <div className="acceso-error">{error}</div>}
      <button className="primary-button" disabled={!valid || Boolean(busy)} onClick={withEmail}>
        {busy === 'email' ? 'Un momento…' : 'Entrar'}
      </button>
      <div className="acceso-links">
        <Link to="/app/registro">Crear una cuenta</Link>
        <Link to="/app/recuperar">Olvidé mi contraseña</Link>
      </div>
    </AuthLayout>
  );
}
