import type { Line } from '../lib/hexagram'

function LineGlyph({ line }: { line: Line | null }) {
  const kind = !line ? 'is-blank' : line.yang ? 'is-yang' : 'is-yin'

  return (
    <span
      className={`line-bar ${kind}${line?.moving ? ' is-moving' : ''}`}
      aria-hidden="true"
    />
  )
}

export default LineGlyph
