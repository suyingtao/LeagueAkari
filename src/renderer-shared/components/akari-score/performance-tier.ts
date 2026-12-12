import {
  AGGREGATE_AKARI_OUTSTANDING_MIN_COUNT,
  AGGREGATE_AKARI_OUTSTANDING_THRESHOLD
} from '@shared/data-adapter/analysis/player/constants'

export const performanceTierRules = {
  minimum: AGGREGATE_AKARI_OUTSTANDING_MIN_COUNT,
  high: AGGREGATE_AKARI_OUTSTANDING_THRESHOLD,
  low: 4.5
} as const

export function getPerformanceTier(score: number, count: number) {
  if (count < performanceTierRules.minimum || !Number.isFinite(score)) {
    return null
  }

  if (score >= performanceTierRules.high) {
    return 'high'
  }

  return score < performanceTierRules.low ? 'low' : 'middle'
}
