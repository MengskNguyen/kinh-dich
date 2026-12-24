import type { Hexagram } from '../lib/hexagram'
import LineGlyph from './LineGlyph'
import { Cloud } from './Scenery'

type HexagramCardProps = {
  /** Shown in place of the name while the figure is blank. */
  title: string
  hexagram: Hexagram | null
}

const blankLines = Array.from({ length: 6 }, () => null)

function HexagramCard({ title, hexagram }: HexagramCardProps) {
  return (
    <div className="hexagram-card">
      <Cloud />
      <h2 className={hexagram ? 'hexagram-name' : undefined}>
        {hexagram?.name ?? title}
      </h2>
      <div className="hexagram-figure">
        {(hexagram?.lines ?? blankLines)
          .map((line, index) => <LineGlyph key={index} line={line} />)
          .reverse()}
      </div>
      {hexagram && (
        <p className="hexagram-palace">
          Họ {hexagram.palace.name}
          {hexagram.pattern && ` (${hexagram.pattern})`}
        </p>
      )}
    </div>
  )
}

export default HexagramCard
