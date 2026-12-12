import { expect, it, vi } from 'vitest'

import { createAkariOngoingGameProvider } from './akari'

const { client, game, chatSend } = vi.hoisted(() => ({
  client: {
    isConnected: true,
    gameflow: { phase: 'ChampSelect' },
    champSelect: { session: { gameId: 12, isSpectating: false, myTeam: [{ puuid: 'self' }] } },
    chat: { conversations: { championSelect: { id: 'selection' }, customGame: { id: 'custom' } } }
  },
  game: { queryStage: { phase: 'champ-select', gameInfo: { gameId: 12 } }, draft: null },
  chatSend: vi.fn()
}))

vi.mock('@renderer-shared/shards', () => ({
  useInstance: () => ({ api: { chat: { chatSend } } })
}))
vi.mock('@renderer-shared/shards/league-client', () => ({ LeagueClientRenderer: {} }))
vi.mock('@renderer-shared/shards/ongoing-game', () => ({ OngoingGameRenderer: {} }))
vi.mock('@renderer-shared/shards/app-common/store', () => ({ useAppCommonStore: () => ({}) }))
vi.mock('@renderer-shared/shards/league-client/store', () => ({
  useLeagueClientStore: () => client
}))
vi.mock('@renderer-shared/shards/ongoing-game/store', () => ({ useOngoingGameStore: () => game }))

it('targets only active champion select chat and blocks stale or spectator sessions', async () => {
  const provider = createAkariOngoingGameProvider()
  const chat = provider.champSelectChat

  expect(chatSend).not.toHaveBeenCalled()
  await chat!.send('上路 上等马')
  expect(chatSend).toHaveBeenCalledExactlyOnceWith('selection', '上路 上等马')

  client.champSelect.session.isSpectating = true
  expect(provider.champSelectChat).toBeNull()

  client.champSelect.session.isSpectating = false
  game.queryStage.gameInfo.gameId++
  expect(provider.champSelectChat).toBeNull()

  game.queryStage.gameInfo.gameId--
  client.gameflow.phase = 'InProgress'
  expect(provider.champSelectChat).toBeNull()
})
