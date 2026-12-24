import Taiji from './Taiji'

// Tiên Thiên (Fu Xi) arrangement, clockwise from the top (south).
// Lines run from the innermost (bottom) to the outermost (top); 1 is yang.
const trigrams = [
  { name: 'Càn', lines: [1, 1, 1] },
  { name: 'Tốn', lines: [0, 1, 1] },
  { name: 'Khảm', lines: [0, 1, 0] },
  { name: 'Cấn', lines: [0, 0, 1] },
  { name: 'Khôn', lines: [0, 0, 0] },
  { name: 'Chấn', lines: [1, 0, 0] },
  { name: 'Ly', lines: [1, 0, 1] },
  { name: 'Đoài', lines: [1, 1, 0] },
]

function Bagua() {
  return (
    <svg className="bagua" viewBox="-200 -200 400 400" aria-hidden="true">
      <svg x="-60" y="-60" width="120" height="120">
        <Taiji />
      </svg>
      {trigrams.map(({ name, lines }, index) => (
        <g key={name} transform={`rotate(${index * 45})`} fill="currentColor">
          {lines.map((yang, line) => {
            const y = -128 - line * 22
            return yang ? (
              <rect key={line} x="-44" y={y} width="88" height="13" />
            ) : (
              <g key={line}>
                <rect x="-44" y={y} width="37" height="13" />
                <rect x="7" y={y} width="37" height="13" />
              </g>
            )
          })}
        </g>
      ))}
    </svg>
  )
}

export default Bagua
