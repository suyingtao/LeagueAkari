import { expect, it } from 'vitest'

import { getPerformanceTier } from './performance-tier'

it('ranks a low-scoring team and keeps tied scores together', () => {
  const scores = [2.16, 2.71, 2.72, 2.87, 2.97]

  expect(scores.map((score) => getPerformanceTier(score, 5, scores))).toEqual([
    'low',
    'low',
    'middle',
    'high',
    'high'
  ])
  expect(getPerformanceTier(2.7, 5, [2.7, 2.7, 2.7])).toBe('middle')
  expect(getPerformanceTier(2.7, 4, scores)).toBeNull()
})
