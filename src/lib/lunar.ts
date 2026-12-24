// Vietnamese lunisolar calendar, computed from new moons and the sun's
// longitude at UTC+7. Formulas follow Jean Meeus and Hồ Ngọc Đức.

export type SolarDate = { year: number; month: number; day: number }
export type LunarDate = SolarDate & { leap: boolean }
export type LunarMonth = {
  year: number
  month: number
  leap: boolean
  /** Julian day number of the first day. */
  start: number
  days: number
}

const TIME_ZONE = 7
const SYNODIC_MONTH = 29.530588853
const FIRST_NEW_MOON = 2415021.076998695
const UNIX_EPOCH_JDN = 2440588
const MS_PER_DAY = 86_400_000

export const stems = [
  'Giáp',
  'Ất',
  'Bính',
  'Đinh',
  'Mậu',
  'Kỷ',
  'Canh',
  'Tân',
  'Nhâm',
  'Quý',
]

export const branches = [
  'Tý',
  'Sửu',
  'Dần',
  'Mão',
  'Thìn',
  'Tỵ',
  'Ngọ',
  'Mùi',
  'Thân',
  'Dậu',
  'Tuất',
  'Hợi',
]

const sin = (degrees: number) => Math.sin((degrees * Math.PI) / 180)

export function toJdn({ year, month, day }: SolarDate) {
  return Date.UTC(year, month - 1, day) / MS_PER_DAY + UNIX_EPOCH_JDN
}

export function fromJdn(jdn: number): SolarDate {
  const date = new Date((jdn - UNIX_EPOCH_JDN) * MS_PER_DAY)
  return {
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  }
}

/** Local day of the k-th new moon after 1 January 1900. */
function getNewMoonDay(k: number) {
  const t = k / 1236.85
  const t2 = t * t
  const t3 = t2 * t
  // Mean anomalies of the sun and moon, and the moon's argument of latitude.
  const m = 359.2242 + 29.10535608 * k - 0.0000333 * t2 - 0.00000347 * t3
  const mp = 306.0253 + 385.81691806 * k + 0.0107306 * t2 + 0.00001236 * t3
  const f = 21.2964 + 390.67050646 * k - 0.0016528 * t2 - 0.00000239 * t3

  const mean =
    2415020.75933 +
    29.53058868 * k +
    0.0001178 * t2 -
    0.000000155 * t3 +
    0.00033 * sin(166.56 + 132.87 * t - 0.009173 * t2)
  const correction =
    (0.1734 - 0.000393 * t) * sin(m) +
    0.0021 * sin(2 * m) -
    0.4068 * sin(mp) +
    0.0161 * sin(2 * mp) -
    0.0004 * sin(3 * mp) +
    0.0104 * sin(2 * f) -
    0.0051 * sin(m + mp) -
    0.0074 * sin(m - mp) +
    0.0004 * sin(2 * f + m) -
    0.0004 * sin(2 * f - m) -
    0.0006 * sin(2 * f + mp) +
    0.001 * sin(2 * f - mp) +
    0.0005 * sin(2 * mp + m)
  const deltaT = -0.000278 + 0.000265 * t + 0.000262 * t2

  return Math.floor(mean + correction - deltaT + 0.5 + TIME_ZONE / 24)
}

/**
 * The sun's longitude in degrees, from 0 up to 360. The day may have a
 * fraction: a whole number is the local midnight starting that day.
 */
export function getSunLongitude(day: number) {
  const t = (day - 0.5 - TIME_ZONE / 24 - 2451545) / 36525
  const t2 = t * t
  const m = 357.5291 + 35999.0503 * t - 0.0001559 * t2 - 0.00000048 * t * t2
  const longitude =
    280.46645 +
    36000.76983 * t +
    0.0003032 * t2 +
    (1.9146 - 0.004817 * t - 0.000014 * t2) * sin(m) +
    (0.019993 - 0.000101 * t) * sin(2 * m) +
    0.00029 * sin(3 * m) -
    0.00569 -
    0.00478 * sin(125.04 - 1934.136 * t)

  return ((longitude % 360) + 360) % 360
}

/** Which 30° sector (0-11) the sun is in at local midnight starting the day. */
function getSunSector(jdn: number) {
  return Math.floor(getSunLongitude(jdn) / 30)
}

/** Index of the new moon starting month 11, which holds the winter solstice. */
function getMonth11(year: number) {
  const yearEnd = toJdn({ year, month: 12, day: 31 })
  let k = Math.floor((yearEnd - FIRST_NEW_MOON) / SYNODIC_MONTH) + 1
  while (getNewMoonDay(k) > yearEnd) k--
  return getSunSector(getNewMoonDay(k)) >= 9 ? k - 1 : k
}

const cycleCache = new Map<number, LunarMonth[]>()

/** Months from month 11 of the previous year up to month 10 of this year. */
function getCycle(year: number) {
  const cached = cycleCache.get(year)
  if (cached) return cached

  const first = getMonth11(year - 1)
  const count = getMonth11(year) - first
  const starts = Array.from({ length: count + 1 }, (_, i) =>
    getNewMoonDay(first + i),
  )
  // With 13 months, the first one in which the sun stays in one sector is leap.
  const leapIndex =
    count === 13
      ? starts.findIndex(
          (start, i) =>
            i > 0 && getSunSector(start) === getSunSector(starts[i + 1]),
        )
      : -1

  const months = starts.slice(0, -1).map((start, i) => {
    const position = leapIndex > 0 && i >= leapIndex ? i - 1 : i
    const month = ((position + 10) % 12) + 1
    return {
      year: position < 2 ? year - 1 : year,
      month,
      leap: i === leapIndex,
      start,
      days: starts[i + 1] - start,
    }
  })
  cycleCache.set(year, months)
  return months
}

export function getLunarMonths(year: number) {
  return [...getCycle(year), ...getCycle(year + 1)].filter(
    (month) => month.year === year,
  )
}

export function solarToLunar(date: SolarDate): LunarDate {
  const jdn = toJdn(date)
  const found = [...getCycle(date.year), ...getCycle(date.year + 1)].find(
    ({ start, days }) => jdn >= start && jdn < start + days,
  )
  if (!found) throw new Error(`No lunar month for day ${jdn}`)
  const { year, month, leap, start } = found
  return { year, month, leap, day: jdn - start + 1 }
}

/**
 * Falls back to the regular month when the year has no such leap month, and to
 * the last day when the month is shorter.
 */
export function lunarToSolar({ year, month, leap, day }: LunarDate): SolarDate {
  const candidates = getLunarMonths(year).filter((item) => item.month === month)
  const found = candidates.find((item) => item.leap === leap) ?? candidates[0]
  if (!found) throw new Error(`No lunar month ${month} in ${year}`)
  return fromJdn(found.start + Math.min(day, found.days) - 1)
}

export function getYearName(lunarYear: number) {
  return `${stems[(lunarYear + 6) % 10]} ${branches[(lunarYear + 8) % 12]}`
}
