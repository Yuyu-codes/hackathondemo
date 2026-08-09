import type { Topic } from '../types'

export const TOPIC_TEMPLATES: Record<string, Topic[]> = {
  'trend-office-efficiency': [
    {
      id: 'topic-office-1',
      trendId: 'trend-office-efficiency',
      title: '3 个习惯让团队文档效率翻倍',
      angle: '从工具选型到流程优化，展示 WPS AI 智能文档如何缩短协作链路',
      matchScore: 88,
      targetPlatforms: ['wechat', 'zhihu', 'industry'],
    },
  ],
  'trend-ai-write': [
    {
      id: 'topic-ai-write-1',
      trendId: 'trend-ai-write',
      title: 'AI 写作不是替代，而是放大你的表达力',
      angle: '以 WPS AI 智能文档为例，演示 AI 续写、润色、大纲生成的实际场景',
      matchScore: 95,
      targetPlatforms: ['wechat', 'douyin', 'xiaohongshu', 'zhihu'],
    },
    {
      id: 'topic-ai-write-2',
      trendId: 'trend-ai-write',
      title: '市场部如何用 AI 文档工具 10 分钟出稿',
      angle: '对比传统写作流程，突出 AI 一键生成与模板库的效率优势',
      matchScore: 90,
      targetPlatforms: ['wechat', 'xiaohongshu', 'weibo'],
    },
  ],
  'trend-paperless': [
    {
      id: 'topic-paperless-1',
      trendId: 'trend-paperless',
      title: '无纸化办公第一步：把 Word 换成智能文档',
      angle: '从打印习惯切入，引导用户了解云端协作与版本管理',
      matchScore: 72,
      targetPlatforms: ['wechat', 'xiaohongshu', 'industry'],
    },
  ],
  'trend-off-work': [
    {
      id: 'topic-offwork-1',
      trendId: 'trend-off-work',
      title: '下班前 15 分钟搞定周报，准时打卡走人',
      angle: '用 AI 自动生成周报模板，解决打工人加班痛点',
      matchScore: 65,
      targetPlatforms: ['douyin', 'xiaohongshu', 'weibo'],
    },
  ],
  'trend-doc-collab': [
    {
      id: 'topic-collab-1',
      trendId: 'trend-doc-collab',
      title: '中小企业文档协作工具怎么选？',
      angle: '横向对比主流方案，突出 WPS AI 智能文档的性价比与 AI 能力',
      matchScore: 80,
      targetPlatforms: ['zhihu', 'industry', 'wechat'],
    },
  ],
  'trend-smart-template': [
    {
      id: 'topic-template-1',
      trendId: 'trend-smart-template',
      title: '不会写文档？智能模板 3 秒出稿',
      angle: '展示模板库覆盖场景：方案、报告、会议纪要等',
      matchScore: 60,
      targetPlatforms: ['wechat', 'xiaohongshu'],
    },
  ],
}

export const DEFAULT_TOPICS: Topic[] = [
  TOPIC_TEMPLATES['trend-ai-write'][0],
  TOPIC_TEMPLATES['trend-office-efficiency'][0],
  TOPIC_TEMPLATES['trend-paperless'][0],
]
