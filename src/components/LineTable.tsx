import type { Hexagram, LineNote } from '../lib/hexagram'
import LineGlyph from './LineGlyph'

type LineTableProps = {
  label: string
  hexagram: Hexagram
  /** Branches left empty by the day (tuần không). */
  emptyBranches: string[]
  /** Spirits (lục thú), bottom to top. The column is left out without them. */
  spirits?: string[]
  /** The changed table mirrors the primary one and leaves out its columns. */
  isChanged?: boolean
}

const shortRelatives: Record<LineNote['relative'], string> = {
  'Huynh Đệ': 'Huynh',
  'Tử Tôn': 'Tử',
  'Thê Tài': 'Tài',
  'Quan Quỷ': 'Quan',
  'Phụ Mẫu': 'Phụ',
}

function LineTable({
  label,
  hexagram,
  emptyBranches,
  spirits,
  isChanged = false,
}: LineTableProps) {
  const { lines, notes, hidden, self, response } = hexagram

  function renderRow(index: number) {
    const line = lines[index]
    const { branch, element, relative } = notes[index]
    const hiddenNote = hidden[index]
    const glyph = (
      <td className="line-cell">
        <LineGlyph line={line} />
      </td>
    )

    return (
      <tr key={index} className={line.moving ? 'is-moving' : undefined}>
        {!isChanged && (
          <>
            {glyph}
            <td>
              {index === self && 'Thế'}
              {index === response && 'Ứng'}
            </td>
          </>
        )}
        <td>{relative}</td>
        <td className="line-element" data-element={element}>
          {branch}-{element}
        </td>
        {!isChanged && (
          <td title={hiddenNote ? hiddenNote.relative : undefined}>
            {hiddenNote
              ? `${shortRelatives[hiddenNote.relative]}-${hiddenNote.branch}`
              : '-'}
          </td>
        )}
        {spirits && <td>{spirits[index]}</td>}
        <td>{emptyBranches.includes(branch) ? 'K' : '-'}</td>
        {isChanged && glyph}
      </tr>
    )
  }

  return (
    <div className="line-table-scroll">
      <table className="line-table" aria-label={label}>
        <thead>
          <tr>
            {!isChanged && (
              <>
                <th scope="col">Hào</th>
                <th scope="col" title="Thế / Ứng">
                  T/Ư
                </th>
              </>
            )}
            <th scope="col">Lục Thân</th>
            <th scope="col">Chi – Hành</th>
            {!isChanged && (
              <th scope="col" title="Phục thần">
                P.Thần
              </th>
            )}
            {spirits && <th scope="col">Lục Thú</th>}
            <th scope="col" title="Tuần không">
              T.K
            </th>
            {isChanged && <th scope="col">Hào</th>}
          </tr>
        </thead>
        <tbody>{lines.map((_, index) => renderRow(index)).reverse()}</tbody>
      </table>
    </div>
  )
}

export default LineTable
