import type { MetricsSummary, ReviewReport } from '../types'

export const BASE_METRICS: MetricsSummary = {
  impressions: 128000,
  reads: 45600,
  engagement: 3200,
  followers: 890,
  leads: 156,
  byPlatform: [
    { platform: 'wechat', label: '公众号', reads: 12000, leads: 45, roiScore: 72 },
    { platform: 'douyin', label: '抖音', reads: 8500, leads: 38, roiScore: 81 },
    { platform: 'xiaohongshu', label: '小红书', reads: 15200, leads: 62, roiScore: 94 },
    { platform: 'weibo', label: '微博', reads: 6800, leads: 12, roiScore: 58 },
    { platform: 'zhihu', label: '知乎', reads: 2100, leads: 9, roiScore: 65 },
    { platform: 'industry', label: '行业媒体', reads: 1000, leads: 10, roiScore: 70 },
  ],
}

export const REVIEW_CONCLUSION: ReviewReport = {
  conclusions: ['小红书图文 ROI 最高', '抖音口播脚本转化次之'],
  nextWeekFocus: '下月建议把 60% 精力放在小红书图文与抖音口播',
}

/** 近 7 日趋势假数据（与 BASE_METRICS 同量级） */
export const WEEKLY_TREND = [
  { day: '周一', impressions: 14200, reads: 5100, engagement: 380 },
  { day: '周二', impressions: 16800, reads: 6200, engagement: 420 },
  { day: '周三', impressions: 15500, reads: 5800, engagement: 390 },
  { day: '周四', impressions: 19200, reads: 7100, engagement: 510 },
  { day: '周五', impressions: 22100, reads: 8400, engagement: 580 },
  { day: '周六', impressions: 18600, reads: 6900, engagement: 470 },
  { day: '周日', impressions: 21600, reads: 6100, engagement: 450 },
] as const

/** 根据当前汇总指标微调趋势曲线（发布复盘后略抬高） */
export function buildWeeklyTrend(metrics: MetricsSummary) {
  const baseReads = BASE_METRICS.reads || 1
  const scale = metrics.reads / baseReads
  return WEEKLY_TREND.map((row) => ({
    day: row.day,
    impressions: Math.round(row.impressions * scale),
    reads: Math.round(row.reads * scale),
    engagement: Math.round(row.engagement * scale),
  }))
}
