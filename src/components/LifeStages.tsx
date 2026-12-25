import { useState, type ReactNode, type Ref } from 'react'
import {
  branchElements,
  lifeStages,
  type Branch,
  type Element,
} from '../data/hexagrams'
import { branches } from '../lib/lunar'
import { getStageBranch, punishCircles, punishPair } from '../lib/relations'
import Icon from './Icon'

const TABLE_STORAGE_KEY = 'life-table-hidden'
const WHEEL_STORAGE_KEY = 'life-wheel-hidden'

// Grid areas (row / column) of the diagram, laid out like the branches on a
// hand: Tỵ to Thân on top, Dần to Hợi at the bottom.
const branchAreas: Record<Branch, string> = {
  Tỵ: '1 / 1',
  Ngọ: '1 / 2',
  Mùi: '1 / 3',
  Thân: '1 / 4',
  Thìn: '2 / 1',
  Dậu: '2 / 4',
  Mão: '3 / 1',
  Tuất: '3 / 4',
  Dần: '4 / 1',
  Sửu: '4 / 2',
  Tý: '4 / 3',
  Hợi: '4 / 4',
}

// The usual order for this table, not the generating cycle of `elements`.
const tableElements: Element[] = ['Kim', 'Mộc', 'Thủy', 'Hỏa', 'Thổ']

/** Which elements reach Mộ or Tuyệt at a branch, if any. */
function getMark(branch: Branch) {
  for (const stage of ['Mộ', 'Tuyệt'] as const) {
    const found = tableElements.filter(
      (element) => getStageBranch(element, stage) === branch,
    )
    // Earth always comes with water, which goes first and gives the color.
    if (found.length > 0) {
      return {
        stage,
        element: found[0],
        text: `${stage} ${found.join(', ')}`,
      }
    }
  }
  return null
}

const relations = [
  { id: 'pair', name: 'Nhị hợp' },
  { id: 'trine', name: 'Tam hợp' },
  { id: 'clash', name: 'Xung' },
  { id: 'punish', name: 'Hình' },
] as const

type RelationId = (typeof relations)[number]['id']

/** Runs from a branch to itself for the ones that punish themselves. */
type Arrow = {
  from: Branch
  to: Branch
  relation: RelationId
  isMutual?: boolean
}

const diagramBranches = Object.keys(branchAreas) as Branch[]

function getCircle(circle: Branch[], relation: RelationId): Arrow[] {
  return circle.map((from, i) => ({
    from,
    to: circle[(i + 1) % circle.length],
    relation,
  }))
}

function getPunishArrows(active: Branch): Arrow[] {
  const circle = punishCircles.find((item) => item.includes(active))
  if (circle) return getCircle(circle, 'punish')
  const other = punishPair.find((branch) => branch !== active)
  return punishPair.includes(active) && other
    ? [{ from: active, to: other, relation: 'punish', isMutual: true }]
    : [{ from: active, to: active, relation: 'punish' }]
}

function getArrows(active: Branch): Arrow[] {
  const index = branches.indexOf(active)
  const at = (position: number) => branches[position % 12] as Branch
  return [
    { from: active, to: at(13 - index), relation: 'pair' },
    // In order, such as Thân to Tý, Tý to Thìn, Thìn back to Thân.
    ...getCircle([at(index), at(index + 4), at(index + 8)], 'trine'),
    { from: active, to: at(index + 6), relation: 'clash', isMutual: true },
    ...getPunishArrows(active),
  ]
}

function describeRelations(branch: Branch) {
  const arrows = getArrows(branch)
  const parts = relations.map(({ id, name }) => {
    const related = arrows
      .filter(({ to, relation }) => relation === id && to !== branch)
      .map(({ to }) => to)
    return related.length > 0 ? `${name} ${related.join(', ')}` : `Tự ${name}`
  })
  return `${branch}: ${parts.join('; ')}`
}

// The arrows are drawn on the diagram at its full size: 92px cells, 6px gaps.
const CELL = 92
const STEP = CELL + 6
const DIAGRAM_SIZE = STEP * 3 + CELL
const MIDDLE = DIAGRAM_SIZE / 2

type Point = { x: number; y: number }

function getCenter(branch: Branch): Point {
  const [y, x] = branchAreas[branch]
    .split(' / ')
    .map((line) => (Number(line) - 1) * STEP + CELL / 2)
  return { x, y }
}

