import Login from '../features/auth/Login';
import Recover from '../features/auth/Recover';
import Register from '../features/auth/Register';
import Onboarding from '../features/onboarding/Onboarding';
import Camino from '../features/camino/Camino';
import Sesion from '../features/sesion/Sesion';
import RepasoErrores from '../features/repaso/RepasoErrores';
import SimulacroLibre from '../features/simulacros/SimulacroLibre';
import Perfil from '../features/perfil/Perfil';
import Progreso from '../features/progreso/Progreso';
import Configuracion from '../features/configuracion/Configuracion';
import Materias from '../features/materias/Materias';
import Misiones from '../features/misiones/Misiones';
import Tienda from '../features/tienda/Tienda';
import Amigos from '../features/social/Amigos';
import Premium from '../features/premium/Premium';
import Confirmacion from '../features/pagos/Confirmacion';
import Prueba from '../features/pagos/Prueba';
import TestNivel from '../features/test-nivel/TestNivel';
import MiniPrueba from '../features/simulacros/MiniPrueba';
import Mascota from '../features/mascota/Mascota';
import AdminPlataforma from '../features/colegios/AdminPlataforma';
import AdminPreguntas from '../features/colegios/AdminPreguntas';
import AdminSolicitudes from '../features/colegios/AdminSolicitudes';
import AdminAccesos from '../features/colegios/AdminAccesos';
import ColegiosAdmin from '../features/colegios/ColegiosAdmin';
import InformesApoderados from '../features/docente/InformesApoderados';
import InformeCompartido from '../features/apoderados/InformeCompartido';
import { subscriptionRoutes } from '../features/suscripcion/routes';
import Pending from '../shared/Pending';

const baseRoutes = [
  { path: '/app/entrar', Component: Login },
  { path: '/app/registro', Component: Register },
  { path: '/app/recuperar', Component: Recover },
  { path: '/app/precios', Component: Premium },
  { path: '/app/pagar', Component: Confirmacion },
  { path: '/app/sin-backend', Component: Pending },
  { path: '/app/onboarding', Component: Onboarding },
  { path: '/app/mi-plan', Component: Pending },
  { path: '/app/test-de-nivel', Component: TestNivel },
  { path: '/app/aliados', Component: Pending },
  { path: '/app/informe', Component: Pending },
  { path: '/app/colegio', Component: Pending },
  { path: '/app/colegio/simulacro/:id', Component: Pending },
  { path: '/app/docente', Component: InformesApoderados },
  { path: '/app/telefono', Component: Pending },
  { path: '/app/regalo', Component: Pending },
  { path: '/app/prueba', Component: Prueba },
  { path: '/app/checkout', Component: Pending },
  { path: '/app/checkout/:planId', Component: Pending },
  { path: '/app/tutor', Component: Pending },
  { path: '/app', Component: Pending },
  { path: '/app/bienvenida', Component: Confirmacion },
  { path: '/app/entrega-app', Component: Pending },
  { path: '/app/guia-inicial', Component: Pending },
  { path: '/app/camino', Component: Camino },
  { path: '/app/aventura', Component: Pending },
  { path: '/app/mi-avance', Component: Pending },
  { path: '/app/vista-pro/:funcion', Component: Pending },
  { path: '/app/mundos', Component: Materias },
  { path: '/app/mundos/:cursoId', Component: Pending },
  { path: '/app/misiones', Component: Misiones },
  { path: '/app/boss-fight', Component: Pending },
  { path: '/app/progreso', Component: Progreso },
  { path: '/app/mascota', Component: Mascota },
  { path: '/app/tienda', Component: Tienda },
  { path: '/app/social', Component: Amigos },
  { path: '/app/amigos', Component: Pending },
  { path: '/app/sala', Component: Pending },
  { path: '/app/juegos', Component: Pending },
  { path: '/app/juegos/:juegoId', Component: Pending },
  { path: '/app/huerto', Component: Pending },
  { path: '/app/pro/cultura', Component: Pending },
  { path: '/app/encesta', Component: Pending },
  { path: '/app/mi-clase', Component: Pending },
  { path: '/app/pro', Component: Premium },
  { path: '/app/opciones-pro', Component: Pending },
  { path: '/app/opciones-pro/:herramienta', Component: Pending },
  { path: '/app/pro/explicar', Component: Pending },
  { path: '/app/pro/simulacro', Component: Pending },
  { path: '/app/pro/aprende', Component: Pending },
  { path: '/app/pro/aprende/:id', Component: Pending },
  { path: '/app/pro/sabias', Component: Pending },
  { path: '/app/pro/vestidor', Component: Pending },
  { path: '/app/repaso-errores', Component: RepasoErrores },
  { path: '/app/especializacion', Component: Pending },
  { path: '/app/especializacion/:cursoId', Component: Pending },
  { path: '/app/perfil', Component: Perfil },
  { path: '/app/configuracion', Component: Configuracion },
  { path: '/app/suscripcion', Component: Pending },
  { path: '/app/mini-prueba', Component: MiniPrueba },
  { path: '/app/aventura/:curso/:nivel', Component: Pending },
  { path: '/app/sesion/:nodoId', Component: Sesion },
  { path: '/app/simulacro-libre', Component: SimulacroLibre },
  { path: '/app/duelo/:dueloId', Component: Pending },
  { path: '/app/admin', Component: AdminPlataforma },
  { path: '/app/admin/preguntas', Component: AdminPreguntas },
  { path: '/app/admin/solicitudes', Component: AdminSolicitudes },
  { path: '/app/admin/accesos', Component: AdminAccesos },
  { path: '/app/admin/colegios', Component: ColegiosAdmin },
  { path: '/app/apoderado', Component: InformeCompartido },
];

const subscriptionRoutesByPath = new Map(subscriptionRoutes.map((route) => [route.path, route]));
const existingRoutePaths = new Set(baseRoutes.map(({ path }) => path));

export const routes = [
  ...baseRoutes.map((route) => subscriptionRoutesByPath.get(route.path) ?? route),
  ...subscriptionRoutes.filter(({ path }) => !existingRoutePaths.has(path)),
];
