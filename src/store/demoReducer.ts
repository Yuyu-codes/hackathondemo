import type { MetricsSummary, Post, ReviewReport, Topic } from '../types'
import { BASE_METRICS, REVIEW_CONCLUSION } from '../mock/metrics'
import { DEFAULT_TOPICS, TOPIC_TEMPLATES } from '../mock/topics'
import { POST_TEMPLATES } from '../mock/posts'

export interface DemoState {
  knowledgeReady: boolean
  uploadProgress: number
  selectedTrendIds: string[]
  topics: Topic[]
  posts: Post[]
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
  | { type: 'SCHEDULE_POST'; postId: string; dayIndex: number }
  | { type: 'PUBLISH_POST'; postId: string }
  | { type: 'GENERATE_REVIEW' }

export function createInitialState(): DemoState {
  return {
    knowledgeReady: true,
    uploadProgress: 0,
    selectedTrendIds: [],
    topics: [],
    posts: [],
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
      const topics = state.selectedTrendIds.flatMap(
        (id) => structuredClone(TOPIC_TEMPLATES[id] ?? []),
      )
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
          title: p.title.replaceAll('最', '深受欢迎的'),
          body: p.body.replaceAll('最', '深受欢迎的'),
          complianceIssues: [],
          complianceScore: 96,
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
      const posts = state.posts.map((p) =>
        p.id === action.postId ? { ...p, status: 'published' as const } : p,
      )
      return { ...state, posts }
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
