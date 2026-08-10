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

  it('starts with preset accounts and restores them on reset', () => {
    let s = createInitialState()
    expect(s.accounts.length).toBe(6)
    s = demoReducer(s, { type: 'DELETE_ACCOUNT', id: 'acc-wechat' })
    expect(s.accounts.find((a) => a.id === 'acc-wechat')).toBeUndefined()
    s = demoReducer(s, { type: 'RESET' })
    expect(s.accounts.find((a) => a.id === 'acc-wechat')).toBeTruthy()
  })

  it('publish requires matching active account', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'GENERATE_POSTS' })
    const wechat = s.posts.find((p) => p.platform === 'wechat')!
    s = demoReducer(s, { type: 'PUBLISH_POST', postId: wechat.id, accountId: 'missing' })
    expect(s.posts.find((p) => p.id === wechat.id)!.status).toBe('draft')
    s = demoReducer(s, {
      type: 'PUBLISH_POST',
      postId: wechat.id,
      accountId: 'acc-wechat',
    })
    const published = s.posts.find((p) => p.id === wechat.id)!
    expect(published.status).toBe('published')
    expect(published.accountName).toBe('WPS办公助手')
  })

  it('updates post title and body from edit console', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'GENERATE_POSTS' })
    const wechat = s.posts.find((p) => p.platform === 'wechat')!
    s = demoReducer(s, {
      type: 'UPDATE_POST',
      postId: wechat.id,
      patch: {
        title: '改写后的标题',
        body: '<p>深受欢迎的办公助手正文</p>',
      },
    })
    const updated = s.posts.find((p) => p.id === wechat.id)!
    expect(updated.title).toBe('改写后的标题')
    expect(updated.body).toContain('深受欢迎')
    expect(updated.complianceScore).toBeGreaterThanOrEqual(90)
  })
})
