import type {
  MetricsSummary,
  Platform,
  PlatformAccount,
  Post,
  ReviewReport,
  Topic,
} from '../types'
import { PRESET_ACCOUNTS } from '../mock/accounts'
import { BASE_METRICS, REVIEW_CONCLUSION } from '../mock/metrics'
import { DEFAULT_TOPICS, TOPIC_TEMPLATES } from '../mock/topics'
import { POST_TEMPLATES } from '../mock/posts'
import { TRENDS } from '../mock/trends'

export interface DemoState {
  knowledgeReady: boolean
  uploadProgress: number
  selectedTrendIds: string[]
  topics: Topic[]
  posts: Post[]
  accounts: PlatformAccount[]
  review: ReviewReport | null
  metrics: MetricsSummary
}

export type DemoAction =
  | { type: 'RESET' }
  | { type: 'START_UPLOAD' }
  | { type: 'SET_UPLOAD_PROGRESS'; progress: number }
  | { type: 'FINISH_UPLOAD' }
  | { type: 'TOGGLE_TREND'; id: string }
  | { type: 'GENERATE_TOPICS' }
  | { type: 'GENERATE_POSTS' }
  | { type: 'FIX_COMPLIANCE'; postId: string }
  | {
      type: 'UPDATE_POST'
      postId: string
      patch: Partial<
        Pick<Post, 'title' | 'body' | 'hashtags' | 'script' | 'complianceScore' | 'complianceIssues'>
      >
    }
  | { type: 'SCHEDULE_POST'; postId: string; dayIndex: number }
  | { type: 'PUBLISH_POST'; postId: string; accountId: string }
  | { type: 'GENERATE_REVIEW' }
  | { type: 'ADD_ACCOUNT'; account: PlatformAccount }
  | { type: 'UPDATE_ACCOUNT'; account: PlatformAccount }
  | { type: 'DELETE_ACCOUNT'; id: string }

export function createInitialState(): DemoState {
  return {
    knowledgeReady: true,
    uploadProgress: 0,
    selectedTrendIds: [],
    topics: [],
    posts: [],
    accounts: structuredClone(PRESET_ACCOUNTS),
    review: null,
    metrics: structuredClone(BASE_METRICS),
  }
}

function clonePost(post: Post, topicId: string): Post {
  return {
    ...structuredClone(post),
    topicId,
    status: 'draft',
  }
}