/** On the outer ring, the coordinates that sit at either end of the grid. */
const isAtEnd = (value: number) => Math.abs(value - MIDDLE) > STEP

function isCorner(branch: Branch) {
  const { x, y } = getCenter(branch)
  return isAtEnd(x) && isAtEnd(y)
}

const clamp = (value: number, edge: number) =>
  Math.min(Math.max(value, edge), DIAGRAM_SIZE - edge)

/** Where an arrow meets a branch, on the side facing the empty middle. */
function getTouch(branch: Branch, arrow: Arrow, arrows: Arrow[]): Point {
  const { x, y } = getCenter(branch)
  // Only the rounded corner of these faces the middle.
  if (isCorner(branch)) return { x: clamp(x, CELL - 2), y: clamp(y, CELL - 2) }

  // Along a side the arrows get a place each, in the order of where they lead.
  const [along, across] = isAtEnd(y)
    ? (['x', 'y'] as const)
    : (['y', 'x'] as const)
  const center = { x, y }
  const getSlant = ({ from, to }: Arrow) => {
    const other = getCenter(from === branch ? to : from)
    const depth = Math.abs(other[across] - center[across])
    return (other[along] - center[along]) / depth
  }
  const touching = arrows
    .filter(({ from, to }) => from !== to && [from, to].includes(branch))
    .sort((a, b) => (getSlant(a) < getSlant(b) ? -1 : 1))
  const place = touching.indexOf(arrow) - (touching.length - 1) / 2
  const touch = { x: clamp(x, CELL + 3), y: clamp(y, CELL + 3) }
  return { ...touch, [along]: center[along] + place * 10 }
}

/** The point an arrow bends toward, or null for a straight one. */
function getBend({ from, to, relation }: Arrow, start: Point, end: Point) {
  const a = getCenter(from)
  const b = getCenter(to)
  const isBetweenCorners = isCorner(from) && isCorner(to)
  const isAlongSide =
    (a.x === b.x && isAtEnd(a.x)) || (a.y === b.y && isAtEnd(a.y))

  if (isAlongSide) {
    // Clears the cells on that side. Tỵ and Thân have two arrows between them,
    // so these bend by different amounts.
    const amount = relation === 'punish' ? 0.67 : 0.43
    const bend = (p: number, q: number) =>
      ((p + q) / 2) * (1 - amount) + MIDDLE * amount
    return { x: bend(start.x, end.x), y: bend(start.y, end.y) }
  }
  // Keeps off the straight clash arrow between Dần and Thân.
  if (isBetweenCorners && relation === 'punish') {
    return { x: MIDDLE + 23, y: MIDDLE + 23 }
  }
  return null
}

// Arrows at a corner all aim for the same point. Stopping at different
// distances from it keeps their heads apart.
const cornerDistances: Record<RelationId, number> = {
  trine: 5,
  clash: 13,
  pair: 8,
  punish: 26,
}

function moveToward(point: Point, target: Point, distance: number): Point {
  const length = Math.hypot(target.x - point.x, target.y - point.y)
  return {
    x: point.x + ((target.x - point.x) / length) * distance,
    y: point.y + ((target.y - point.y) / length) * distance,
  }
}

function getArrowPath(arrow: Arrow, arrows: Arrow[]) {
  const { from, to, relation } = arrow
  if (from === to) {
    // A small loop inside the cell, under the name.
    const { x, y } = getCenter(from)
    return `M${x + 5.6} ${y + 25}A8 8 0 1 1 ${x - 5.6} ${y + 25}`
  }
  let start = getTouch(from, arrow, arrows)
  let end = getTouch(to, arrow, arrows)
  const bend = getBend(arrow, start, end)
  const distance = cornerDistances[relation]
  const [towardStart, towardEnd] = [bend ?? start, bend ?? end]
  if (isCorner(from)) start = moveToward(start, towardEnd, distance)
  if (isCorner(to)) end = moveToward(end, towardStart, distance)
  const curve = bend ? `Q${bend.x} ${bend.y} ` : 'L'
  return `M${start.x} ${start.y}${curve}${end.x} ${end.y}`
}

type ArrowsProps = {
  arrows: Arrow[]
  isDimmed: (branch: Branch) => boolean
}

