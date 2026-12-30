import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

function rewriteSetCookie(header) {
  const cookies = Array.isArray(header) ? header : [header];
  return cookies.map((cookie) => cookie
    .replace(/;\s*Partitioned\b/gi, '')
    .replace(/;\s*Domain=[^;]+/gi, '')
    .replace(/;\s*SameSite=None\b/gi, '; SameSite=Lax'));
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const authUrl = env.VITE_NEON_AUTH_URL ? new URL(env.VITE_NEON_AUTH_URL) : null;
  const authPath = authUrl ? authUrl.pathname.replace(/\/$/, '') : '';

  return {
    plugins: [react()],
    server: authUrl ? {
      proxy: {
        '/api/auth': {
          target: authUrl.origin,
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/auth/, authPath),
          configure(proxy) {
            proxy.on('proxyReq', (proxyReq, req) => {
              proxyReq.setHeader('x-neon-auth-middleware', 'true');
              if (!req.headers.origin && req.headers.host) {
                proxyReq.setHeader('origin', `http://${req.headers.host}`);
              }
            });
            proxy.on('proxyRes', (proxyRes) => {
              if (proxyRes.headers['set-cookie']) {
                proxyRes.headers['set-cookie'] = rewriteSetCookie(proxyRes.headers['set-cookie']);
              }
            });
          },
        },
      },
    } : undefined,
  };
});
