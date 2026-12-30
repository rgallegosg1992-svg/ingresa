import Premium from './Premium';
import Pagar from './Pagar';
import Confirmacion from './Confirmacion';
import MiSuscripcion from './MiSuscripcion';
import Prueba from './Prueba';
import Regalo from './Regalo';
import './suscripcion.css';

export const subscriptionRoutes = [
  { path: '/app/precios', Component: Premium },
  { path: '/app/pro', Component: Premium },
  { path: '/app/pagar', Component: Pagar },
  { path: '/app/bienvenida', Component: Confirmacion },
  { path: '/app/suscripcion', Component: MiSuscripcion },
  { path: '/app/prueba', Component: Prueba },
  { path: '/app/regalo', Component: Regalo },
];
