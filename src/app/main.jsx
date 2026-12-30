import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { routes } from './routes';
import AppShell from '../features/navigation/AppShell';
import '../styles/base.css';
import '../styles/state.css';

const withoutShell = new Set(['/app/entrar', '/app/registro', '/app/recuperar', '/app/onboarding']);

createRoot(document.getElementById('root')).render(
  <BrowserRouter basename={import.meta.env.BASE_URL}>
    <Routes>
      {routes.map(({ path, Component }) => {
        const page = <Component />;
        return <Route key={path} path={path} element={withoutShell.has(path) ? page : <AppShell>{page}</AppShell>} />;
      })}
      <Route path="*" element={<Navigate to="/app/entrar" replace />} />
    </Routes>
  </BrowserRouter>,
);
