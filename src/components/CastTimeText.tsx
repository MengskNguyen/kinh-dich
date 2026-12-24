import {
  formatLunar,
  formatSolar,
  formatStemBranches,
  type CastTime,
} from '../lib/time'

function CastTimeText({ castTime }: { castTime: CastTime }) {
  return (
    <p className="cast-time-text">
      Dương lịch: {formatSolar(castTime)}
      <br />
      Âm lịch: {formatLunar(castTime)}
      <br />
      Can chi: {formatStemBranches(castTime)}
    </p>
  )
}

export default CastTimeText
