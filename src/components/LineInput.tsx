import type { Line } from '../lib/hexagram'
import LineGlyph from './LineGlyph'

type LineInputProps = {
  label: string
  line: Line | null
  onChange: (line: Line) => void
}

function LineInput({ label, line, onChange }: LineInputProps) {
  const setYang = (yang: boolean) =>
    onChange({ yang, moving: line?.moving ?? false })

  return (
    <li className="line-input" role="group" aria-label={`Hào ${label}`}>
      <span className="line-label">{label}</span>
      <LineGlyph line={line} />
      <span className="line-controls">
        <button
          type="button"
          className="choice"
          aria-pressed={line?.yang === true}
          onClick={() => setYang(true)}
        >
          Dương
        </button>
        <button
          type="button"
          className="choice"
          aria-pressed={line?.yang === false}
          onClick={() => setYang(false)}
        >
          Âm
        </button>
        <button
          type="button"
          className="choice is-moving"
          aria-pressed={line?.moving === true}
          disabled={!line}
          onClick={() => line && onChange({ ...line, moving: !line.moving })}
        >
          Động
        </button>
      </span>
    </li>
  )
}

export default LineInput
