import type { Branch } from '../data/hexagrams'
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

export type DayStars = {
  /** Đào hoa */
  peach: string
  /** Dịch mã */
  horse: string
}

/** The branches holding the two stars that follow from the day's branch. */
export function getDayStars(time: CastTime): DayStars {
  const day = toJdn(time) + (time.hour === 23 ? 1 : 0)
  // Trường Sinh of the trine the day belongs to: Thân for Thân, Tý and Thìn,
  // then Tỵ, Dần and Hợi for the other three.
  const start = [8, 5, 2, 11][((day + 1) % 12) % 4]
  return {
    // The stage right after it, Mộc Dục.
    peach: branches[(start + 1) % 12],
    // The branch that clashes with it.
    horse: branches[(start + 6) % 12],
  }
}

export function getDayBranch(time: CastTime) {
  const day = toJdn(time) + (time.hour === 23 ? 1 : 0)
  return branches[(day + 1) % 12] as Branch
}

function getDayName(time: CastTime) {
  return `${stems[getDayStem(time)]} ${getDayBranch(time)}`
}

function getHourName(time: CastTime) {
  const hour = getHourIndex(time.hour)
  return `${stems[(getDayStem(time) * 2 + hour) % 10]} ${branches[hour]}`
}

/** Months follow the solar terms; month Dần starts at Lập Xuân (315°). */
function getMonthIndex(time: CastTime) {
  const moment = toJdn(time) + (time.hour + time.minute / 60) / 24
  return Math.floor(((getSunLongitude(moment) + 45) % 360) / 30)
}

export function getMonthBranch(time: CastTime) {
  return branches[(getMonthIndex(time) + 2) % 12] as Branch
}

function getMonthName(time: CastTime) {
  const index = getMonthIndex(time)
  // Before Lập Xuân the month still belongs to the previous year.
  const year = time.month <= 2 && index >= 10 ? time.year - 1 : time.year
  const yearStem = (year + 6) % 10
  return `${stems[(yearStem * 2 + 2 + index) % 10]} ${getMonthBranch(time)}`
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
