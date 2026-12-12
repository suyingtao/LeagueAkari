import { expect, it, vi } from 'vitest'

import { createAkariOngoingGameProvider } from './akari'

const { client, game, chatSend, getConversations, getSession } = vi.hoisted(() => ({
  client: {
    isConnected: true,
    gameflow: { phase: 'ChampSelect' },
    champSelect: { session: { gameId: 12, isSpectating: false, myTeam: [{ puuid: 'self' }] } },
    chat: { conversations: { championSelect: { id: 'selection' }, customGame: { id: 'custom' } } }
  },
  game: { queryStage: { phase: 'champ-select', gameInfo: { gameId: 12 } }, draft: null },
  getConversations: vi.fn(),
  getSession: vi.fn(),
  chatSend: vi.fn()
}))

vi.mock('@renderer-shared/shards', () => ({
  useInstance: () => ({
    api: { chat: { chatSend, getConversations }, champSelect: { getSession } }
  })
}))
vi.mock('@renderer-shared/shards/league-client', () => ({ LeagueClientRenderer: {} }))
vi.mock('@renderer-shared/shards/ongoing-game', () => ({ OngoingGameRenderer: {} }))
vi.mock('@renderer-shared/shards/app-common/store', () => ({ useAppCommonStore: () => ({}) }))
vi.mock('@renderer-shared/shards/league-client/store', () => ({
  useLeagueClientStore: () => client
}))
vi.mock('@renderer-shared/shards/ongoing-game/store', () => ({ useOngoingGameStore: () => game }))

it('finds the live selection channel without relying on cached chat or identical gameflow IDs', async () => {
  const provider = createAkariOngoingGameProvider()
  game.queryStage.gameInfo.gameId = 0
  const chat = provider.champSelectChat!
  getSession.mockResolvedValue({ data: { gameId: 12, chatDetails: { multiUserChatId: 'room' } } })
  getConversations.mockResolvedValue({
    data: [
      { type: 'customGame', id: 'custom' },
      { type: 'championSelect', id: 'old' },
      { type: 'championSelect', id: 'room@server' }
    ]
  })

  expect(chatSend).not.toHaveBeenCalled()
  expect(await chat.send('上路 上等马')).toBe(true)
  expect(chatSend).toHaveBeenCalledExactlyOnceWith('room@server', '上路 上等马')

  getConversations.mockResolvedValue({ data: [{ type: 'championSelect', id: 'old' }] })
  expect(await chat.send('stale')).toBe(false)

  getSession.mockResolvedValue({ data: { gameId: 12 } })
  expect(await chat.send('fallback')).toBe(true)

  client.champSelect.session.isSpectating = true
  expect(provider.champSelectChat).toBeNull()
  client.champSelect.session.isSpectating = false

  game.queryStage.gameInfo.gameId++
  expect(await chat.send('next')).toBe(false)

  game.queryStage.gameInfo.gameId--
  client.gameflow.phase = 'InProgress'
  expect(await chat.send('late')).toBe(false)
  expect(chatSend).toHaveBeenCalledTimes(2)
})
