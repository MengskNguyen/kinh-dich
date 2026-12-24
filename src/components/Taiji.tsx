function Taiji({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="-52 -52 104 104" aria-hidden="true">
      <circle r="50" fill="none" stroke="currentColor" strokeWidth="2" />
      <path
        d="M0-50A50 50 0 0 1 0 50A25 25 0 0 1 0 0A25 25 0 0 0 0-50Z"
        fill="currentColor"
      />
      <circle cy="-25" r="7" fill="currentColor" />
      <circle cy="25" r="7" className="taiji-eye" />
    </svg>
  )
}

export default Taiji
