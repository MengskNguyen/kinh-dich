import type { Ref } from 'react'
import { branchElements, type Branch } from '../data/hexagrams'
import type { Reading } from '../lib/hexagram'
import { getRelation, lineLabels } from '../lib/relations'

type LineRelationsProps = {
  ref: Ref<HTMLElement>
  reading: Reading
  /** Index of the line in the primary hexagram. */
  index: number
  dayBranch: Branch
  monthBranch: Branch
}

type Row = { label: string; branch: Branch; isMoving?: boolean }

function LineRelations({
  ref,
  reading: { primary, changed },
  index,
  dayBranch,
  monthBranch,
}: LineRelationsProps) {
  const { branch, element } = primary.notes[index]
  const others = primary.notes
    .map((note, i) => ({
      label: lineLabels[i],
      branch: note.branch,
      isMoving: primary.lines[i].moving,
    }))
    .filter((_, i) => i !== index)
    .reverse()
  const rows: Row[] = [
    { label: 'Nguyệt', branch: monthBranch },
    { label: 'Nhật', branch: dayBranch },
    // A changed line only acts on the moving line it comes from.
    ...(changed && primary.lines[index].moving
      ? [{ label: 'Hào biến', branch: changed.notes[index].branch }]
      : []),
    ...others,
  ]

  return (
    <section
      ref={ref}
      className="line-relations"
      aria-labelledby="line-relations-title"
    >
      <h3 id="line-relations-title">
        Hào {lineLabels[index]}:{' '}
        <span data-element={element}>
          {branch}-{element}
        </span>
      </h3>
      <div className="life-table-frame">
        <table className="life-table" aria-labelledby="line-relations-title">
          <thead>
            <tr>
              <th scope="col">So với</th>
              <th scope="col">Chi – Hành</th>
              <th scope="col">Sinh khắc</th>
              <th scope="col">Hợp, xung, hình</th>
              <th scope="col">Giai đoạn</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, branch: other, isMoving }) => {
              const relation = getRelation(branch, other)
              return (
                <tr key={label} className={isMoving ? 'is-moving' : undefined}>
                  <th scope="row">
                    {label}
                    {isMoving && ' (động)'}
                  </th>
                  <td data-element={branchElements[other]}>
                    {other}-{branchElements[other]}
                  </td>
                  <td>{relation.element}</td>
                  <td>{relation.branch.join(', ') || '-'}</td>
                  <td data-stage={relation.stage ?? undefined}>
                    {relation.stage ?? '-'}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default LineRelations
