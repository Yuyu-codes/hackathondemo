import type { Platform, Post } from '../types'

export interface AccountPostMetric {
  id: string
  title: string
  publishedAt: string
  reads: number
  likes: number
  comments: number
  shares: number
  status: 'published' | 'scheduled'
  fromDemo?: boolean
}

export interface AccountDashboardData {
  impressions: number
  reads: number
  engagement: number
  followersGain: number
  leads: number
  weekly: { day: string; impressions: number; reads: number; engagement: number }[]
  posts: AccountPostMetric[]
  interactionMix: { name: string; value: number }[]
}

const DAY_LABELS = ['周一', '周二', '周三', '周四', '周五', '周六', '周日'] as const

const PRESET_POSTS: Record<string, Omit<AccountPostMetric, 'fromDemo'>[]> = {
  'acc-wechat': [
    {
      id: 'ap-wx-1',
      title: 'WPS AI 智能文档：把周报从「写半天」变成「改十分钟」',
      publishedAt: '2026-08-04',
      reads: 8600,
      likes: 420,
      comments: 86,
      shares: 120,
      status: 'published',
    },
    {
      id: 'ap-wx-2',
      title: '市场部一人多号：内容矩阵怎么排期不翻车',
      publishedAt: '2026-08-06',
      reads: 5400,
      likes: 280,
      comments: 52,
      shares: 74,
      status: 'published',
    },
    {
      id: 'ap-wx-3',
      title: '从产品资料到全平台文案：一次上传的宣发闭环',
      publishedAt: '2026-08-08',
      reads: 3200,
      likes: 160,
      comments: 31,
      shares: 45,
      status: 'published',
    },
  ],
  'acc-douyin': [
    {
      id: 'ap-dy-1',
      title: '3 秒钩子：老板要 12 条内容，我怎么半天交卷',
      publishedAt: '2026-08-05',
      reads: 15200,
      likes: 2100,
      comments: 340,
      shares: 580,
      status: 'published',
    },
    {
      id: 'ap-dy-2',
      title: '口播脚本拆解：AI 写完还要过合规哨兵',
      publishedAt: '2026-08-07',
      reads: 9800,
      likes: 1320,
      comments: 210,
      shares: 360,
      status: 'published',
    },
  ],
  'acc-xhs': [
    {
      id: 'ap-xhs-1',
      title: '打工人下班后的文档救命包｜WPS AI 实测',
      publishedAt: '2026-08-03',
      reads: 18600,
      likes: 3200,
      comments: 410,
      shares: 890,
      status: 'published',
    },
    {
      id: 'ap-xhs-2',
      title: '小红书图文 ROI 为什么总是最高？',
      publishedAt: '2026-08-06',
      reads: 12400,
      likes: 2100,
      comments: 280,
      shares: 620,
      status: 'published',
    },
    {
      id: 'ap-xhs-3',
      title: '无纸化办公不是口号，是选题池',
      publishedAt: '2026-08-08',
      reads: 7600,
      likes: 980,
      comments: 120,
      shares: 240,
      status: 'published',
    },
  ],
  'acc-weibo': [
    {
      id: 'ap-wb-1',
      title: '#AI办公# 一份资料进，全平台矩阵出',
      publishedAt: '2026-08-05',
      reads: 4200,
      likes: 560,
      comments: 90,
      shares: 210,
      status: 'published',
    },
    {
      id: 'ap-wb-2',
      title: '周末复盘：哪条话题词带了留资？',
      publishedAt: '2026-08-07',
      reads: 3100,
      likes: 380,
      comments: 64,
      shares: 150,
      status: 'published',
    },
  ],
  'acc-zhihu': [
    {
      id: 'ap-zh-1',
      title: '中小企业新媒体四大痛点，一体化矩阵怎么解？',
      publishedAt: '2026-08-04',
      reads: 2800,
      likes: 210,
      comments: 48,
      shares: 66,
      status: 'published',
    },
    {
      id: 'ap-zh-2',
      title: '事实表如何拦住 AI 编造产品参数',
      publishedAt: '2026-08-08',
      reads: 1900,
      likes: 150,
      comments: 36,
      shares: 42,
      status: 'published',
    },
  ],
  'acc-industry': [
    {
      id: 'ap-ind-1',
      title: '行业观察：协同之外，市场部还需要「增长工作台」',
      publishedAt: '2026-08-05',
      reads: 1200,
      likes: 68,
      comments: 14,
      shares: 22,
      status: 'published',
    },
    {
      id: 'ap-ind-2',
      title: '从 UGC 到 RGC：社媒宣发的下一站',
      publishedAt: '2026-08-07',
      reads: 980,
      likes: 52,
      comments: 11,
      shares: 18,
      status: 'published',
    },
  ],
}

