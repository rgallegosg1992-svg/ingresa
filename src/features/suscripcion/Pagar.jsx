import { useSearchParams } from 'react-router-dom';
import Confirmacion from './Confirmacion';
import PagoMensual from './PagoMensual';

export default function Pagar() {
  const [params] = useSearchParams();
  const monthly = Number(params.get('mensual'));
  return monthly ? <PagoMensual planId={monthly} /> : <Confirmacion />;
}
