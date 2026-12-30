export default function NavIcon({ name, ext = 'png', size = 28, className = '' }) {
  return <img src={`/app/art/ingresa/${name}.${ext}`} width={size} height={size} alt="" aria-hidden="true"
    decoding="async" className={`arte-ingresa ${className}`} />;
}
