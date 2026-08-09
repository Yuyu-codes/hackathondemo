import type { Asset, FactRow, Product } from '../types'

export const PRODUCT: Product = {
  id: 'wps-ai-doc',
  name: 'WPS AI 智能文档',
  tagline: 'AI 驱动的智能文档创作与协作，让办公更高效',
}

export const ASSETS: Asset[] = [
  {
    id: 'asset-intro-doc',
    name: 'WPS AI 智能文档官网介绍',
    type: 'doc',
    sizeLabel: '2.4 MB',
  },
  {
    id: 'asset-feature-ppt',
    name: 'WPS AI 智能文档功能介绍 PPT',
    type: 'ppt',
    sizeLabel: '8.6 MB',
  },
]

export const FACTS: FactRow[] = [
  { field: '产品名', value: 'WPS AI 智能文档' },
  { field: '版本', value: 'v3.2.0' },
  { field: '核心能力', value: 'AI 写作、智能排版、多人协作、模板库' },
  { field: '卖点', value: '一键生成文档、智能续写、格式自动优化' },
  { field: '目标用户', value: '中小企业市场部、内容运营团队' },
  { field: '定价', value: '企业版 ¥99/人/月' },
  { field: '支持平台', value: 'Windows / macOS / Web / 移动端' },
]
