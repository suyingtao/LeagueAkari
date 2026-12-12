import {
  AkariScorePopoverContent,
  getPerformanceTier,
  performanceTierRules
} from '@renderer-shared/components/akari-score'

import type { PlayerCardTagDefinition } from '../types'

const TAG_CLASS = 'rounded-xs bg-[#b81b86] px-1 py-0.5 text-[11px] leading-[11px] text-white'

export const AKARI_SCORE_TAG: PlayerCardTagDefinition = {
  id: 'akari-score',
  render: (ctx) => {
    const analysis = ctx.analysis

    if (!ctx.settings.showAkariScoreTag || !analysis) {
      return null
    }

    return {
      label: <div class={TAG_CLASS}>Akari {analysis.akariScore.total.toFixed(2)}</div>,
      popover: {
        content: (
          <div class="w-64">
            <AkariScorePopoverContent score={analysis.akariScore} totalPrecision={3} />
            <div class="text-la-fg/55 mt-2 text-xs leading-4">
              {ctx.t('ongoingGame.playerCard.akariScorePopoverDescription')}
            </div>
          </div>
        )
      }
    }
  }
}

const tierColors = {
  high: 'bg-emerald-700',
  middle: 'bg-slate-600',
  low: 'bg-red-700'
}

export const PERFORMANCE_TIER_TAG: PlayerCardTagDefinition = {
  id: 'performance-tier',
  render: (ctx) => {
    const { analysis } = ctx

    if (!ctx.settings.showPerformanceTierTag || !analysis) {
      return null
    }

    const tier = getPerformanceTier(analysis.akariScore.total, analysis.count, ctx.teamScores)

    if (!tier) {
      return null
    }

    return {
      label: (
        <div
          class={['rounded-xs px-1 py-0.5 text-[11px] leading-[11px] text-white', tierColors[tier]]}
        >
          {ctx.t(`akariScore.tier.${tier}`)}
        </div>
      ),
      popover: {
        content: (
          <div class="w-64">
            <AkariScorePopoverContent score={analysis.akariScore} totalPrecision={3} />
            <div class="text-la-fg/75 mt-2 text-xs leading-4">
              {ctx.t(
                (ctx.teamScores?.length ?? 0) >= 3
                  ? 'akariScore.tier.relative'
                  : 'akariScore.tier.description',
                {
                  ...performanceTierRules,
                  count: analysis.count
                }
              )}
            </div>
          </div>
        )
      }
    }
  }
}