function Arrows({ arrows, isDimmed }: ArrowsProps) {
  return (
    <svg
      className="life-arrows"
      viewBox={`0 0 ${DIAGRAM_SIZE} ${DIAGRAM_SIZE}`}
      aria-hidden="true"
    >
      {relations.map(({ id }) => (
        <marker
          key={id}
          id={`life-arrow-${id}`}
          data-relation={id}
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="10"
          markerHeight="10"
          markerUnits="userSpaceOnUse"
          orient="auto-start-reverse"
        >
          <path d="M0 1L10 5L0 9z" />
        </marker>
      ))}
      {arrows.map((arrow) => {
        const { from, to, relation, isMutual } = arrow
        const head = `url(#life-arrow-${relation})`
        const classes = [
          'life-arrow',
          from === to && 'is-loop',
          (isDimmed(from) || isDimmed(to)) && 'is-dimmed',
        ]
        return (
          <path
            key={from + to + relation}
            className={classes.filter(Boolean).join(' ')}
            data-relation={relation}
            d={getArrowPath(arrow, arrows)}
            markerStart={isMutual ? head : undefined}
            markerEnd={head}
          />
        )
      })}
    </svg>
  )
}

type LifeStagesProps = {
  ref: Ref<HTMLElement>
  formButtonRef: Ref<HTMLButtonElement>
  onShowForm: () => void
  /** Left out while there is no result to make room for. */
  onHide?: () => void
  /** The branches in the hexagram; the others are dimmed. */
  present?: Branch[]
  /** The branch of the selected line. */
  pinned?: Branch | null
  /** Shown beside the diagram, or above it when there is no room. */
  children?: ReactNode
}

