/** Painted backdrop of every page. The drawings are placed in index.css. */
function Scenery() {
  return (
    <div className="scenery" aria-hidden="true">
      <div className="scenery-top">
        <div className="scenery-hills" />
        <svg className="scenery-sun" viewBox="0 0 66 66">
          <linearGradient id="sun" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0.2" stopColor="var(--sun)" />
            <stop offset="1" stopColor="var(--sun)" stopOpacity="0" />
          </linearGradient>
          <circle cx="33" cy="33" r="32.5" fill="url(#sun)" />
        </svg>
        <div className="scenery-plum" />
      </div>
      <div className="scenery-bottom" />
    </div>
  )
}

export function SidebarScenery() {
  return <div className="sidebar-scenery" aria-hidden="true" />
}

export function Cloud() {
  return (
    <svg className="cloud" viewBox="0 0 150 60" aria-hidden="true">
      <path d="M4 50C30 54 44 50 58 46M20 42C6 40 8 24 22 26C22 10 46 8 48 24C58 14 74 22 68 34C82 30 92 42 80 48C104 54 126 46 146 50M22 26C32 26 34 36 26 36M48 24C50 34 40 38 36 32M68 34C64 42 54 40 56 34M80 48C70 50 66 44 72 42" />
    </svg>
  )
}

export default Scenery
