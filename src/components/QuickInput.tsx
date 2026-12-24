import { trigrams } from '../data/hexagrams'
import type { Line } from '../lib/hexagram'

type QuickInputProps = {
  /** Bottom to top. */
  lines: (Line | null)[]
  onChange: (lines: (Line | null)[]) => void
}

const halves = [
  { name: 'Thượng quái', start: 3 },
  { name: 'Hạ quái', start: 0 },
]

/** Unicode lists the trigrams from ☰ (111) down to ☷ (000). */
function getSymbol(key: string) {
  return String.fromCodePoint(0x2630 + 7 - parseInt(key, 2))
}

/** Fills the lines by trigram; it has no state besides the lines themselves. */
function QuickInput({ lines, onChange }: QuickInputProps) {
  // Matches no trigram while any of the three lines is blank.
  const getKey = (start: number) =>
    lines
      .slice(start, start + 3)
      .map((line) => (line ? (line.yang ? '1' : '0') : ''))
      .join('')

  function setTrigram(start: number, key: string) {
    onChange(
      lines.map((line, i) =>
        i >= start && i < start + 3
          ? { yang: key[i - start] === '1', moving: line?.moving ?? false }
          : line,
      ),
    )
  }

  return (
    <div className="quick-input" role="group" aria-label="Chọn nhanh">
      <p className="field-heading">Chọn nhanh</p>
      <div className="quick-trigrams">
        {halves.map(({ name, start }) => {
          const key = getKey(start)
          return (
            <label key={name}>
              {name}
              <select
                className="text-field"
                value={key.length === 3 ? key : ''}
                onChange={(event) => setTrigram(start, event.target.value)}
              >
                <option value="" disabled>
                  Chọn quái
                </option>
                {trigrams.map((trigram) => (
                  <option key={trigram.lines} value={trigram.lines}>
                    {getSymbol(trigram.lines)} {trigram.name} ({trigram.image})
                  </option>
                ))}
              </select>
            </label>
          )
        })}
      </div>
    </div>
  )
}

export default QuickInput
