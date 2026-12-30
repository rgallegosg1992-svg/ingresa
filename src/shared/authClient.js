import { createAuthClient } from '@neon/auth';
import { BetterAuthReactAdapter } from '@neon/auth/react/adapters';

const configuredAuthUrl = import.meta.env.VITE_NEON_AUTH_URL;
const useAuthProxy = import.meta.env.DEV || import.meta.env.VITE_USE_AUTH_PROXY === 'true';
const authUrl = configuredAuthUrl
  ? (useAuthProxy && typeof window !== 'undefined' ? `${window.location.origin}/api/auth` : configuredAuthUrl)
  : '';

if (!configuredAuthUrl) {
  console.warn('Ingresa: configura VITE_NEON_AUTH_URL para habilitar el inicio de sesión.');
}

export const authClient = authUrl
  ? createAuthClient(authUrl, { adapter: BetterAuthReactAdapter() })
  : null;

export function authErrorMessage(error) {
  if (!error) return 'No se pudo completar la operación.';
  const code = error.code || error.statusText || '';
  const message = error.message || '';
  const raw = `${code} ${message}`;
  if (/state_mismatch/i.test(raw)) {
    return 'No se pudo completar el inicio con Google (state_mismatch). El navegador bloqueó o perdió la cookie de verificación entre localhost y Neon Auth.';
  }
  if (/access_denied/i.test(raw)) {
    return 'Cancelaste el inicio de sesión con Google.';
  }
  if (/invalid.*otp|wrong.*otp|invalid.*code/i.test(raw)) {
    return 'El código no es correcto. Revisa tu correo e inténtalo de nuevo.';
  }
  if (/otp.*expired|code.*expired/i.test(raw)) {
    return 'El código venció. Pide uno nuevo e inténtalo otra vez.';
  }
  if (/too.*many.*attempts/i.test(raw)) {
    return 'Demasiados intentos. Espera un momento o pide un código nuevo.';
  }
  if (/invalid.*credential|incorrect.*password|unauthorized/i.test(raw)) {
    return 'El correo o la contraseña no son correctos.';
  }
  if (/email.*not.*verified|verify.*email/i.test(raw)) {
    return 'Debes verificar tu correo antes de ingresar. Revisa tu bandeja de entrada.';
  }
  if (/already.*exists|user.*exists/i.test(raw)) {
    return 'Ya existe una cuenta con ese correo. Intenta iniciar sesión.';
  }
  return message || 'No se pudo completar la operación. Inténtalo nuevamente.';
}
