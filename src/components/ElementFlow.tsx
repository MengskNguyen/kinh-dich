import {
  useEffect,
  useRef,
  useState,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from 'react'
import {
  branchElements,
  elements,
  type Branch,
  type Element,
} from '../data/hexagrams'
import type { Reading } from '../lib/hexagram'
import {
  getFlow,
  getRelation,
  isStirred,
  lineLabels,
  trines,
  type Flow,
} from '../lib/relations'
import Icon from './Icon'

const KEY_STORAGE_KEY = 'flow-key-hidden'

const flowNames: Record<Flow, string> = {
  generate: 'Sinh',
  control: 'Khắc',
  support: 'Phù',
}
const flows = Object.keys(flowNames) as Flow[]

const sourceNames = { month: 'Nguyệt', day: 'Nhật' } as const
type SourceId = keyof typeof sourceNames
const sourceIds = Object.keys(sourceNames) as SourceId[]

/** What clashes with a line: the month, the day or a moving line. */
type Clash = { name: string; isLine: boolean }

const describeClash = (clashes: Clash[]) =>
  `${clashes.map(({ name, isLine }) => (isLine ? `${name} động` : name)).join(', ')} xung`

const bondNames = {
  pair: 'Nhị hợp',
  trine: 'Tam hợp',
  punish: 'Hình',
} as const
type BondKind = keyof typeof bondNames
const bondKinds = Object.keys(bondNames) as BondKind[]

/** Lines that combine with or punish each other, the month or the day. */
type Bond = {
  kind: BondKind
  text: string
  /** The lines in it, with what each one calls the other side. */
  lines: { index: number; other: string }[]
}

type Toggle = Flow | SourceId

const WIDTH = 480
const HEIGHT = 480
const NODE = { width: 148, height: 70 }
const SOURCE = { width: 124, height: 44, y: 26 }
const sourceX: Record<SourceId, number> = { month: 90, day: WIDTH - 90 }

/** Centers of the nodes, clockwise in the order they generate each other. */
const nodeCenters: Record<Element, { x: number; y: number }> = {
  Mộc: { x: 240, y: 160 },
  Hỏa: { x: 390, y: 268 },
  Thổ: { x: 332, y: 440 },
  Kim: { x: 148, y: 440 },
  Thủy: { x: 90, y: 268 },
}

// Arrows between the nodes, by the element they start from.
const generatePaths: Record<Element, string> = {
  Mộc: 'M314 170Q338 180 338 229',
  Hỏa: 'M395 303Q395 360 362 401',
  Thổ: 'M258 445L226 445',
  Kim: 'M118 405Q85 360 85 307',
  Thủy: 'M142 233Q142 180 162 170',
}
const controlPaths: Record<Element, string> = {
  Mộc: 'M262 195L325 401',
  Hỏa: 'M330 303L204 401',
  Thổ: 'M276 405L150 307',
  Kim: 'M155 405L218 199',
  Thủy: 'M164 262L312 262',
}

// Arrows from the month, by the element they lead to. They go around the nodes
// in between. The day is on the other side and uses the mirrored ones.
const sourcePaths: Record<Element, string> = {
  Mộc: 'M152 30C200 40 225 70 225 121',
  Hỏa: 'M152 38C260 60 350 110 360 229',
  Thổ: 'M118 48C150 330 290 240 300 401',
  Kim: 'M34 48C6 120 6 330 8 350C10 410 35 440 70 440',
  Thủy: 'M75 48L75 229',
}

const getMirrored = (element: Element) =>
  elements[(5 - elements.indexOf(element)) % 5]

type SealProps = {
  x?: number
  y?: number
  /** For a line stirred by the day (ám động). */
  isHollow?: boolean
}

/** Marks a line that acts: Đ for "động". */
function Seal({ x = 0, y = 0, isHollow = false }: SealProps) {
  return (
    <g
      className={isHollow ? 'flow-seal is-hollow' : 'flow-seal'}
      transform={`translate(${x} ${y})`}
    >
      <circle r={isHollow ? 6.75 : 7.5} />
      <text y={3.5}>Đ</text>
    </g>
  )
}

/** Marks a line that the month, the day or a moving line clashes with. */
function Bolt({ x = 0, y = 0 }: { x?: number; y?: number }) {
  return (
    <path
      className="flow-bolt"
      transform={`translate(${x} ${y})`}
      d="M1.5 -6.5L-3.5 1H-.3L-1.5 6.5L3.5 -1.5H.3z"
    />
  )
}

/** A sample arrow for the key, drawn with the styles of the diagram. */
function SampleArrow({ kind, flow }: { kind: string; flow: Flow }) {
  const path = 'M2 8L46 8'
  return (
    <svg viewBox="0 0 50 16" aria-hidden="true">
      <g className={`flow-arrow ${kind}`} data-flow={flow}>
        <path
          d={path}
          markerEnd={
            kind === 'is-broken' ? undefined : `url(#flow-head-${flow})`
          }
        />
        {kind === 'is-active' && <path className="flow-current" d={path} />}
      </g>
    </svg>
  )
}

const keyItems: { sample: ReactNode; text: string }[] = [
  {
    sample: <SampleArrow kind="is-active" flow="generate" />,
    text: 'Hào động, ám động tác động',
  },
  {
    sample: <SampleArrow kind="" flow="generate" />,
    text: 'Quan hệ giữa các hào tĩnh',
  },
  {
    sample: <SampleArrow kind="is-source" flow="support" />,
    text: 'Tác động từ Nguyệt, Nhật',
  },
  {
    sample: <SampleArrow kind="is-broken" flow="generate" />,
    text: 'Dòng sinh bị đứt vì thiếu hành',
  },
  {
    sample: (
      <svg viewBox="0 0 50 16" aria-hidden="true">
        <g className="flow-node is-missing">
          <rect
            className="flow-box"
            x="8"
            y="1"
            width="34"
            height="14"
            rx="4"
          />
        </g>
      </svg>
    ),
    text: 'Hành không có hào, ghi phục thần',
  },
  {
    sample: (
      <svg viewBox="-25 -8 50 16" aria-hidden="true">
        <Seal />
      </svg>
    ),
    text: 'Hào động',
  },
  {
    sample: (
      <svg viewBox="-25 -8 50 16" aria-hidden="true">
        <Seal isHollow />
      </svg>
    ),
    text: 'Hào ám động: tĩnh, vượng, bị Nhật xung',
  },
  {
    sample: (
      <>
        <span className="flow-moving">Hợi</span>
        <span className="flow-effect" data-flow="control">
          {' ← '}
        </span>
        Tuất
      </>
    ),
    text: 'Hào biến tác động lại, màu theo sinh, khắc, phù',
  },
  {
    sample: (
      <>
        <span className="flow-moving">Ngọ</span>
        {' – '}Thìn
      </>
    ),
    text: 'Hào biến không tác động lại',
  },
  {
    sample: (
      <svg viewBox="-25 -8 50 16" aria-hidden="true">
        <Bolt />
      </svg>
    ),
    text: 'Hào bị Nguyệt, Nhật hoặc hào động xung',
  },
]

/** What the pointer is on, and where it is in the frame of the diagram. */
type Tip = { id: string; x: number; y: number; width: number }

type ElementFlowProps = {
  ref: Ref<HTMLElement>
  reading: Reading
  dayBranch: Branch
  monthBranch: Branch
  /** Index of the selected line in the primary hexagram. */
  selected: number | null
  onSelect: (index: number) => void
}

/** How the elements of the lines, the month and the day act on each other. */
function ElementFlow({
  ref,
  reading: { primary, changed },
  dayBranch,
  monthBranch,
  selected,
  onSelect,
}: ElementFlowProps) {
  const [hiddenItems, setHiddenItems] = useState<Toggle[]>([])
  // Remembered, because the diagram shows again with every cast.
  const [isKeyHidden, setIsKeyHidden] = useState(
    () => localStorage.getItem(KEY_STORAGE_KEY) === 'true',
  )
  const [tip, setTip] = useState<Tip | null>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const hasTip = tip !== null

  // After a tap the tip stays until the next tap elsewhere.
  useEffect(() => {
    if (!hasTip) return
    function handlePointerDown({ target }: globalThis.PointerEvent) {
      if (target instanceof SVGElement && target.closest('.has-tip')) return
      setTip(null)
    }
    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [hasTip])

  const sourceBranches = { month: monthBranch, day: dayBranch }
  const selectedElement =
    selected === null ? null : primary.notes[selected].element

  const nodes = elements.map((element) => {
    const present = primary.notes.flatMap((note, index) =>
      note.element === element ? [{ index, branch: note.branch }] : [],
    )
    const hidden = primary.hidden.flatMap((note, index) =>
      note?.element === element ? [{ index, branch: note.branch }] : [],
    )
    // Every relative is either on a line or hidden under one.
    const relative = [...primary.notes, ...primary.hidden].find(
      (note) => note?.element === element,
    )?.relative
    return { element, relative, present, hidden }
  })
  const isPresent = (element: Element) =>
    primary.notes.some((note) => note.element === element)

  const isLineStirred = (index: number) =>
    !primary.lines[index].moving &&
    isStirred(primary.notes[index].branch, monthBranch, dayBranch)

  /** Only these lines act; between still ones the relation is just latent. */
  const isLineActive = (index: number) =>
    primary.lines[index].moving || isLineStirred(index)

  function isActive(from: Element) {
    if (selected !== null && from === selectedElement) {
      return isLineActive(selected)
    }
    return primary.notes.some(
      (note, i) => note.element === from && isLineActive(i),
    )
  }

  const isShown = (item: Toggle) => !hiddenItems.includes(item)

  const lineArrows = elements
    .flatMap((from, i) => [
      {
        from,
        to: elements[(i + 1) % 5],
        flow: 'generate' as const,
        path: generatePaths[from],
      },
      {
        from,
        to: elements[(i + 2) % 5],
        flow: 'control' as const,
        path: controlPaths[from],
      },
    ])
    .map((arrow) => ({
      ...arrow,
      isBroken: !isPresent(arrow.from) || !isPresent(arrow.to),
    }))
    // A gap only matters along the cycle, where it stops the flow.
    .filter(({ flow, isBroken }) => flow === 'generate' || !isBroken)

  const sourceArrows = sourceIds.flatMap((source) =>
    elements.filter(isPresent).flatMap((to) => {
      const flow = getFlow(branchElements[sourceBranches[source]], to)
      return flow ? [{ source, to, flow }] : []
    }),
  )

  const isClash = (a: Branch, b: Branch) =>
    getRelation(a, b).branch.includes('Xung')

  /** Still lines do not clash with others by themselves. */
  function getClashes(branch: Branch): Clash[] {
    return [
      ...sourceIds
        .filter((source) => isClash(branch, sourceBranches[source]))
        .map((source) => ({ name: sourceNames[source], isLine: false })),
      ...primary.notes.flatMap((note, i) =>
        primary.lines[i].moving && isClash(branch, note.branch)
          ? [{ name: lineLabels[i], isLine: true }]
          : [],
      ),
    ]
  }

  /** Whether a moving line of an element clashes with a line of another. */
  function hasLineClash(from: Element, to: Element) {
    // A selected line only speaks for itself.
    const getLines = (element: Element) =>
      primary.notes.flatMap((note, index) =>
        note.element === element &&
        (element !== selectedElement || index === selected)
          ? [{ branch: note.branch, moving: primary.lines[index].moving }]
          : [],
      )
    return getLines(from).some(
      (line) =>
        line.moving &&
        getLines(to).some(({ branch }) => isClash(line.branch, branch)),
    )
  }

  /** Whether the month or the day has a relation with a line of the element. */
  function hasRelation(
    source: SourceId,
    to: Element,
    relation: 'Nhị hợp' | 'Xung',
  ) {
    return primary.notes.some(
      ({ element, branch }, index) =>
        element === to &&
        // A selected line only speaks for itself.
        (to !== selectedElement || index === selected) &&
        getRelation(branch, sourceBranches[source]).branch.includes(relation),
    )
  }

  /** Like clashes, still lines do not form these by themselves. */
  function getBonds(): Bond[] {
    const bonds: Bond[] = []
    const lines = primary.notes.map(({ branch }, index) => {
      const { moving } = primary.lines[index]
      const name = lineLabels[index]
      return {
        index,
        branch,
        moving,
        name: moving ? `${name} động` : name,
        text: `${name} ${branch}${moving ? ' (động)' : ''}`,
      }
    })
    const sources = sourceIds.map((source) => ({
      index: null,
      name: sourceNames[source] as string,
      branch: sourceBranches[source],
      text: `${sourceNames[source]} ${sourceBranches[source]}`,
    }))

    for (const line of lines) {
      const changedBranch = line.moving && changed?.notes[line.index].branch
      const others = [
        ...sources,
        ...(changedBranch
          ? [
              {
                index: null,
                name: 'hào biến',
                branch: changedBranch,
                text: `biến ${changedBranch}`,
              },
            ]
          : []),
        ...lines.filter(
          (other) => other.index > line.index && (line.moving || other.moving),
        ),
      ]
      for (const other of others) {
        const relations = getRelation(line.branch, other.branch).branch
        const isSelf = relations.includes('Tự hình')
        const kinds = [
          relations.includes('Nhị hợp') && 'pair',
          (isSelf || relations.includes('Hình')) && 'punish',
        ] as const
        for (const kind of kinds) {
          if (!kind) continue
          bonds.push({
            kind,
            text: `${line.text} – ${other.text}${isSelf ? ', tự hình' : ''}`,
            lines: [
              { index: line.index, other: other.name },
              ...(other.index === null
                ? []
                : [{ index: other.index, other: line.name }]),
            ],
          })
        }
      }
    }

    for (const { element, branches } of trines) {
      const members = lines.filter(({ branch }) => branches.includes(branch))
      const groups = branches.map((branch) =>
        [...sources, ...members].filter((item) => item.branch === branch),
      )
      if (
        !members.some(({ moving }) => moving) ||
        groups.some((group) => group.length === 0)
      ) {
        continue
      }
      const parts = groups.map((group) =>
        group.map(({ text }) => text).join(', '),
      )
      bonds.push({
        kind: 'trine',
        text: `${element} cục: ${parts.join(' – ')}`,
        lines: members.map(({ index }) => ({ index, other: `${element} cục` })),
      })
    }
    return bonds
  }

  const bonds = getBonds()
  const shownBonds = bonds.filter(
    ({ lines }) =>
      selected === null || lines.some(({ index }) => index === selected),
  )

  /** For the tip of a line, such as "hợp với Nguyệt, Tứ động". */
  function describeBonds(index: number) {
    const getOthers = (kind: BondKind) =>
      bonds
        .filter((bond) => bond.kind === kind)
        .flatMap(({ lines }) => lines.filter((line) => line.index === index))
        .map(({ other }) => other)
        .join(', ')
    const [pair, trine, punish] = bondKinds.map(getOthers)
    return [
      pair && `hợp với ${pair}`,
      trine && `tam hợp ${trine}`,
      punish && `hình với ${punish}`,
    ]
  }

  function getChangeEffect(index: number) {
    const branch = changed?.notes[index].branch
    return branch && primary.lines[index].moving
      ? getFlow(branchElements[branch], primary.notes[index].element)
      : null
  }

  /** The text by tip id. */
  const tipTexts = new Map<string, string>()
  for (const { from, to, flow, isBroken } of lineArrows) {
    const suffix = isBroken ? ' (đứt)' : hasLineClash(from, to) ? ', Xung' : ''
    tipTexts.set(from + flow, flowNames[flow] + suffix)
  }
  for (const { source, to, flow } of sourceArrows) {
    tipTexts.set(
      source + to,
      [
        flowNames[flow],
        hasRelation(source, to, 'Nhị hợp') && 'Hợp',
        hasRelation(source, to, 'Xung') && 'Xung',
      ]
        .filter(Boolean)
        .join(', '),
    )
  }
  primary.notes.forEach(({ branch }, index) => {
    const effect = getChangeEffect(index)
    const clashes = getClashes(branch)
    const parts = [
      effect && flowNames[effect],
      isLineStirred(index) && 'Ám động',
      clashes.length > 0 && describeClash(clashes),
      ...describeBonds(index),
    ].filter(Boolean)
    const text = parts.join('; ')
    if (text) tipTexts.set(`line${index}`, text[0].toUpperCase() + text.slice(1))
  })
  const tipText = tip && tipTexts.get(tip.id)

  function getTipHandlers(id: string) {
    function show({ clientX, clientY }: PointerEvent) {
      const frame = frameRef.current?.getBoundingClientRect()
      if (!frame) return
      setTip({
        id,
        x: clientX - frame.left,
        y: clientY - frame.top,
        width: frame.width,
      })
    }
    return {
      onPointerEnter: show,
      onPointerMove: show,
      onPointerLeave: (event: PointerEvent) => {
        // Lifting a finger also leaves.
        if (event.pointerType !== 'touch') setTip(null)
      },
    }
  }

  const description = [
    ...nodes.map(({ element, relative, present }) => {
      const lines = present.map(({ index, branch }) => {
        const clashes = getClashes(branch)
        return [
          `${lineLabels[index]} ${branch}`,
          primary.lines[index].moving && 'động',
          isLineStirred(index) && 'ám động',
          clashes.length > 0 && `(${describeClash(clashes)})`,
        ]
          .filter(Boolean)
          .join(' ')
      })
      return `${element} ${relative}: ${lines.join(', ') || 'vắng'}`
    }),
    ...sourceArrows.map(
      ({ source, to, flow }) =>
        `${sourceNames[source]} ${sourceBranches[source]} ${flowNames[flow].toLowerCase()} ${to}`,
    ),
    ...lineArrows
      .filter(({ isBroken }) => !isBroken)
      .map(
        ({ from, to, flow }) =>
          `${from} ${flowNames[flow].toLowerCase()} ${to}${isActive(from) ? ' (hào động)' : ''}`,
      ),
  ].join('; ')

  function toggle(item: Toggle) {
    setHiddenItems((items) =>
      items.includes(item)
        ? items.filter((other) => other !== item)
        : [...items, item],
    )
  }

  function toggleKey() {
    const next = !isKeyHidden
    setIsKeyHidden(next)
    localStorage.setItem(KEY_STORAGE_KEY, String(next))
  }

  function renderLine(index: number, branch: Branch, x: number, y: number) {
    const { moving } = primary.lines[index]
    const changedBranch = moving ? changed?.notes[index].branch : undefined
    const effect = getChangeEffect(index)
    const clashes = getClashes(branch)
    const isClashing = clashes.length > 0
    const stirred = isLineStirred(index)
    // The name of the source only fits beside a line without a seal.
    const clashName =
      clashes.length === 1 && !moving && !stirred
        ? clashes[0].name
        : null
    const hasTip = tipTexts.has(`line${index}`)
    let textX = x
    if (clashName) textX = x - 26
    else if (moving || stirred) textX = isClashing ? x + 3 : x + 9
    const classes = [
      'flow-line',
      moving && 'is-moving',
      stirred && 'is-stirred',
      index === selected && 'is-selected',
      moving && isClashing && 'is-tight',
      hasTip && 'has-tip',
    ]
    return (
      // For the pointer; the keyboard has the buttons in the table of lines.
      <g
        key={index}
        className={classes.filter(Boolean).join(' ')}
        onClick={() => onSelect(index)}
        {...(hasTip && getTipHandlers(`line${index}`))}
      >
        <rect x={x - 70} y={y - 10} width={140} height={20} rx={5} />
        {(moving || stirred) && (
          <Seal x={x - 62} y={y} isHollow={stirred} />
        )}
        {isClashing && <Bolt x={clashName ? x + 20 : x + 65} y={y} />}
        {clashName && (
          <text className="flow-clash" x={x + 26} y={y + 4}>
            {clashName}
          </text>
        )}
        <text x={textX} y={y + 5}>
          {lineLabels[index]} {branch}
          {changedBranch && (
            <tspan className="flow-changed">
              <tspan className="flow-effect" data-flow={effect ?? undefined}>
                {/* Thin spaces: the longest names barely fit. */}
                {effect ? '\u2009←\u2009' : '\u2009–\u2009'}
              </tspan>
              {changedBranch}
            </tspan>
          )}
        </text>
      </g>
    )
  }

  function renderNode({
    element,
    relative,
    present,
    hidden,
  }: (typeof nodes)[number]) {
    const { x, y } = nodeCenters[element]
    const count = present.length || hidden.length
    const getRowY = (row: number) => y + 10 + (row - (count - 1) / 2) * 20
    const classes = [
      'flow-node',
      present.length === 0 && 'is-missing',
      element === selectedElement && 'is-selected',
    ]
    return (
      <g
        key={element}
        className={classes.filter(Boolean).join(' ')}
        data-element={element}
      >
        <rect
          className="flow-box"
          x={x - NODE.width / 2}
          y={y - NODE.height / 2}
          width={NODE.width}
          height={NODE.height}
          rx={10}
        />
        <text className="flow-name" x={x} y={y - 19}>
          {element} · {relative}
        </text>
        {present.map(({ index, branch }, row) =>
          renderLine(index, branch, x, getRowY(row)),
        )}
        {present.length === 0 &&
          hidden.map(({ index, branch }, row) => (
            <text
              key={index}
              className="flow-hidden"
              x={x}
              y={getRowY(row) + 5}
            >
              Phục {branch} ở {lineLabels[index]}
            </text>
          ))}
      </g>
    )
  }

  function describe(
    label: string,
    branch: Branch,
    other: Branch,
    isInTrine: boolean,
  ) {
    const relation = getRelation(branch, other)
    const parts = [
      relation.element,
      ...relation.branch.map((name) =>
        name === 'Tam hợp' && !isInTrine ? 'Bán tam hợp' : name,
      ),
      relation.stage,
    ]
    return `${label} ${other}: ${parts.filter(Boolean).join(', ')}`
  }

  function renderSelected(index: number) {
    const { branch, element } = primary.notes[index]
    const isInTrine = bonds.some(
      ({ kind, lines }) =>
        kind === 'trine' && lines.some((line) => line.index === index),
    )
    const parts = [
      ...(isLineStirred(index) ? ['Ám động'] : []),
      describe('Nguyệt', branch, monthBranch, isInTrine),
      describe('Nhật', branch, dayBranch, isInTrine),
      // A changed line only acts on the moving line it comes from, and takes no
      // part in a trine.
      ...(changed && primary.lines[index].moving
        ? [describe('Hào biến', branch, changed.notes[index].branch, false)]
        : []),
    ]
    return (
      <>
        <strong data-element={element}>
          {lineLabels[index]} {branch}-{element}
        </strong>
        {' – '}
        {parts.join('; ')}.
      </>
    )
  }

  return (
    <section
      ref={ref}
      className="element-flow"
      aria-labelledby="element-flow-title"
    >
      <h2 id="element-flow-title">Dòng chảy sinh khắc</h2>
      <div ref={frameRef} className="flow-frame">
        <svg
          className="flow-diagram"
          viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
          role="img"
          aria-label={description}
        >
          {flows.map((flow) => (
            <marker
              key={flow}
              id={`flow-head-${flow}`}
              data-flow={flow}
              viewBox="0 0 10 10"
              refX="8"
              refY="5"
              markerWidth="11"
              markerHeight="11"
              markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path d="M0 1L10 5L0 9z" />
            </marker>
          ))}

          {lineArrows
            .filter(({ flow }) => isShown(flow))
            .map(({ from, to, flow, path, isBroken }) => {
              const isRelated =
                selectedElement === null || [from, to].includes(selectedElement)
              const active = !isBroken && isActive(from)
              const id = from + flow
              const classes = [
                'flow-arrow has-tip',
                tip?.id === id && 'is-pointed',
                isBroken && 'is-broken',
                active && 'is-active',
                !isRelated && 'is-dimmed',
              ]
              return (
                <g
                  key={id}
                  className={classes.filter(Boolean).join(' ')}
                  data-flow={flow}
                  {...getTipHandlers(id)}
                >
                  <path
                    d={path}
                    markerEnd={isBroken ? undefined : `url(#flow-head-${flow})`}
                  />
                  {active && <path className="flow-current" d={path} />}
                  <path className="flow-hit" d={path} />
                </g>
              )
            })}

          {sourceArrows
            .filter(({ source, flow }) => isShown(source) && isShown(flow))
            .map(({ source, to, flow }) => {
              const isRelated =
                selectedElement === null || to === selectedElement
              const id = source + to
              const path = sourcePaths[source === 'day' ? getMirrored(to) : to]
              const classes = [
                'flow-arrow is-source has-tip',
                tip?.id === id && 'is-pointed',
                !isRelated && 'is-dimmed',
              ]
              return (
                <g
                  key={id}
                  className={classes.filter(Boolean).join(' ')}
                  data-flow={flow}
                  {...getTipHandlers(id)}
                  transform={
                    source === 'day'
                      ? `translate(${WIDTH} 0) scale(-1 1)`
                      : undefined
                  }
                >
                  <path d={path} markerEnd={`url(#flow-head-${flow})`} />
                  <path className="flow-hit" d={path} />
                </g>
              )
            })}

          {sourceIds.filter(isShown).map((source) => {
            const branch = sourceBranches[source]
            const x = sourceX[source]
            return (
              <g
                key={source}
                className="flow-node is-source"
                data-element={branchElements[branch]}
              >
                <rect
                  className="flow-box"
                  x={x - SOURCE.width / 2}
                  y={SOURCE.y - SOURCE.height / 2}
                  width={SOURCE.width}
                  height={SOURCE.height}
                  rx={22}
                />
                <text className="flow-name" x={x} y={SOURCE.y + 5}>
                  {sourceNames[source]} {branch}-{branchElements[branch]}
                </text>
              </g>
            )
          })}
          {nodes.map(renderNode)}
        </svg>
        {tip && tipText && (
          <div
            role="tooltip"
            className="flow-tip"
            style={{
              left: tip.x,
              top: tip.y,
              // Slides along the pointer, so it never leaves the frame. Near the
              // top it goes below the pointer.
              transform: `translate(${(-100 * tip.x) / tip.width}%, ${tip.y < 50 ? '20px' : 'calc(-100% - 12px)'})`,
            }}
          >
            {tipText}
          </div>
        )}
      </div>

      <div className="flow-legend" role="group" aria-label="Bật tắt mũi tên">
        {[...sourceIds, ...flows].map((item) => (
          <button
            key={item}
            type="button"
            data-flow={item}
            aria-pressed={isShown(item)}
            onClick={() => toggle(item)}
          >
            {item in sourceNames
              ? sourceNames[item as SourceId]
              : flowNames[item as Flow]}
          </button>
        ))}
      </div>

      <p className="flow-note">
        {selected === null
          ? 'Bấm vào một hào để xem riêng dòng của hào đó.'
          : renderSelected(selected)}
      </p>

      <div className="flow-bonds">
        <h3>Hợp – Hình</h3>
        {shownBonds.length === 0 ? (
          <p>
            {selected === null
              ? 'Quẻ này không có hợp, hình.'
              : 'Hào này không có hợp, hình.'}
          </p>
        ) : (
          <dl>
            {bondKinds.map((kind) => {
              const items = shownBonds.filter((bond) => bond.kind === kind)
              return (
                items.length > 0 && (
                  <div key={kind} data-relation={kind}>
                    <dt>{bondNames[kind]}</dt>
                    {items.map(({ text }) => (
                      <dd key={text}>{text}</dd>
                    ))}
                  </div>
                )
              )
            })}
          </dl>
        )}
      </div>

      <div className="flow-key-header">
        <h3 id="flow-key-title">Chú giải</h3>
        <button
          type="button"
          className="plain-button fold-button"
          aria-label={isKeyHidden ? 'Hiện chú giải' : 'Ẩn chú giải'}
          title={isKeyHidden ? 'Hiện chú giải' : 'Ẩn chú giải'}
          aria-expanded={!isKeyHidden}
          aria-controls="flow-key"
          onClick={toggleKey}
        >
          <Icon name={isKeyHidden ? 'plus' : 'minus'} />
        </button>
      </div>
      <ul
        id="flow-key"
        className="flow-key"
        aria-labelledby="flow-key-title"
        hidden={isKeyHidden}
      >
        {keyItems.map(({ sample, text }) => (
          <li key={text}>
            <span className="flow-sample">{sample}</span>
            {text}
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ElementFlow