function LifeStages({
  ref,
  formButtonRef,
  onShowForm,
  onHide,
  present,
  pinned = null,
  children,
}: LifeStagesProps) {
  const [pointed, setPointed] = useState<Branch | null>(null)
  // The branch whose arrows are shown: the pinned one unless pointing.
  const active = pointed ?? pinned
  // A tapped branch stays pointed at; selecting another line takes over.
  const [lastPinned, setLastPinned] = useState(pinned)
  if (pinned !== lastPinned) {
    setLastPinned(pinned)
    setPointed(null)
  }
  const [hiddenRelations, setHiddenRelations] = useState<RelationId[]>([])
  // Remembered, because the tool opens again with every cast.
  const [isTableHidden, setIsTableHidden] = useState(
    () => localStorage.getItem(TABLE_STORAGE_KEY) === 'true',
  )
  const [isWheelFolded, setIsWheelFolded] = useState(
    () => localStorage.getItem(WHEEL_STORAGE_KEY) === 'true',
  )
  // Before casting there is nothing else to show here.
  const canFold = present !== undefined
  const isWheelHidden = canFold && isWheelFolded
  const arrows = active
    ? getArrows(active).filter(
        ({ relation }) => !hiddenRelations.includes(relation),
      )
    : []

  function isDimmed(branch: Branch) {
    if (branch === active) return false
    if (present) return !present.includes(branch)
    return (
      active !== null &&
      !arrows.some(({ from, to }) => [from, to].includes(branch))
    )
  }

  function toggleRelation(id: RelationId) {
    setHiddenRelations((hidden) =>
      hidden.includes(id) ? hidden.filter((item) => item !== id) : [...hidden, id],
    )
  }

  function toggleTable() {
    const next = !isTableHidden
    setIsTableHidden(next)
    localStorage.setItem(TABLE_STORAGE_KEY, String(next))
  }

  function toggleWheel() {
    const next = !isWheelFolded
    setIsWheelFolded(next)
    localStorage.setItem(WHEEL_STORAGE_KEY, String(next))
  }

  return (
    <section
      ref={ref}
      className="life-stages"
      aria-labelledby="life-stages-title"
    >
      <div className={isWheelHidden ? 'life-body is-folded' : 'life-body'}>
        {children}
        <div>
          <header className="life-stages-header">
            <h2 id="life-stages-title">Vòng Trường Sinh</h2>
            {canFold && (
              <button
                type="button"
                className="plain-button fold-button"
                aria-label={
                  isWheelHidden ? 'Hiện Vòng Trường Sinh' : 'Ẩn Vòng Trường Sinh'
                }
                title={
                  isWheelHidden ? 'Hiện Vòng Trường Sinh' : 'Ẩn Vòng Trường Sinh'
                }
                aria-expanded={!isWheelHidden}
                aria-controls="life-wheel life-stages-table"
                onClick={toggleWheel}
              >
                <Icon name={isWheelHidden ? 'plus' : 'minus'} />
              </button>
            )}
            <div className="form-tools">
              <button
                ref={formButtonRef}
                type="button"
                className="plain-button icon-button"
                aria-label="Về bảng lập quẻ"
                title="Về bảng lập quẻ"
                onClick={onShowForm}
              >
                <Icon name="feather" />
              </button>
              {onHide && (
                <button
                  type="button"
                  className="plain-button icon-button"
                  aria-label="Ẩn bảng công cụ"
                  title="Ẩn bảng công cụ"
                  onClick={onHide}
                >
                  <Icon name="panel-hide" />
                </button>
              )}
            </div>
          </header>
          <div id="life-wheel" hidden={isWheelHidden}>
            <div
              className="life-diagram"
              role="group"
              aria-label="Quan hệ, Mộ và Tuyệt của các địa chi"
            >
              {diagramBranches.map((branch) => {
                const mark = getMark(branch)
                const isRightHalf = Number(branchAreas[branch].at(-1)) > 2
                const classes = [
                  'life-cell',
                  isRightHalf && 'is-right-half',
                  isDimmed(branch) && 'is-dimmed',
                  branch === pinned && 'is-pinned',
                ]
                return (
                  <div
                    key={branch}
                    className={classes.filter(Boolean).join(' ')}
                    data-element={branchElements[branch]}
                    style={{ gridArea: branchAreas[branch] }}
                    onPointerEnter={() => setPointed(branch)}
                    onPointerLeave={(event) => {
                      // Lifting a finger also leaves; the arrows stay after a tap.
                      if (event.pointerType !== 'touch') setPointed(null)
                    }}
                    onFocus={() => setPointed(branch)}
                    onBlur={({ relatedTarget }) => {
                      // The arrows stay while moving on to the legend, to show what
                      // it turns on and off.
                      if (!relatedTarget?.closest('.life-legend')) setPointed(null)
                    }}
                  >
                    <button
                      type="button"
                      className="life-branch"
                      aria-label={describeRelations(branch)}
                    >
                      {branch}
                    </button>
                    {mark && (
                      <span className="tooltip-anchor">
                        <button
                          type="button"
                          className="life-mark"
                          data-element={mark.element}
                          data-stage={mark.stage}
                          aria-label={mark.text}
                        >
                          {mark.stage[0]}
                        </button>
                        <span role="tooltip" className="tooltip">
                          {mark.text}
                        </span>
                      </span>
                    )}
                  </div>
                )
              })}
              {active && <Arrows arrows={arrows} isDimmed={isDimmed} />}
            </div>

            <div
              className="life-legend"
              role="group"
              aria-label="Bật tắt mũi tên"
              onBlur={({ currentTarget, relatedTarget }) => {
                if (!currentTarget.contains(relatedTarget)) setPointed(null)
              }}
            >
              {relations.map(({ id, name }) => (
                <button
                  key={id}
                  type="button"
                  data-relation={id}
                  aria-pressed={!hiddenRelations.includes(id)}
                  onClick={() => toggleRelation(id)}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div id="life-stages-table" hidden={isWheelHidden}>
        <button
          type="button"
          className="plain-button life-table-toggle"
          aria-expanded={!isTableHidden}
          aria-controls="life-table"
          onClick={toggleTable}
        >
          {isTableHidden ? 'Hiện bảng 12 giai đoạn' : 'Ẩn bảng 12 giai đoạn'}
        </button>
        <div id="life-table" className="life-table-frame" hidden={isTableHidden}>
          <table className="life-table" aria-labelledby="life-stages-title">
            <thead>
              <tr>
                <th scope="col">Giai đoạn</th>
                {tableElements.map((element) => (
                  <th key={element} scope="col" data-element={element}>
                    {element}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {lifeStages.map((stage) => (
                <tr key={stage} data-stage={stage}>
                  <th scope="row">{stage}</th>
                  {tableElements.map((element) => {
                    const branch = getStageBranch(element, stage)
                    return (
                      <td key={element} data-element={branchElements[branch]}>
                        {branch}
                      </td>
                    )
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default LifeStages
