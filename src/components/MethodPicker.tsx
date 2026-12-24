const methods = [
  { id: 'manual', name: 'Thủ công', available: true },
  { id: 'coins', name: 'Tung xu', available: false },
  { id: 'plum-blossom', name: 'Mai Hoa', available: false },
]

function MethodPicker() {
  return (
    <div className="methods" role="group" aria-label="Cách lập quẻ">
      {methods.map(({ id, name, available }) =>
        available ? (
          <button key={id} type="button" className="method" aria-pressed="true">
            {name}
          </button>
        ) : (
          // aria-disabled keeps the button focusable so the tooltip stays reachable.
          <span key={id} className="tooltip-anchor">
            <button
              type="button"
              className="method"
              aria-disabled="true"
              aria-describedby={`${id}-tooltip`}
            >
              {name}
            </button>
            <span id={`${id}-tooltip`} role="tooltip" className="tooltip">
              Đang phát triển
            </span>
          </span>
        ),
      )}
    </div>
  )
}

export default MethodPicker
