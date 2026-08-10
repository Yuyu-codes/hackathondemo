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
  type: 'doc' | 'ppt' | 'text'
  sizeLabel: string
}

export interface FactRow {
  field: string
  value: string
}

export type TrendBoard = 'overall' | 'platform' | 'industry'

export interface TrendItem {
  id: string
  /** 所属榜单，可同时出现在多个榜 */
  boards: TrendBoard[]
  platform: string
  /** 平台榜筛选用；总榜/行业榜可省略 */
  platformKey?: Platform | 'general'
  title: string
  heat: number
  matchScore: number
  keywords: string[]
  rank: number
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
  accountId?: string
  accountName?: string
}

export type AccountStatus = 'active' | 'disabled'

export interface PlatformAccount {
  id: string
  platform: Platform
  platformLabel: string
  accountName: string
  password: string
  followers: number
  note?: string
  status: AccountStatus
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
