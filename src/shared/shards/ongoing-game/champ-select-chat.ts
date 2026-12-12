import type { Conversation } from '@shared/types/league-client/chat'

export function findChampSelectChannel(conversations: Conversation[], room?: string) {
  const channels = conversations.filter((c) => c.type === 'championSelect' && c.id)

  if (!room) {
    return channels.length === 1 ? channels[0] : null
  }

  return (
    conversations.find((c) => c.id === room) ??
    channels.find((c) => c.id.split('@')[0] === room.split('@')[0]) ??
    null
  )
}
