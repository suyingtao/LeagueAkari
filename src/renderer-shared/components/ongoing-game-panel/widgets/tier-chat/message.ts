import { getPerformanceTier } from '@renderer-shared/components/akari-score/performance-tier'
import type { OngoingGameProviderValue } from '@renderer-shared/providers/ongoing-game'
import { EMPTY_PUUID } from '@shared/constants/common'
import type { TFunction } from 'i18next'

export function buildTierMessage(game: OngoingGameProviderValue, team: string, t: TFunction) {
  const chat = game.champSelectChat
  const members = game.teams[team]
  const self = game.selfPuuid

  if (!chat || !self || !members?.includes(self) || !chat.allies.includes(self)) {
    return ''
  }

  // Only use team order for hidden slots when every ally is represented in the original order.
  const complete =
    team !== 'TEAM-ALL' &&
    members.length === chat.allies.length &&
    chat.allies.every((id, index) => !id || id === EMPTY_PUUID || members[index] === id)
  const entries: string[] = []

  for (const [index, id] of members.entries()) {
    const slot = complete ? index : chat.allies.indexOf(id)
    const stats = game.analysis?.players[id]

    if (slot < 0 || !stats) {
      continue
    }

    const tier = getPerformanceTier(stats.akariScore.total, stats.count)

    if (!tier) {
      continue
    }

    const position = game.positionAssignments[id]?.position
    const floor = t('ongoingGame.tierChat.slot', { slot: slot + 1 })
    const label =
      position && position !== 'ALL'
        ? t(`positions.${position}`, { ns: 'common', defaultValue: floor })
        : floor

    entries.push(`${label} ${t(`akariScore.tier.${tier}`)}`)
  }

  return entries.length ? t('ongoingGame.tierChat.summary', { entries: entries.join(' / ') }) : ''
}
