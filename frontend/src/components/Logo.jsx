// Always use the supplied Rekdot brand mark. A saved legacy logo must not override it.
export default function Logo({ size = 32 }) {
  return <img src="/rekdot-mark.png" alt="Rekdot" height={size} style={{ height: size, width: 'auto' }} className="object-contain" />
}