function bumpMetrics(metrics: MetricsSummary): MetricsSummary {
  return {
    ...metrics,
    impressions: metrics.impressions + 1200,
    reads: metrics.reads + 480,
    engagement: metrics.engagement + 36,
    followers: metrics.followers + 8,
    leads: metrics.leads + 3,
    byPlatform: metrics.byPlatform.map((row) => ({
      ...row,
      reads: row.reads + 40,
      leads: row.leads + 1,
    })),
  }
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case 'RESET':
      return createInitialState()

    case 'START_UPLOAD':
      return { ...state, uploadProgress: 0, knowledgeReady: false }

    case 'SET_UPLOAD_PROGRESS':
      return { ...state, uploadProgress: action.progress }

    case 'FINISH_UPLOAD':
      return { ...state, uploadProgress: 100, knowledgeReady: true }

    case 'TOGGLE_TREND': {
      const exists = state.selectedTrendIds.includes(action.id)
      if (exists) {
        return {
          ...state,
          selectedTrendIds: state.selectedTrendIds.filter((id) => id !== action.id),
        }
      }
      if (state.selectedTrendIds.length >= 3) {
        return state
      }
      return {
        ...state,
        selectedTrendIds: [...state.selectedTrendIds, action.id],
      }
    }

    case 'GENERATE_TOPICS': {
      if (state.selectedTrendIds.length === 0) {
        return { ...state, topics: structuredClone(DEFAULT_TOPICS) }
      }
      const topics = state.selectedTrendIds.flatMap((id) => {
        const templated = TOPIC_TEMPLATES[id]
        if (templated?.length) return structuredClone(templated)
        const trend = TRENDS.find((t) => t.id === id)
        if (!trend) return []
        const fallback: Topic = {
          id: `topic-auto-${id}`,
          trendId: id,
          title: trend.title,
          angle: `借势「${trend.keywords.slice(0, 2).join('、')}」切入 WPS AI 智能文档卖点`,
          matchScore: trend.matchScore,
          targetPlatforms: ['wechat', 'xiaohongshu', 'douyin'] as Platform[],
        }
        return [fallback]
      })
      return { ...state, topics }
    }

    case 'GENERATE_POSTS': {
      const topicId =
        state.topics[0]?.id ?? DEFAULT_TOPICS[0]?.id ?? 'topic-ai-write-1'
      const posts = POST_TEMPLATES.map((p) => clonePost(p, topicId))
      return { ...state, posts }
    }

    case 'FIX_COMPLIANCE': {
      const posts = state.posts.map((p) => {
        if (p.id !== action.postId) return p
        return {
          ...p,
          body: p.body.replaceAll('最好用', '深受欢迎'),
          complianceIssues: [],
          complianceScore: 96,
        }
      })
      return { ...state, posts }
    }

    case 'UPDATE_POST': {
      const posts = state.posts.map((p) => {
        if (p.id !== action.postId) return p
        const next = { ...p, ...action.patch }
        const plain = `${next.title} ${next.body.replace(/<[^>]+>/g, ' ')}`
        if (plain.includes('最')) {
          const hasIssue = next.complianceIssues.some((i) => i.rule.includes('最'))
          return {
            ...next,
            complianceScore: Math.min(next.complianceScore, 70),
            complianceIssues: hasIssue
              ? next.complianceIssues
              : [
                  ...next.complianceIssues,
                  {
                    rule: '广告法敏感词「最」',
                    suggestion: '改为「深受欢迎」等表述',
                  },
                ],
          }
        }
        const cleared = next.complianceIssues.filter((i) => !i.rule.includes('最'))
        return {
          ...next,
          complianceIssues: cleared,
          complianceScore:
            cleared.length === 0 ? Math.max(next.complianceScore, 90) : next.complianceScore,
        }
      })
      return { ...state, posts }
    }

    case 'SCHEDULE_POST': {
      const posts = state.posts.map((p) =>
        p.id === action.postId
          ? { ...p, status: 'scheduled' as const, dayIndex: action.dayIndex }
          : p,
      )
      return { ...state, posts }
    }

    case 'PUBLISH_POST': {
      const account = state.accounts.find(
        (a) => a.id === action.accountId && a.status === 'active',
      )
      if (!account) return state
      const post = state.posts.find((p) => p.id === action.postId)
      if (!post || post.platform !== account.platform) return state
      const posts = state.posts.map((p) =>
        p.id === action.postId
          ? {
              ...p,
              status: 'published' as const,
              accountId: account.id,
              accountName: account.accountName,
            }
          : p,
      )
      return { ...state, posts }
    }

    case 'ADD_ACCOUNT':
      return { ...state, accounts: [...state.accounts, structuredClone(action.account)] }

    case 'UPDATE_ACCOUNT': {
      const accounts = state.accounts.map((a) =>
        a.id === action.account.id ? structuredClone(action.account) : a,
      )
      return { ...state, accounts }
    }

    case 'DELETE_ACCOUNT':
      return {
        ...state,
        accounts: state.accounts.filter((a) => a.id !== action.id),
      }

    case 'GENERATE_REVIEW': {
      const hasPublished = state.posts.some((p) => p.status === 'published')
      return {
        ...state,
        review: structuredClone(REVIEW_CONCLUSION),
        metrics: hasPublished ? bumpMetrics(state.metrics) : state.metrics,
      }
    }

    default:
      return state
  }
}
