import {
  formatLunar,
  formatSolar,
  formatStemBranches,
  type CastTime,
} from '../lib/time'
import Icon, { type IconName } from './Icon'

type CastTimeTextProps = {
  castTime: CastTime
  icon: IconName
}

function CastTimeText({ castTime, icon }: CastTimeTextProps) {
  return (
    <div className="cast-time-text">
      <Icon name={icon} />
      <div>
        <p>Dương lịch: {formatSolar(castTime)}</p>
        <p>Âm lịch: {formatLunar(castTime)}</p>
        <p>Can chi: {formatStemBranches(castTime)}</p>
      </div>
    </div>
  )
}

export default CastTimeText
