import {
  branches,
  getSunLongitude,
  getYearName,
  solarToLunar,
  stems,
  toJdn,
  type SolarDate,
} from './lunar'

/** Solar date and 24-hour clock time. */
export type CastTime = SolarDate & { hour: number; minute: number }

const weekdays = [
  'Chủ Nhật',
  'Thứ Hai',
  'Thứ Ba',
  'Thứ Tư',
  'Thứ Năm',
  'Thứ Sáu',
  'Thứ Bảy',
]

export const pad = (value: number) => String(value).padStart(2, '0')

export function getCurrentTime(): CastTime {
  const now = new Date()
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
    hour: now.getHours(),
    minute: now.getMinutes(),
  }
}

/** Each branch lasts two hours; Tý runs from 23:00 to 00:59. */
const getHourIndex = (hour: number) => Math.floor((hour + 1) / 2) % 12

export function getHourBranch(hour: number) {
  return branches[getHourIndex(hour)]
}

/** Index of the day's stem. The day changes at 23:00, when hour Tý starts. */
export function getDayStem(time: CastTime) {
  return (toJdn(time) + (time.hour === 23 ? 1 : 0) + 9) % 10
}

/** The two branches left out of the day's ten-day cycle (tuần không). */
export function getEmptyBranches(time: CastTime) {
  const day = toJdn(time) + (time.hour === 23 ? 1 : 0)
  const start = (day + 1 - getDayStem(time)) % 12
  return [branches[(start + 10) % 12], branches[(start + 11) % 12]]
}

function getDayName(time: CastTime) {
  const day = toJdn(time) + (time.hour === 23 ? 1 : 0)
  return `${stems[getDayStem(time)]} ${branches[(day + 1) % 12]}`
}

function getHourName(time: CastTime) {
  const hour = getHourIndex(time.hour)
  return `${stems[(getDayStem(time) * 2 + hour) % 10]} ${branches[hour]}`
}

/** Months follow the solar terms; month Dần starts at Lập Xuân (315°). */
function getMonthName(time: CastTime) {
  const moment = toJdn(time) + (time.hour + time.minute / 60) / 24
  const index = Math.floor(((getSunLongitude(moment) + 45) % 360) / 30)
  // Before Lập Xuân the month still belongs to the previous year.
  const year = time.month <= 2 && index >= 10 ? time.year - 1 : time.year
  const yearStem = (year + 6) % 10
  return `${stems[(yearStem * 2 + 2 + index) % 10]} ${branches[(index + 2) % 12]}`
}

export function formatSolar(time: CastTime) {
  const weekday = weekdays[(toJdn(time) + 1) % 7]
  const day = `${pad(time.day)}/${pad(time.month)}/${time.year}`
  const clock = `${pad(time.hour)}:${pad(time.minute)}`
  return `${weekday}, ${day}, ${clock}, giờ\u00a0${getHourBranch(time.hour)}`
}

export function formatLunar(time: CastTime) {
  const { year, month, leap, day } = solarToLunar(time)
  return `${day}/${month}${leap ? ' nhuận' : ''} năm\u00a0${getYearName(year)}`
}

export function formatStemBranches(time: CastTime) {
  const names = [
    `giờ\u00a0${getHourName(time)}`,
    `ngày\u00a0${getDayName(time)}`,
    `tháng\u00a0${getMonthName(time)}`,
  ]
  return names.join(', ')
}
