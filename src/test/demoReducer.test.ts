import { describe, it, expect } from 'vitest'
import { createInitialState, demoReducer } from '../store/demoReducer'

describe('demoReducer', () => {
  it('toggles at most 3 trends', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 't1' })
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 't2' })
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 't3' })
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 't4' })
    expect(s.selectedTrendIds).toHaveLength(3)
  })

  it('generate topics from selected trends', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 'trend-ai-write' })
    s = demoReducer(s, { type: 'GENERATE_TOPICS' })
    expect(s.topics.length).toBeGreaterThan(0)
  })

  it('fix compliance removes 最 and raises score', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'GENERATE_POSTS' })
    const bad = s.posts.find((p) => p.complianceScore < 80)!
    expect(bad.body).toContain('最')
    s = demoReducer(s, { type: 'FIX_COMPLIANCE', postId: bad.id })
    const fixed = s.posts.find((p) => p.id === bad.id)!
    expect(fixed.title).not.toContain('最')
    expect(fixed.body).not.toContain('最')
    expect(fixed.complianceScore).toBeGreaterThanOrEqual(90)
  })

  it('reset restores empty topics', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'GENERATE_TOPICS' })
    s = demoReducer(s, { type: 'RESET' })
    expect(s.topics).toEqual([])
    expect(s.posts).toEqual([])
  })
})
