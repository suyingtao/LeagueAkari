import type { OngoingGameProviderValue } from '@renderer-shared/providers/ongoing-game'
import { createInstance } from 'i18next'
import { readFileSync } from 'node:fs'
import { beforeAll, describe, expect, it } from 'vitest'
import { parse } from 'yaml'

import { buildTierMessage } from './message'

const i18n = createInstance()

function locale(path: string) {
  return parse(readFileSync(`src/shared/i18n/zh-CN/${path}.yaml`, 'utf8'))
}

beforeAll(async () => {
  await i18n.init({
    lng: 'zh-CN',
    interpolation: { escapeValue: false },
    resources: {
      'zh-CN': {
        common: locale('common'),
        translation: { ...locale('renderer/player'), ...locale('renderer/ongoing-game') }
      }
    }
  })
})

function fixture() {
  const stats = (total: number, count = 5) => ({ count, akariScore: { total } })

  return {
    selfPuuid: 'self',
    teams: { blue: ['self', 'hidden', 'third', 'new'], red: ['enemy'] },
    champSelectChat: { allies: ['self', '', 'third', 'new'] },
    positionAssignments: { self: { position: 'TOP' }, hidden: { position: 'JUNGLE' } },
    analysis: {
      players: {
        self: stats(3.1),
        hidden: stats(2.9),
        third: stats(2.7),
        new: stats(9, 4),
        enemy: stats(8)
      }
    }
  } as unknown as OngoingGameProviderValue
}

describe('champion select tier chat', () => {
  it('uses only eligible allies, with roles or original slots instead of names', () => {
    const game = fixture()

    expect(buildTierMessage(game, 'blue', i18n.t)).toBe(
      '【队内表现】上路 上等马 / 打野 中等马 / 3楼 下等马'
    )
    expect(buildTierMessage(game, 'red', i18n.t)).toBe('')
  })

  it('keeps the correct slot when a teammate is missing and excludes unverified players', () => {
    const game = fixture()
    game.teams.blue = ['self', 'third', 'enemy']

    expect(buildTierMessage(game, 'blue', i18n.t)).toBe('【队内表现】上路 中等马 / 3楼 中等马')
  })

  it('allows copying without chat but needs analysis', () => {
    const game = fixture()

    expect(buildTierMessage({ ...game, champSelectChat: null }, 'blue', i18n.t)).toContain(
      '上路 上等马'
    )
    expect(buildTierMessage({ ...game, analysis: null }, 'blue', i18n.t)).toBe('')
  })
})
