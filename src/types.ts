export type Platform =
  | 'wechat'
  | 'douyin'
  | 'xiaohongshu'
  | 'weibo'
  | 'zhihu'
  | 'industry'

export type PostStatus = 'draft' | 'scheduled' | 'published'

export interface Product {
  id: string
  name: string
  tagline: string
}

export interface Asset {
  id: string
  name: string
  type: 'doc' | 'ppt'
  sizeLabel: string
}

export interface FactRow {
  field: string
  value: string
}

export interface TrendItem {
  id: string
  platform: string
  title: string
  heat: number
  matchScore: number
  keywords: string[]
}

export interface Topic {
  id: string
  trendId: string
  title: string
  angle: string
  matchScore: number
  targetPlatforms: Platform[]
}

export interface Post {
  id: string
  topicId: string
  platform: Platform
  platformLabel: string
  postType: 'article' | 'video' | 'note' | 'micro' | 'deep' | 'industry'
  title: string
  body: string
  script?: { hook: string; shots: { scene: string; line: string; duration: string }[] }
  hashtags?: string[]
  status: PostStatus
  complianceScore: number
  complianceIssues: { rule: string; suggestion: string }[]
  publishAt?: string
  dayIndex?: number // 0-6 for calendar week
}

export interface MetricsSummary {
  impressions: number
  reads: number
  engagement: number
  followers: number
  leads: number
  byPlatform: { platform: Platform; label: string; reads: number; leads: number; roiScore: number }[]
}

export interface ReviewReport {
  conclusions: string[]
  nextWeekFocus: string
}
