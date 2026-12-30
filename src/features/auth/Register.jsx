import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authClient, authErrorMessage } from '../../shared/authClient';
import AuthLayout from './AuthLayout';
import GoogleIcon from './GoogleIcon';
import { flushPending, rememberProfile } from './saveProfile';

const PHONE = /^(\+?51)?9[0-9]{8}$/;
const FIELDS = [
  ['name', 'Tu nombre', 'text', 'given-name', '¿Cómo te llamas?'],
  ['email', 'Correo', 'email', 'email', 'tucorreo@ejemplo.com'],
  ['password', 'Contraseña', 'password', 'new-password', 'Mínimo 8 caracteres'],
  ['phone', 'Número de teléfono', 'tel', 'tel', '9XX XXX XXX'],
];

export default function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '' });
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [otp, setOtp] = useState('');
  const [resent, setResent] = useState(false);
  const phone = form.phone.replace(/[^0-9+]/g, '');
  const email = form.email.trim().toLowerCase();
  const valid = form.name.trim().length >= 2 && form.email.includes('@')
    && form.password.length >= 8 && PHONE.test(phone) && accepted;
  const otpValid = otp.length >= 6;

  async function run(action) {
    setError('');
    setBusy(true);
    try {
      if (!authClient) throw new Error('Falta configurar VITE_NEON_AUTH_URL.');
      await action();
    } catch (err) {
      setError(authErrorMessage(err));
    } finally {
      setBusy(false);
    }
  }
  const withEmail = () => valid && run(async () => {
    const name = form.name.trim();
    const result = await authClient.signUp.email({ email, password: form.password, name });
    if (result.error) throw result.error;
    rememberProfile({ email, alias: name, phone });
    const session = await authClient.getSession();
    if (!session.data?.session) {
      setResent(false);
      return setConfirm(true);
    }
    await flushPending();
    navigate('/app/camino', { replace: true });
  });
  const verifyOtp = () => otpValid && run(async () => {
    const result = await authClient.emailOtp.verifyEmail({ email, otp });
    if (result.error) throw result.error;
    let session = await authClient.getSession();
    if (!session.data?.session) {
      const signedIn = await authClient.signIn.email({ email, password: form.password });
      if (signedIn.error) throw signedIn.error;
      session = await authClient.getSession();
    }
    if (!session.data?.session) {
      navigate('/app/entrar', { replace: true });
      return;
    }
    await flushPending();
    navigate('/app/camino', { replace: true });
  });
  const resendOtp = () => run(async () => {
    setResent(false);
    const result = await authClient.emailOtp.sendVerificationOtp({ email, type: 'email-verification' });
    if (result.error) throw result.error;
    setResent(true);
  });
  const withGoogle = () => run(async () => {
    const result = await authClient.signIn.social({
      provider: 'google',
      callbackURL: `${location.origin}/app/camino`,
      errorCallbackURL: `${location.origin}/app/entrar`,
    });
    if (result.error) throw result.error;
  });

  if (confirm) {
    return (
      <AuthLayout title="Revisa tu correo" lead={<>Te enviamos un código de verificación a <b>{email}</b>. Escríbelo aquí para confirmar tu cuenta.</>}>
        <label className="field-label" htmlFor="otp">Código de verificación</label>
        <input id="otp" className="field" type="text" inputMode="numeric" autoComplete="one-time-code"
          placeholder="000000" maxLength={8} value={otp} autoFocus
          onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
          onKeyDown={(e) => e.key === 'Enter' && verifyOtp()} />
        <div className="acceso-aviso">Si no lo ves en unos minutos, mira la carpeta de correo no deseado.</div>
        {resent && <div className="acceso-aviso">Te enviamos un código nuevo.</div>}
        {error && <div className="acceso-error">{error}</div>}
        <button className="primary-button" disabled={!otpValid || busy} onClick={verifyOtp}>
          {busy ? 'Verificando…' : 'Verificar correo'}
        </button>
        <button className="ghost-button" type="button" disabled={busy} onClick={resendOtp}>
          Reenviar código
        </button>
        <div className="acceso-links"><Link to="/app/entrar">Ya tengo cuenta</Link></div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title="Crea tu cuenta" lead="Guarda tu plan y tu avance para retomarlos desde cualquier dispositivo.">
      <button className="google-button" disabled={busy} onClick={withGoogle}><GoogleIcon />Continuar con Google</button>
      <div className="acceso-separador"><span>o con tu correo</span></div>
      {FIELDS.map(([id, label, type, autoComplete, placeholder]) => (
        <div key={id}>
          <label className="field-label" htmlFor={id}>{label}</label>
          <input id={id} className="field" type={type} autoComplete={autoComplete} placeholder={placeholder}
            value={form[id]} onChange={(e) => setForm({ ...form, [id]: e.target.value })}
            onKeyDown={(e) => e.key === 'Enter' && withEmail()} />
        </div>
      ))}
      {form.phone && !PHONE.test(phone) && <p className="field-hint error">Escribe un celular peruano de 9 dígitos que empiece con 9.</p>}
      <div className="acceso-aviso"><b>Usaremos este número solo para tus avisos de estudio.</b> Nada de publicidad de terceros, y puedes desactivar los avisos desde tu perfil.</div>
      <label className="registro-consentimiento">
        <input type="checkbox" checked={accepted} onChange={(e) => setAccepted(e.target.checked)} />
        <span>Acepto recibir avisos de estudio en este número.</span>
      </label>
      {error && <div className="acceso-error">{error}</div>}
      <button className="primary-button" disabled={!valid || busy} onClick={withEmail}>{busy ? 'Un momento…' : 'Crear cuenta'}</button>
      <div className="acceso-links"><Link to="/app/entrar">Ya tengo cuenta</Link></div>
    </AuthLayout>
  );
}
