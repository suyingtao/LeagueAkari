import { AGGREGATE_AKARI_OUTSTANDING_MIN_COUNT } from '@shared/data-adapter/analysis/player/constants'
import type { OngoingGameAnalysis } from '@shared/shards/ongoing-game'

export const performanceTierRules = {
  minimum: AGGREGATE_AKARI_OUTSTANDING_MIN_COUNT,
  high: 3.5,
  low: 2.5
} as const

export function getTeamScores(members: string[], analysis: OngoingGameAnalysis | null) {
  const scores: number[] = []

  for (const id of members) {
    const player = analysis?.players[id]

    if (
      player &&
      player.count >= performanceTierRules.minimum &&
      Number.isFinite(player.akariScore.total)
    ) {
      scores.push(player.akariScore.total)
    }
  }

  return scores
}

export function getPerformanceTier(score: number, count: number, teamScores: number[] = []) {
  if (count < performanceTierRules.minimum || !Number.isFinite(score)) {
    return null
  }

  if (teamScores.length >= 3) {
    // Compare displayed scores. A tie spanning a tier boundary stays in the middle.
    const points = Number(score.toFixed(2))
    const scores = teamScores.map((value) => Number(value.toFixed(2)))
    const cutoff = Math.round(scores.length / 3)

    if (scores.filter((value) => value >= points).length <= cutoff) {
      return 'high'
    }

    if (scores.filter((value) => value <= points).length <= cutoff) {
      return 'low'
    }

    return 'middle'
  }

  if (score >= performanceTierRules.high) {
    return 'high'
  }

  return score < performanceTierRules.low ? 'low' : 'middle'
}
