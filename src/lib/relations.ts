import {
  branchElements,
  elements,
  firstLifeBranches,
  lifeStages,
  type Branch,
  type Element,
} from '../data/hexagrams'
import { branches } from './lunar'

/** Names of the lines, bottom to top. */
export const lineLabels = ['Sơ', 'Nhị', 'Tam', 'Tứ', 'Ngũ', 'Thượng']

export type Stage = (typeof lifeStages)[number]

/** The branch where an element is at the given stage. */
export function getStageBranch(element: Element, stage: Stage) {
  const first = branches.indexOf(firstLifeBranches[element])
  return branches[(first + lifeStages.indexOf(stage)) % 12] as Branch
}

// Each branch punishes the next one, and the last one punishes the first. Tý
// and Mão punish each other; the branches left over punish themselves.
export const punishCircles: Branch[][] = [
  ['Dần', 'Tỵ', 'Thân'],
  ['Sửu', 'Tuất', 'Mùi'],
]
export const punishPair: Branch[] = ['Tý', 'Mão']

/** How an element acts on another one. */
export type Flow = 'support' | 'generate' | 'control'

/** Null when it is the other element that acts on this one. */
export function getFlow(from: Element, to: Element): Flow | null {
  const steps = elements.indexOf(to) - elements.indexOf(from)
  return (['support', 'generate', 'control'] as const)[(steps + 5) % 5] ?? null
}

// By how many steps the other element is after the line's one.
const elementRelations = [
  'Cùng hành',
  'Được hào này sinh',
  'Bị hào này khắc',
  'Khắc hào này',
  'Sinh hào này',
] as const

// The stages that count when reading a line against another branch.
const keyStages: Stage[] = ['Trường Sinh', 'Đế Vượng', 'Mộ', 'Tuyệt']

function getBranchRelations(a: Branch, b: Branch) {
  const [i, j] = [branches.indexOf(a), branches.indexOf(b)]
  const groups = [...punishCircles, punishPair]
  const found: string[] = []
  if ((i + j) % 12 === 1) found.push('Nhị hợp')
  if (i !== j && (i - j) % 4 === 0) found.push('Tam hợp')
  if (Math.abs(i - j) === 6) found.push('Xung')
  if (a === b) {
    if (!groups.some((group) => group.includes(a))) found.push('Tự hình')
  } else if (groups.some((group) => group.includes(a) && group.includes(b))) {
    found.push('Hình')
  }
  return found
}

/**
 * Whether the day stirs a still line into acting (ám động): it clashes with a
 * line that the month makes strong. A weak one is only broken by the clash.
 */
export function isStirred(line: Branch, month: Branch, day: Branch) {
  const flow = getFlow(branchElements[month], branchElements[line])
  return (
    (flow === 'generate' || flow === 'support') &&
    !getBranchRelations(line, month).includes('Xung') &&
    getBranchRelations(line, day).includes('Xung')
  )
}

// Thổ shares its stages with Thủy, so it has no trine of its own.
const trineElements: Element[] = ['Mộc', 'Hỏa', 'Kim', 'Thủy']

/** The three branches that gather into an element (tam hợp cục). */
export const trines = trineElements.map((element) => ({
  element,
  branches: (['Trường Sinh', 'Đế Vượng', 'Mộ'] as const).map((stage) =>
    getStageBranch(element, stage),
  ),
}))

/** How another branch relates to the branch of a line. */
export function getRelation(line: Branch, other: Branch) {
  const element = branchElements[line]
  const steps =
    elements.indexOf(branchElements[other]) - elements.indexOf(element)
  return {
    element: elementRelations[(steps + 5) % 5],
    branch: getBranchRelations(line, other),
    stage:
      keyStages.find((stage) => getStageBranch(element, stage) === other) ??
      null,
  }
}
