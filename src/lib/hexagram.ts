import {
  branchElements,
  elements,
  firstSpirits,
  hexagrams,
  palaceForms,
  relatives,
  spirits,
  trigrams,
  type Branch,
  type Element,
  type Trigram,
} from '../data/hexagrams'
import { branches } from './lunar'

export type Line = {
  yang: boolean
  /** In a changed hexagram, marks the lines that have changed. */
  moving: boolean
}

export type LineNote = {
  branch: Branch
  element: Element
  relative: (typeof relatives)[number]
}

export type Hexagram = {
  number: number
  name: string
  upper: Trigram
  lower: Trigram
  lines: Line[]
  /** Same order as lines. */
  notes: LineNote[]
  palace: Trigram
  /** Index of the self line (thế). */
  self: number
  /** Index of the responding line (ứng). */
  response: number
  /** Whether lines 1-4, 2-5 and 3-6 all combine or all clash. */
  pattern: 'Lục hợp' | 'Lục xung' | null
  /** Hidden spirits (phục thần): the relatives missing from notes. */
  hidden: (LineNote | null)[]
}

export type Reading = {
  primary: Hexagram
  nuclear: Hexagram
  /** Null when no line is moving. */
  changed: Hexagram | null
}

function getTrigram(lines: Line[]): Trigram {
  const key = lines.map((line) => (line.yang ? '1' : '0')).join('')
  const trigram = trigrams.find((item) => item.lines === key)
  if (!trigram) throw new Error(`Invalid trigram lines: "${key}"`)
  return trigram
}

function getPalace(lines: Line[]) {
  for (const palace of trigrams) {
    const pure = palace.lines + palace.lines
    const flips = lines
      .map((line, i) => (line.yang === (pure[i] === '1') ? '0' : '1'))
      .join('')
    const form = palaceForms.find((item) => item.flips === flips)
    if (form) return { palace, self: form.self }
  }
  throw new Error('No palace for these lines')
}

function getNote(branch: Branch, palace: Trigram): LineNote {
  const element = branchElements[branch]
  const steps = elements.indexOf(element) - elements.indexOf(palace.element)
  return { branch, element, relative: relatives[(steps + 5) % 5] }
}

function getPattern(notes: LineNote[]) {
  const [a, b, c, d, e, f] = notes.map(({ branch }) => branches.indexOf(branch))
  const pairs = [
    [a, d],
    [b, e],
    [c, f],
  ]
  if (pairs.every(([x, y]) => (x + y) % 12 === 1)) return 'Lục hợp'
  if (pairs.every(([x, y]) => Math.abs(x - y) === 6)) return 'Lục xung'
  return null
}

/** Missing relatives come from the same lines of the palace's pure hexagram. */
function getHidden(notes: LineNote[], palace: Trigram) {
  return [...palace.inner, ...palace.outer].map((branch) => {
    const note = getNote(branch, palace)
    return notes.some(({ relative }) => relative === note.relative)
      ? null
      : note
  })
}

/**
 * Lines run from bottom (index 0) to top (index 5). Relatives are read against
 * the given palace, or the hexagram's own one by default.
 */
export function getHexagram(lines: Line[], relativeTo?: Trigram): Hexagram {
  if (lines.length !== 6) {
    throw new Error(`A hexagram needs 6 lines, got ${lines.length}`)
  }
  const lower = getTrigram(lines.slice(0, 3))
  const upper = getTrigram(lines.slice(3))
  const index = hexagrams.findIndex(
    ([upperImage, lowerImage]) =>
      upperImage === upper.image && lowerImage === lower.image,
  )
  const name = hexagrams[index][2]
  const { palace, self } = getPalace(lines)
  const reference = relativeTo ?? palace
  const notes = [...lower.inner, ...upper.outer].map((branch) =>
    getNote(branch, reference),
  )

  return {
    number: index + 1,
    name:
      upper === lower
        ? `Thuần ${name}`
        : `${upper.image} ${lower.image} ${name}`,
    upper,
    lower,
    lines,
    notes,
    palace,
    self,
    response: (self + 3) % 6,
    pattern: getPattern(notes),
    hidden: getHidden(notes, reference),
  }
}

/** Spirits (lục thú) of the six lines, bottom to top. */
export function getSpirits(dayStem: number) {
  return spirits.map((_, i) => spirits[(firstSpirits[dayStem] + i) % 6])
}

export function getReading(lines: Line[]): Reading {
  const still = lines.map(({ yang }) => ({ yang, moving: false }))
  const primary = getHexagram(lines)

  return {
    primary,
    // Lines 2-3-4 form the lower trigram, lines 3-4-5 the upper one.
    nuclear: getHexagram([...still.slice(1, 4), ...still.slice(2, 5)]),
    changed: lines.some((line) => line.moving)
      ? getHexagram(
          lines.map(({ yang, moving }) => ({
            yang: moving ? !yang : yang,
            moving,
          })),
          // The changed lines keep the primary hexagram's palace.
          primary.palace,
        )
      : null,
  }
}
