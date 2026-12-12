import { useInstance } from '@renderer-shared/shards'
import { useAppCommonStore } from '@renderer-shared/shards/app-common/store'
import { LeagueClientRenderer } from '@renderer-shared/shards/league-client'
import { useLeagueClientStore } from '@renderer-shared/shards/league-client/store'
import { OngoingGameRenderer } from '@renderer-shared/shards/ongoing-game'
import { useOngoingGameStore } from '@renderer-shared/shards/ongoing-game/store'

import type { OngoingGameProviderValue } from './types'

export function createAkariOngoingGameProvider(): OngoingGameProviderValue {
  const appCommon = useAppCommonStore()
  const leagueClient = useLeagueClientStore()
  const client = useInstance(LeagueClientRenderer)
  const ongoingGame = useOngoingGameStore()
  const ongoingGameRenderer = useInstance(OngoingGameRenderer)

  return {
    get settings() {
      return ongoingGame.settings
    },
    get queryStage() {
      return ongoingGame.queryStage
    },
    get draft() {
      return ongoingGame.draft
    },
    get teams() {
      return ongoingGame.teams
    },
    get championSelections() {
      return ongoingGame.championSelections
    },
    get positionAssignments() {
      return ongoingGame.positionAssignments
    },
    get mergedPremadeTeamMap() {
      return ongoingGame.mergedPremadeTeamMap
    },
    get analysis() {
      return ongoingGame.analysis
    },
    get summoner() {
      return ongoingGame.summoner
    },
    get rankedStats() {
      return ongoingGame.rankedStats
    },
    get championMastery() {
      return ongoingGame.championMastery
    },
    get savedInfo() {
      return ongoingGame.savedInfo
    },
    get cachedGames() {
      return ongoingGame.cachedGames
    },
    get gameDetails() {
      return ongoingGame.gameDetails
    },
    get matchHistory() {
      return ongoingGame.matchHistory
    },
    get matchHistoryLoadingState() {
      return ongoingGame.matchHistoryLoadingState
    },
    get spells() {
      return ongoingGame.additional.spells
    },
    get isConnected() {
      return leagueClient.isConnected
    },
    get isSpectating() {
      return Boolean(leagueClient.champSelect.session?.isSpectating)
    },
    get streamerMode() {
      return appCommon.settings.streamerMode
    },
    get selfPuuid() {
      return leagueClient.summoner.me?.puuid ?? null
    },
    get champSelectChat() {
      const session = leagueClient.champSelect.session
      const stage = ongoingGame.queryStage

      if (
        !leagueClient.isConnected ||
        !session ||
        session.isSpectating ||
        ongoingGame.draft ||
        stage.phase !== 'champ-select'
      ) {
        return null
      }

      const room = session.chatDetails?.multiUserChatId
      const gameId = session.gameId
      const stageId = stage.gameInfo.gameId

      return {
        id: JSON.stringify([stageId, gameId, room]),
        allies: session.myTeam.map((member) => member.puuid),
        send: async (text: string) => {
          // The event cache only accepts IDs containing "lol-champ-select".
          // Resolve the live room on demand instead of assuming that naming convention.
          const [{ data: live }, { data: conversations }] = await Promise.all([
            client.api.champSelect.getSession(),
            client.api.chat.getConversations()
          ])
          const current = ongoingGame.queryStage
          const liveRoom = live.chatDetails?.multiUserChatId

          if (
            !leagueClient.isConnected ||
            ongoingGame.draft ||
            current.phase !== 'champ-select' ||
            current.gameInfo.gameId !== stageId ||
            live.isSpectating ||
            (gameId && live.gameId && live.gameId !== gameId) ||
            (room && liveRoom !== room) ||
            !leagueClient.champSelect.session ||
            leagueClient.champSelect.session.isSpectating ||
            leagueClient.champSelect.session.gameId !== gameId ||
            leagueClient.champSelect.session.chatDetails?.multiUserChatId !== room ||
            (leagueClient.gameflow.session?.phase ?? leagueClient.gameflow.phase) !== 'ChampSelect'
          ) {
            return false
          }

          const channels = conversations.filter((c) => c.type === 'championSelect' && c.id)
          const channel = liveRoom
            ? (conversations.find((c) => c.id === liveRoom) ??
              channels.find((c) => c.id.split('@')[0] === liveRoom.split('@')[0]))
            : channels.length === 1
              ? channels[0]
              : null

          if (!channel) {
            return false
          }

          await client.api.chat.chatSend(channel.id, text)
          return true
        }
      }
    },
    reloadPlayer(puuid, options) {
      ongoingGameRenderer.reloadPlayer(puuid, options)
    }
  }
}
