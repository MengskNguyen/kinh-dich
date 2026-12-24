import { useRef, useState } from 'react'
import CastTimeText from '../components/CastTimeText'
import HexagramCard from '../components/HexagramCard'
import Icon from '../components/Icon'
import LineInput from '../components/LineInput'
import LineTable from '../components/LineTable'
import MethodPicker from '../components/MethodPicker'
import ReadingDetails from '../components/ReadingDetails'
import { getReading, getSpirits, type Line } from '../lib/hexagram'
import { getCurrentTime, getDayStem, getEmptyBranches } from '../lib/time'

// Bottom to top, matching the order of the lines.
const lineLabels = ['Sơ', 'Nhị', 'Tam', 'Tứ', 'Ngũ', 'Thượng']
const blankLines: (Line | null)[] = lineLabels.map(() => null)

function KhoiQuai() {
  const [question, setQuestion] = useState('')
  const [castTime, setCastTime] = useState(getCurrentTime)
  const [lines, setLines] = useState(blankLines)
  // Set by the cast button; later changes then update the reading directly.
  const [isCast, setIsCast] = useState(false)
  const resultRef = useRef<HTMLElement>(null)
  const filled = lines.filter((line) => line !== null)
  const isComplete = filled.length === lines.length
  const reading = isCast && isComplete ? getReading(filled) : null
  const spirits = getSpirits(getDayStem(castTime))
  const emptyBranches = getEmptyBranches(castTime)

  function setLine(index: number, line: Line) {
    setLines(lines.map((current, i) => (i === index ? line : current)))
  }

  function cast() {
    setIsCast(true)
    // In the one-column layout the result sits below the form, out of sight.
    requestAnimationFrame(() => {
      const result = resultRef.current
      if (result && result.getBoundingClientRect().top > innerHeight / 2) {
        result.scrollIntoView()
      }
    })
  }

  function clear() {
    setLines(blankLines)
    setIsCast(false)
  }

  return (
    <div className="casting">
      <div className="casting-form">
        <ReadingDetails
          question={question}
          castTime={castTime}
          onQuestionChange={setQuestion}
          onCastTimeChange={setCastTime}
        />

        <MethodPicker />

        <p>Chọn Âm hoặc Dương cho từng hào, bắt đầu từ hào Sơ ở dưới cùng.</p>
        <ol className="line-inputs" reversed>
          {lines
            .map((line, index) => (
              <LineInput
                key={lineLabels[index]}
                label={lineLabels[index]}
                line={line}
                onChange={(next) => setLine(index, next)}
              />
            ))
            .reverse()}
        </ol>
        <div className="casting-actions">
          <button
            type="button"
            className="plain-button"
            disabled={filled.length === 0}
            onClick={clear}
          >
            <Icon name="reset" />
            Xóa hết
          </button>
          <button
            type="button"
            className="cast-button"
            disabled={!isComplete}
            onClick={cast}
          >
            Khởi quẻ
            <Icon name="arrow" />
          </button>
        </div>
      </div>

      <section
        ref={resultRef}
        className="casting-result"
        aria-label="Kết quả"
      >
        <div className="casting-result-content">
          {question.trim() && (
            <p className="reading-question">{question.trim()}</p>
          )}
          <CastTimeText castTime={castTime} icon="book" />

          <div aria-live="polite">
            {!reading && (
              <p className="reading-hint">
                {isComplete
                  ? 'Đã đủ 6 hào, bấm Khởi quẻ để xem kết quả.'
                  : `Còn ${lines.length - filled.length} hào chưa chọn.`}
              </p>
            )}
            <div className="reading">
              <section className="reading-side" aria-label="Quẻ chủ">
                <HexagramCard
                  title="Quẻ chủ"
                  hexagram={reading?.primary ?? null}
                />
                {reading && (
                  <LineTable
                    label="Các hào của quẻ chủ"
                    hexagram={reading.primary}
                    emptyBranches={emptyBranches}
                    // They move here when there is no changed table.
                    spirits={reading.changed ? undefined : spirits}
                  />
                )}
              </section>
              {(!reading || reading.changed) && (
                <section className="reading-side" aria-label="Quẻ biến">
                  <p className="reading-arrow">
                    Biến
                    <Icon name="arrow" />
                  </p>
                  <HexagramCard
                    title="Quẻ biến"
                    hexagram={reading?.changed ?? null}
                  />
                  {reading?.changed && (
                    <LineTable
                      label="Các hào của quẻ biến"
                      hexagram={reading.changed}
                      emptyBranches={emptyBranches}
                      spirits={spirits}
                      isChanged
                    />
                  )}
                </section>
              )}
            </div>
            {reading && !reading.changed && (
              <p className="reading-hint">
                Không có hào động nên không có quẻ biến.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

export default KhoiQuai
