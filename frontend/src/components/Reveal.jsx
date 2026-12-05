// Sections now simply render in place. The old fade-and-slide on every block is gone.
export default function Reveal({ children, className = '' }) {
  return <div className={className}>{children}</div>
}
