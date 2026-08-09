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
