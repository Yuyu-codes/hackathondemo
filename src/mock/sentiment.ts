import type { Platform } from '../types'

export type SentimentLabel = 'positive' | 'neutral' | 'negative'

export interface SentimentComment {
  id: string
  accountId: string
  content: string
  sentiment: SentimentLabel
  score: number
  author: string
  publishedAt: string
  aiSummary: string
}

export interface SentimentKeyword {
  word: string
  weight: number
  sentiment: SentimentLabel
}

export interface AccountSentimentOverview {
  accountId: string
  positive: number
  neutral: number
  negative: number
  total: number
  negativeRate: number
}

export interface SentimentReport {
  accountId: string
  fetchedAt: string
  overview: { positive: number; neutral: number; negative: number; total: number }
  keywords: SentimentKeyword[]
  comments: SentimentComment[]
  aiInsight: string
}

const COMMENT_POOL: Omit<SentimentComment, 'id' | 'accountId'>[] = [
  {
    content: '这个 AI 文档真的能省时间，周报终于不用熬夜了',
    sentiment: 'positive',
    score: 0.92,
    author: '效率控小王',
    publishedAt: '2026-08-09 21:14',
    aiSummary: '认可效率提升，可作为产品种草素材。',
  },
  {
    content: '界面还行，就是生成有时候会跑题，要多改两遍',
    sentiment: 'neutral',
    score: 0.55,
    author: '产品观察者',
    publishedAt: '2026-08-09 18:02',
    aiSummary: '中性反馈：可用性认可，生成质量需优化。',
  },
  {
    content: '又在吹最强 AI？广告味太重了吧',
    sentiment: 'negative',
    score: 0.18,
    author: '冷静的路人',
    publishedAt: '2026-08-09 16:40',
    aiSummary: '反感夸张宣传，建议弱化绝对化表述、加强合规。',
  },
  {
    content: '和同事协作比以前顺多了，版本也不乱了',
    sentiment: 'positive',
    score: 0.88,
    author: '市场部阿琳',
    publishedAt: '2026-08-08 11:20',
    aiSummary: '协作与版本管理被点赞，可强化该卖点。',
  },
  {
    content: '想问下企业版怎么开通？有没有对接 CRM？',
    sentiment: 'neutral',
    score: 0.5,
    author: '采购小张',
    publishedAt: '2026-08-08 09:55',
    aiSummary: '咨询类线索，可引导至表单/销售跟进。',
  },
  {
    content: '导出老是失败，客服也没回，体验很差',
    sentiment: 'negative',
    score: 0.12,
    author: '打工人阿强',
    publishedAt: '2026-08-07 22:31',
    aiSummary: '功能故障 + 服务响应差，需优先安抚与排查。',
  },
  {
    content: '小红书那篇笔记写得很实在，已收藏',
    sentiment: 'positive',
    score: 0.9,
    author: '笔记控',
    publishedAt: '2026-08-07 14:08',
    aiSummary: '内容种草有效，建议加大同类笔记投放。',
  },
  {
    content: '价格能不能再透明一点？看了半天没弄懂套餐',
    sentiment: 'neutral',
    score: 0.48,
    author: '比价党',
    publishedAt: '2026-08-06 19:44',
    aiSummary: '套餐说明不清，建议优化定价页与评论区置顶答疑。',
  },
  {
    content: '感觉就是套壳大模型，没什么新意',
    sentiment: 'negative',
    score: 0.22,
    author: '硬核评测',
    publishedAt: '2026-08-06 10:12',
    aiSummary: '质疑差异化，需强调事实表/合规/矩阵一体化价值。',
  },
  {
    content: '矩阵一键生成太香了，一个人也能管六个号',
    sentiment: 'positive',
    score: 0.94,
    author: '运营小杨',
    publishedAt: '2026-08-05 20:05',
    aiSummary: '核心场景共鸣强，适合作为主推用户证言。',
  },
]

const KEYWORD_POOL: SentimentKeyword[] = [
  { word: '效率', weight: 92, sentiment: 'positive' },
  { word: 'AI文档', weight: 88, sentiment: 'positive' },
  { word: '协作', weight: 76, sentiment: 'positive' },
  { word: '生成跑题', weight: 64, sentiment: 'negative' },
  { word: '广告味', weight: 58, sentiment: 'negative' },
  { word: '套餐', weight: 52, sentiment: 'neutral' },
  { word: '导出失败', weight: 48, sentiment: 'negative' },
  { word: '种草', weight: 45, sentiment: 'positive' },
  { word: '客服', weight: 40, sentiment: 'negative' },
  { word: '矩阵', weight: 70, sentiment: 'positive' },
]

function hashSeed(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return h || 1
}

function pickComments(accountId: string, count: number): SentimentComment[] {
  const seed = hashSeed(accountId)
  const result: SentimentComment[] = []
  for (let i = 0; i < count; i++) {
    const base = COMMENT_POOL[(seed + i * 3) % COMMENT_POOL.length]
    result.push({
      ...base,
      id: `cmt-${accountId}-${i}`,
      accountId,
      score: Math.min(0.98, Math.max(0.05, base.score + ((seed >> (i % 8)) % 7) / 100 - 0.03)),
    })
  }
  return result
}

function buildOverview(comments: SentimentComment[]) {
  const positive = comments.filter((c) => c.sentiment === 'positive').length
  const neutral = comments.filter((c) => c.sentiment === 'neutral').length
  const negative = comments.filter((c) => c.sentiment === 'negative').length
  const total = comments.length
  return { positive, neutral, negative, total }
}

export function buildSentimentReport(accountId: string, platformLabel: string): SentimentReport {
  const seed = hashSeed(accountId)
  const count = 6 + (seed % 4)
  const comments = pickComments(accountId, count)
  const overview = buildOverview(comments)
  const keywords = KEYWORD_POOL.map((k, i) => ({
    ...k,
    weight: Math.max(20, k.weight - ((seed + i * 11) % 25)),
  })).sort((a, b) => b.weight - a.weight)

  const negRate = overview.total ? overview.negative / overview.total : 0
  const aiInsight =
    negRate >= 0.35
      ? `「${platformLabel}」近几日负面偏高（约 ${Math.round(negRate * 100)}%），集中在夸大宣传与功能故障。建议：立即回复故障类评论，矩阵文案过一遍合规哨兵，并置顶效率向好评。`
      : negRate >= 0.2
        ? `「${platformLabel}」情绪整体平稳，负面多为产品细节吐槽。建议：沉淀 FAQ 回复模板，把「协作/矩阵」正向评论做成二次传播素材。`
        : `「${platformLabel}」正面反馈占主导，用户认可效率与矩阵能力。建议：加大同类口碑内容投放，并跟进咨询类评论转化线索。`

  return {
    accountId,
    fetchedAt: new Date().toLocaleString('zh-CN', { hour12: false }),
    overview,
    keywords,
    comments,
    aiInsight,
  }
}

export function buildAccountSentimentCompare(
  accounts: { id: string; accountName: string; platformLabel: string; platform: Platform }[],
): AccountSentimentOverview[] {
  return accounts.map((a) => {
    const report = buildSentimentReport(a.id, a.platformLabel)
    const { positive, neutral, negative, total } = report.overview
    return {
      accountId: a.id,
      positive,
      neutral,
      negative,
      total,
      negativeRate: total ? negative / total : 0,
    }
  })
}

export const SENTIMENT_LABEL_TEXT: Record<SentimentLabel, string> = {
  positive: '正面',
  neutral: '中性',
  negative: '负面',
}