function hashSeed(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0
  return h || 1
}

function buildWeekly(seed: number, readsTotal: number) {
  const base = Math.max(80, Math.round(readsTotal / 7))
  return DAY_LABELS.map((day, i) => {
    const wobble = ((seed >> (i % 8)) & 7) / 10 + 0.7
    const reads = Math.round(base * wobble)
    return {
      day,
      reads,
      impressions: Math.round(reads * (2.4 + (i % 3) * 0.2)),
      engagement: Math.round(reads * 0.08),
    }
  })
}

function sumPosts(posts: AccountPostMetric[]) {
  const reads = posts.reduce((s, p) => s + p.reads, 0)
  const likes = posts.reduce((s, p) => s + p.likes, 0)
  const comments = posts.reduce((s, p) => s + p.comments, 0)
  const shares = posts.reduce((s, p) => s + p.shares, 0)
  return { reads, likes, comments, shares, engagement: likes + comments + shares }
}

export function getAccountDashboardData(
  accountId: string,
  platform: Platform,
  publishedFromDemo: Post[],
): AccountDashboardData {
  const seed = hashSeed(accountId)
  const preset = PRESET_POSTS[accountId]?.map((p) => ({ ...p })) ?? []

  const demoPosts: AccountPostMetric[] = publishedFromDemo
    .filter((p) => p.accountId === accountId && p.status === 'published')
    .map((p, idx) => ({
      id: `demo-${p.id}`,
      title: p.title,
      publishedAt: `2026-08-${String(9 - (idx % 5)).padStart(2, '0')}`,
      reads: 800 + ((seed + idx * 137) % 4200),
      likes: 40 + ((seed + idx * 17) % 400),
      comments: 8 + ((seed + idx * 9) % 80),
      shares: 10 + ((seed + idx * 11) % 120),
      status: 'published' as const,
      fromDemo: true,
    }))

  let posts = [...demoPosts, ...preset]
  if (posts.length === 0) {
    posts = [
      {
        id: `gen-${accountId}-1`,
        title: `${platform} 示例推送 · 产品卖点拆解`,
        publishedAt: '2026-08-06',
        reads: 600 + (seed % 2000),
        likes: 50 + (seed % 200),
        comments: 10 + (seed % 40),
        shares: 12 + (seed % 60),
        status: 'published',
      },
      {
        id: `gen-${accountId}-2`,
        title: `${platform} 示例推送 · 热点选题跟进`,
        publishedAt: '2026-08-08',
        reads: 400 + (seed % 1500),
        likes: 30 + (seed % 150),
        comments: 6 + (seed % 30),
        shares: 8 + (seed % 40),
        status: 'published',
      },
    ]
  }

  const totals = sumPosts(posts)
  const weekly = buildWeekly(seed, totals.reads)
  const impressions = weekly.reduce((s, d) => s + d.impressions, 0)

  return {
    impressions,
    reads: totals.reads,
    engagement: totals.engagement,
    followersGain: 20 + (seed % 180),
    leads: 5 + (seed % 60),
    weekly,
    posts,
    interactionMix: [
      { name: '点赞', value: totals.likes },
      { name: '评论', value: totals.comments },
      { name: '分享', value: totals.shares },
    ],
  }
}
