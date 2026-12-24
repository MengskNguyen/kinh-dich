import { useState } from 'react'
import {
  getLunarMonths,
  lunarToSolar,
  solarToLunar,
  type LunarDate,
} from '../lib/lunar'
import { getCurrentTime, pad, type CastTime } from '../lib/time'
import CastTimeText from './CastTimeText'
import Icon from './Icon'

const MIN_YEAR = 1900
const MAX_YEAR = 2100

type ReadingDetailsProps = {
  question: string
  castTime: CastTime
  onQuestionChange: (question: string) => void
  onCastTimeChange: (castTime: CastTime) => void
}

const range = (from: number, to: number) =>
  Array.from({ length: to - from + 1 }, (_, i) => from + i)

const getSolarMonthDays = (year: number, month: number) =>
  new Date(Date.UTC(year, month, 0)).getUTCDate()

function ReadingDetails({
  question,
  castTime,
  onQuestionChange,
  onCastTimeChange,
}: ReadingDetailsProps) {
  const [isLunar, setIsLunar] = useState(false)
  // Holds the year while it is being typed and not yet a usable value.
  const [yearDraft, setYearDraft] = useState<string | null>(null)

  const date: LunarDate = isLunar
    ? solarToLunar(castTime)
    : { ...castTime, leap: false }
  const months = isLunar
    ? getLunarMonths(date.year)
    : range(1, 12).map((month) => ({
        month,
        leap: false,
        days: getSolarMonthDays(date.year, month),
      }))
  const monthIndex = months.findIndex(
    ({ month, leap }) => month === date.month && leap === date.leap,
  )

  function changeDate(change: Partial<LunarDate>) {
    const next = { ...date, ...change }
    const { year, month, day } = isLunar
      ? lunarToSolar(next)
      : {
          ...next,
          day: Math.min(next.day, getSolarMonthDays(next.year, next.month)),
        }
    onCastTimeChange({ ...castTime, year, month, day })
  }

  function changeYear(text: string) {
    const year = Number(text)
    if (Number.isInteger(year) && year >= MIN_YEAR && year <= MAX_YEAR) {
      setYearDraft(null)
      changeDate({ year })
    } else {
      setYearDraft(text)
    }
  }

  function changeCalendar(lunar: boolean) {
    setYearDraft(null)
    setIsLunar(lunar)
  }

  return (
    <div className="reading-details">
      <label className="field-heading" htmlFor="question">
        <Icon name="feather" />
        Việc cần hỏi
      </label>
      <textarea
        id="question"
        className="text-field"
        rows={2}
        placeholder="Ví dụ: Có nên nhận công việc mới không?"
        value={question}
        onChange={(event) => onQuestionChange(event.target.value)}
      />

      <div className="cast-time" role="group" aria-labelledby="cast-time-label">
        <span className="field-heading" id="cast-time-label">
          <Icon name="calendar" />
          Thời gian lập quẻ
        </span>
        <div className="calendar-choice">
          <button
            type="button"
            className="choice"
            aria-pressed={!isLunar}
            onClick={() => changeCalendar(false)}
          >
            Dương lịch
          </button>
          <button
            type="button"
            className="choice"
            aria-pressed={isLunar}
            onClick={() => changeCalendar(true)}
          >
            Âm lịch
          </button>
        </div>

        <div className="time-fields">
          <label>
            Ngày
            <select
              className="text-field"
              value={date.day}
              onChange={(event) =>
                changeDate({ day: Number(event.target.value) })
              }
            >
              {range(1, months[monthIndex].days).map((day) => (
                <option key={day}>{day}</option>
              ))}
            </select>
          </label>
          <label>
            Tháng
            <select
              className="text-field"
              value={monthIndex}
              onChange={(event) => {
                const { month, leap } = months[Number(event.target.value)]
                changeDate({ month, leap })
              }}
            >
              {months.map(({ month, leap }, index) => (
                <option key={index} value={index}>
                  {month}
                  {leap && ' nhuận'}
                </option>
              ))}
            </select>
          </label>
          <label>
            Năm
            <input
              className="text-field year-field"
              inputMode="numeric"
              maxLength={4}
              title={`Từ ${MIN_YEAR} đến ${MAX_YEAR}`}
              aria-invalid={yearDraft !== null}
              value={yearDraft ?? date.year}
              onChange={(event) => changeYear(event.target.value)}
              onBlur={() => setYearDraft(null)}
            />
          </label>
          <label>
            Giờ
            <select
              className="text-field"
              value={castTime.hour}
              onChange={(event) =>
                onCastTimeChange({
                  ...castTime,
                  hour: Number(event.target.value),
                })
              }
            >
              {range(0, 23).map((hour) => (
                <option key={hour} value={hour}>
                  {pad(hour)}
                </option>
              ))}
            </select>
          </label>
          <label>
            Phút
            <select
              className="text-field"
              value={castTime.minute}
              onChange={(event) =>
                onCastTimeChange({
                  ...castTime,
                  minute: Number(event.target.value),
                })
              }
            >
              {range(0, 59).map((minute) => (
                <option key={minute} value={minute}>
                  {pad(minute)}
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            className="plain-button"
            onClick={() => {
              setYearDraft(null)
              onCastTimeChange(getCurrentTime())
            }}
          >
            <Icon name="clock" />
            Bây giờ
          </button>
        </div>
        <CastTimeText castTime={castTime} icon="calendar" />
      </div>
    </div>
  )
}

export default ReadingDetails
