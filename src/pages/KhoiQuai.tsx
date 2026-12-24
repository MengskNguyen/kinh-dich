import { useState } from 'react'
import CastTimeText from '../components/CastTimeText'
import HexagramCard from '../components/HexagramCard'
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
  const filled = lines.filter((line) => line !== null)
  const reading = filled.length === lines.length ? getReading(filled) : null
  const spirits = getSpirits(getDayStem(castTime))
  const emptyBranches = getEmptyBranches(castTime)

  function setLine(index: number, line: Line) {
    setLines(lines.map((current, i) => (i === index ? line : current)))
  }

  return (
    <div className="casting">
      <div>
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
        <button
          type="button"
          className="plain-button"
          disabled={filled.length === 0}
          onClick={() => setLines(blankLines)}
        >
          Xóa hết
        </button>
      </div>

      <section className="casting-result" aria-label="Kết quả">
        <div className="casting-result-content">
          {question.trim() && (
            <p className="reading-question">{question.trim()}</p>
          )}
          <CastTimeText castTime={castTime} />

          <div aria-live="polite">
            {!reading && (
              <p className="reading-hint">
                Còn {lines.length - filled.length} hào chưa chọn.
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
                    Biến <span aria-hidden="true">→</span>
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
