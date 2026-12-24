import { useRef, useState, type RefObject } from 'react'
import CastTimeText from '../components/CastTimeText'
import HexagramCard from '../components/HexagramCard'
import Icon from '../components/Icon'
import LifeStages from '../components/LifeStages'
import LineInput from '../components/LineInput'
import LineTable from '../components/LineTable'
import MethodPicker from '../components/MethodPicker'
import ReadingDetails from '../components/ReadingDetails'
import { getReading, getSpirits, type Line } from '../lib/hexagram'
import {
  getCurrentTime,
  getDayStars,
  getDayStem,
  getEmptyBranches,
} from '../lib/time'

// Bottom to top, matching the order of the lines.
const lineLabels = ['Sơ', 'Nhị', 'Tam', 'Tứ', 'Ngũ', 'Thượng']
const blankLines: (Line | null)[] = lineLabels.map(() => null)

function KhoiQuai() {
  const [question, setQuestion] = useState('')
  const [castTime, setCastTime] = useState(getCurrentTime)
  const [lines, setLines] = useState(blankLines)
  // Set by the cast button; later changes then update the reading directly.
  const [isCast, setIsCast] = useState(false)
  const [isFormHidden, setIsFormHidden] = useState(false)
  // The tool takes the place of the form.
  const [isToolOpen, setIsToolOpen] = useState(false)
  const formRef = useRef<HTMLDivElement>(null)
  const resultRef = useRef<HTMLElement>(null)
  const hideButtonRef = useRef<HTMLButtonElement>(null)
  const showButtonRef = useRef<HTMLButtonElement>(null)
  const toolRef = useRef<HTMLElement>(null)
  const toolFormButtonRef = useRef<HTMLButtonElement>(null)
  const formToolButtonRef = useRef<HTMLButtonElement>(null)
  const filled = lines.filter((line) => line !== null)
  const isComplete = filled.length === lines.length
  const reading = isCast && isComplete ? getReading(filled) : null
  const spirits = getSpirits(getDayStem(castTime))
  const emptyBranches = getEmptyBranches(castTime)
  const dayStars = getDayStars(castTime)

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

  /** Call after swapping panels: the pressed button goes away with the old one. */
  function moveTo(
    button: RefObject<HTMLElement | null>,
    panel: RefObject<HTMLElement | null>,
  ) {
    requestAnimationFrame(() => {
      button.current?.focus({ preventScroll: true })
      // Keep what was just revealed in view when the layout above it changes.
      if (panel.current && panel.current.getBoundingClientRect().top < 0) {
        panel.current.scrollIntoView()
      }
    })
  }

  function showForm(button: RefObject<HTMLElement | null>) {
    setIsToolOpen(false)
    setIsFormHidden(false)
    moveTo(button, formRef)
  }

  /** Hides the form or the tool, whichever is there. */
  function hidePanel() {
    setIsToolOpen(false)
    setIsFormHidden(true)
    moveTo(showButtonRef, resultRef)
  }

  function openTool() {
    setIsToolOpen(true)
    moveTo(toolFormButtonRef, toolRef)
  }

  const renderToolButton = (ref?: RefObject<HTMLButtonElement | null>) => (
    <button
      ref={ref}
      type="button"
      className="plain-button icon-button"
      aria-label="Vòng Trường Sinh"
      title="Vòng Trường Sinh"
      onClick={openTool}
    >
      <Icon name="cycle" />
    </button>
  )

  return (
    <div
      className={
        isFormHidden && !isToolOpen ? 'casting is-form-hidden' : 'casting'
      }
    >
      <div
        ref={formRef}
        className="casting-form"
        hidden={isFormHidden || isToolOpen}
      >
        <div className="form-tools">
          {renderToolButton(formToolButtonRef)}
          {reading && (
            <button
              ref={hideButtonRef}
              type="button"
              className="plain-button icon-button"
              aria-label="Ẩn bảng lập quẻ"
              title="Ẩn bảng lập quẻ"
              onClick={hidePanel}
            >
              <Icon name="panel-hide" />
            </button>
          )}
        </div>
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

      {isToolOpen && (
        <LifeStages
          ref={toolRef}
          formButtonRef={toolFormButtonRef}
          onShowForm={() => showForm(formToolButtonRef)}
          onHide={reading ? hidePanel : undefined}
        />
      )}

      <section
        ref={resultRef}
        className="casting-result"
        aria-label="Kết quả"
      >
        <div className="casting-result-content">
          {isFormHidden && !isToolOpen && (
            <div className="form-tools">
              <button
                ref={showButtonRef}
                type="button"
                className="plain-button icon-button"
                aria-label="Hiện bảng lập quẻ"
                title="Hiện bảng lập quẻ"
                onClick={() => showForm(hideButtonRef)}
              >
                <Icon name="panel-show" />
              </button>
              {renderToolButton()}
            </div>
          )}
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
                    dayStars={dayStars}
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
                      dayStars={dayStars}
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
