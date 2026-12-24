import type { Hexagram, LineNote } from '../lib/hexagram'
import type { DayStars } from '../lib/time'
import LineGlyph from './LineGlyph'

type LineTableProps = {
  label: string
  hexagram: Hexagram
  /** Branches left empty by the day (tuần không). */
  emptyBranches: string[]
  dayStars: DayStars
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

/** Shows the short form where the table is too narrow for the full one. */
function Shortened({ full, short }: { full: string; short: string }) {
  return (
    <>
      <span className="full-text">{full}</span>
      <span className="short-text">{short}</span>
    </>
  )
}

/** The last word tells the spirits apart: Thanh Long is Long. */
const shortenSpirit = (spirit: string) => spirit.split(' ').at(-1) ?? spirit

function LineTable({
  label,
  hexagram,
  emptyBranches,
  dayStars,
  spirits,
  isChanged = false,
}: LineTableProps) {
  const { lines, notes, hidden, self, response } = hexagram

  function getStar(branch: string) {
    if (branch === dayStars.peach) return 'Đào'
    if (branch === dayStars.horse) return 'Mã'
    return '-'
  }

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
        <td>
          <Shortened full={relative} short={shortRelatives[relative]} />
        </td>
        <td className="line-element" data-element={element}>
          {branch}-{element}
        </td>
        {!isChanged && (
          <td
            className="hidden-note"
            title={hiddenNote ? hiddenNote.relative : undefined}
          >
            {hiddenNote
              ? `${shortRelatives[hiddenNote.relative]}-${hiddenNote.branch}`
              : '-'}
          </td>
        )}
        {spirits && (
          <td>
            <Shortened
              full={spirits[index]}
              short={shortenSpirit(spirits[index])}
            />
          </td>
        )}
        <td>{emptyBranches.includes(branch) ? 'K' : '-'}</td>
        <td>{getStar(branch)}</td>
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
            <th scope="col">
              <Shortened full="Lục Thân" short="L.Thân" />
            </th>
            <th scope="col">
              <Shortened full="Chi – Hành" short="Chi-Hành" />
            </th>
            {!isChanged && (
              <th scope="col" title="Phục thần">
                P.Thần
              </th>
            )}
            {spirits && (
              <th scope="col">
                <Shortened full="Lục Thú" short="L.Thú" />
              </th>
            )}
            <th scope="col" title="Tuần không">
              T.K
            </th>
            <th scope="col" title="Đào hoa / Dịch mã (theo chi ngày)">
              Sao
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
