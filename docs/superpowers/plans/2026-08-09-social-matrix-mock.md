# Social Matrix Mock Demo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a clickable Vite + React mock of the five-workbench「矩阵宣发」product so judges can explore knowledge base → trends → matrix → calendar → dashboard with fake data only.

**Architecture:** Single SPA with AppShell (sidebar + topbar), five route pages, shared React Context demo store, and static mock JSON/TS modules. All “AI” actions use `setTimeout` + prewritten content. No backend.

**Tech Stack:** Vite, React 18, TypeScript, React Router 6, CSS variables (no UI kit), Vitest for store unit tests.

## Global Constraints

- Product display name: **矩阵宣发**; demo product: **WPS AI 智能文档**
- Visual: WPS-like teal/green primary, light gray background, clean workbench (no marketing hero, no card stacks)
- Fonts: not Inter / Roboto / Arial / system-ui default stack — use something like `"Source Han Sans SC", "Noto Sans SC", "DM Sans", sans-serif` via Google Fonts or local
- No real LLM, upload parsing, or platform APIs
- Skip git commit steps unless the user explicitly asks (repo may be uninitialized)
- Chinese UI copy throughout

## File Structure

```
package.json
vite.config.ts
tsconfig.json
index.html
src/
  main.tsx
  App.tsx
  styles/global.css
  types.ts
  mock/
    product.ts
    trends.ts
    topics.ts
    posts.ts
    metrics.ts
  store/
    DemoContext.tsx
    demoReducer.ts
  components/
    AppShell.tsx
    StatusBadge.tsx
    LoadingButton.tsx
  pages/
    KnowledgeBase.tsx
    TrendRadar.tsx
    MatrixWorkshop.tsx
    CampaignCalendar.tsx
    DataDashboard.tsx
  test/
    demoReducer.test.ts
```

---

### Task 1: Scaffold Vite React TS app + global styles

**Files:**
- Create: `package.json`, `vite.config.ts`, `tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`, `index.html`, `src/main.tsx`, `src/App.tsx`, `src/styles/global.css`, `src/vite-env.d.ts`

**Interfaces:**
- Produces: runnable `npm run dev`; CSS vars `--color-primary`, `--color-bg`, `--color-text`, `--color-border`, `--sidebar-width`

- [ ] **Step 1: Scaffold project**

Run from `D:\projects\hackathonweb`:

```bash
npm create vite@latest . -- --template react-ts
npm install
npm install react-router-dom
npm install -D vitest jsdom @testing-library/react @testing-library/jest-dom
```

If directory is non-empty (has `docs/`), create vite files manually instead of `create vite` — keep `docs/` intact.

- [ ] **Step 2: Write `src/styles/global.css`**

```css
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=Noto+Sans+SC:wght@400;500;600;700&display=swap');

:root {
  --color-primary: #0f7b6c;
  --color-primary-hover: #0c6559;
  --color-primary-soft: #e6f4f1;
  --color-bg: #f3f5f7;
  --color-surface: #ffffff;
  --color-text: #1f2329;
  --color-text-secondary: #646a73;
  --color-border: #e5e6eb;
  --color-danger: #d4380d;
  --color-success: #389e0d;
  --color-warning: #d48806;
  --sidebar-width: 220px;
  --font: "Noto Sans SC", "DM Sans", sans-serif;
}

* { box-sizing: border-box; }
html, body, #root { height: 100%; margin: 0; }
body {
  font-family: var(--font);
  background: var(--color-bg);
  color: var(--color-text);
}

button {
  font-family: inherit;
  cursor: pointer;
}

@keyframes fade-in {
  from { opacity: 0; transform: translateY(4px); }
  to { opacity: 1; transform: none; }
}
.page-enter { animation: fade-in 0.25s ease; }

@keyframes pulse-score {
  0%, 100% { transform: scale(1); }
  50% { transform: scale(1.06); }
}
.score-flash { animation: pulse-score 0.45s ease; }
```

- [ ] **Step 3: Wire `main.tsx` / placeholder `App.tsx`**

```tsx
// main.tsx
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import './styles/global.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)
```

```tsx
// App.tsx temporary
export default function App() {
  return <div style={{ padding: 24 }}>矩阵宣发 · scaffold OK</div>
}
```

- [ ] **Step 4: Verify**

Run: `npm run dev`  
Expected: page shows「矩阵宣发 · scaffold OK」

- [ ] **Step 5: Add vitest to `vite.config.ts`**

```ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
  },
})
```

Add script `"test": "vitest run"` to `package.json`.

---

### Task 2: Types + mock data

**Files:**
- Create: `src/types.ts`, `src/mock/product.ts`, `src/mock/trends.ts`, `src/mock/topics.ts`, `src/mock/posts.ts`, `src/mock/metrics.ts`

**Interfaces:**
- Produces: types `Product`, `Asset`, `FactRow`, `TrendItem`, `Topic`, `Post`, `PostStatus`, `Platform`, `MetricsSummary`, `ReviewReport`
- Produces: exports `PRODUCT`, `ASSETS`, `FACTS`, `TRENDS`, `TOPIC_TEMPLATES`, `DEFAULT_TOPICS`, `POST_TEMPLATES`, `BASE_METRICS`, `REVIEW_CONCLUSION`

- [ ] **Step 1: Write `src/types.ts`**

```ts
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
```

- [ ] **Step 2: Fill mock modules with WPS AI content**

`product.ts`: name `WPS AI 智能文档`, tagline about AI docs; 2 assets; facts (产品名/版本/核心能力/卖点等 ≥6 rows).

`trends.ts`: ≥5 trends including 办公效率、AI 写作、无纸化办公、打工人下班 with `matchScore` 60–95.

`topics.ts`: `TOPIC_TEMPLATES` keyed by `trendId`; `DEFAULT_TOPICS` array of 3 topics for skip-ahead demos.

`posts.ts`: `POST_TEMPLATES` — 6 posts for platforms above; **wechat post** must include character「最」in body, `complianceScore: 70`, one issue `{ rule: '广告法敏感词「最」', suggestion: '改为「深受欢迎」等表述' }`. Other posts score ≥90.

`metrics.ts`: `BASE_METRICS` with xiaohongshu highest `roiScore`; `REVIEW_CONCLUSION` = `{ conclusions: ['小红书图文 ROI 最高', '抖音口播脚本转化次之'], nextWeekFocus: '下月建议把 60% 精力放在小红书图文与抖音口播' }`.

- [ ] **Step 3: Smoke-import**

Temporarily import `PRODUCT` in `App.tsx` and render `PRODUCT.name`.  
Run: `npm run dev`  
Expected: shows `WPS AI 智能文档`

---

### Task 3: Demo store (reducer + context) with tests

**Files:**
- Create: `src/store/demoReducer.ts`, `src/store/DemoContext.tsx`, `src/test/demoReducer.test.ts`

**Interfaces:**
- Produces:
  - `DemoState`: `{ knowledgeReady, uploadProgress, selectedTrendIds, topics, posts, review, metrics }`
  - Actions: `RESET` | `START_UPLOAD` | `SET_UPLOAD_PROGRESS` | `FINISH_UPLOAD` | `TOGGLE_TREND` | `GENERATE_TOPICS` | `GENERATE_POSTS` | `FIX_COMPLIANCE` | `SCHEDULE_POST` | `PUBLISH_POST` | `GENERATE_REVIEW`
  - `createInitialState()`, `demoReducer(state, action)`, `DemoProvider`, `useDemo()`

- [ ] **Step 1: Write failing tests `src/test/demoReducer.test.ts`**

```ts
import { describe, it, expect } from 'vitest'
import { createInitialState, demoReducer } from '../store/demoReducer'

describe('demoReducer', () => {
  it('toggles at most 3 trends', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 't1' })
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 't2' })
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 't3' })
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 't4' })
    expect(s.selectedTrendIds).toHaveLength(3)
  })

  it('generate topics from selected trends', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'TOGGLE_TREND', id: 'trend-ai-write' })
    s = demoReducer(s, { type: 'GENERATE_TOPICS' })
    expect(s.topics.length).toBeGreaterThan(0)
  })

  it('fix compliance removes 最 and raises score', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'GENERATE_POSTS' })
    const bad = s.posts.find((p) => p.complianceScore < 80)!
    expect(bad.body).toContain('最')
    s = demoReducer(s, { type: 'FIX_COMPLIANCE', postId: bad.id })
    const fixed = s.posts.find((p) => p.id === bad.id)!
    expect(fixed.body).not.toContain('最')
    expect(fixed.complianceScore).toBeGreaterThanOrEqual(90)
  })

  it('reset restores empty topics', () => {
    let s = createInitialState()
    s = demoReducer(s, { type: 'GENERATE_TOPICS' })
    s = demoReducer(s, { type: 'RESET' })
    expect(s.topics).toEqual([])
    expect(s.posts).toEqual([])
  })
})
```

- [ ] **Step 2: Run tests — expect FAIL**

Run: `npm test`  
Expected: FAIL (module missing)

- [ ] **Step 3: Implement `demoReducer.ts`**

Behavior summary:
- `TOGGLE_TREND`: add/remove; if already 3 selected, ignore new adds
- `GENERATE_TOPICS`: map `selectedTrendIds` → topics from `TOPIC_TEMPLATES`; if none selected, use `DEFAULT_TOPICS`
- `GENERATE_POSTS`: clone `POST_TEMPLATES`, attach first topic id (or default); set all `status: 'draft'`
- `FIX_COMPLIANCE`: replace「最」with「深受欢迎的」, clear issues, score 96
- `SCHEDULE_POST`: status → `scheduled`, set `dayIndex` from action
- `PUBLISH_POST`: status → `published`
- `GENERATE_REVIEW`: set `review` from `REVIEW_CONCLUSION`; bump metrics slightly if any published
- `RESET`: `createInitialState()` — `knowledgeReady: true` already (preloaded demo), `uploadProgress: 0`, empty selections/topics/posts/review

- [ ] **Step 4: Implement `DemoContext.tsx`**

```tsx
import { createContext, useContext, useReducer, useMemo, type ReactNode } from 'react'
import { createInitialState, demoReducer, type DemoAction, type DemoState } from './demoReducer'

const Ctx = createContext<{ state: DemoState; dispatch: React.Dispatch<DemoAction> } | null>(null)

export function DemoProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(demoReducer, undefined, createInitialState)
  const value = useMemo(() => ({ state, dispatch }), [state])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useDemo() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useDemo outside provider')
  return v
}
```

- [ ] **Step 5: Run tests — expect PASS**

Run: `npm test`  
Expected: all PASS

---

### Task 4: AppShell + routing

**Files:**
- Create: `src/components/AppShell.tsx`, `src/components/StatusBadge.tsx`, `src/components/LoadingButton.tsx`
- Modify: `src/App.tsx`

**Interfaces:**
- Nav items: `/knowledge`, `/trends`, `/matrix`, `/calendar`, `/dashboard`
- Topbar shows product name + Reset button → `dispatch({ type: 'RESET' })`
- Placeholder page components OK until Task 5–8

- [ ] **Step 1: Implement AppShell with sidebar links and outlet**

Nav labels: 素材/知识库、热点雷达、矩阵工坊、宣发日历、数据看板. Brand block: **矩阵宣发** + subtitle AI 社媒宣发工作台.

- [ ] **Step 2: Wire routes in App.tsx inside DemoProvider**

Default redirect `/` → `/knowledge`.

- [ ] **Step 3: Verify**

Run: `npm run dev`  
Expected: sidebar switches routes; Reset does not crash

---

### Task 5: KnowledgeBase page

**Files:**
- Create: `src/pages/KnowledgeBase.tsx`

**Interfaces:**
- Uses `PRODUCT`, `ASSETS`, `FACTS` from mock; `state.uploadProgress`, `START_UPLOAD` / progress / `FINISH_UPLOAD`

- [ ] **Step 1: Implement page**

- Header status「知识库就绪」
- Assets table + button「模拟上传」that animates progress 0→100 over ~1.2s then appends a fake third asset name in local UI or just completes toast-style text「已解析并写入知识库」
- Facts table listing all `FACTS`

- [ ] **Step 2: Manual check**

Open `/knowledge`, click upload, see progress complete and facts visible.

---

### Task 6: TrendRadar page

**Files:**
- Create: `src/pages/TrendRadar.tsx`

- [ ] **Step 1: Implement**

- Table/list of `TRENDS` with checkbox, title, platform, heat, matchScore
- Disable checking when 3 already selected (unless unchecking)
- Button「生成选题」→ `GENERATE_TOPICS`
- Below: show `state.topics` (title, angle, platforms, score)

- [ ] **Step 2: Manual check**

Select 3 → generate → topics appear; 4th checkbox blocked.

---

### Task 7: MatrixWorkshop page (incl. compliance)

**Files:**
- Create: `src/pages/MatrixWorkshop.tsx`

- [ ] **Step 1: Implement**

- Show current topics (or hint that defaults will be used)
- `LoadingButton`「一键生成矩阵」→ wait 800ms → `GENERATE_POSTS`
- Grid/list of 6 posts: platform label, title, compliance score badge (red if &lt;80 else green)
- Click row → detail panel with body / script shots
- On low-score post: show issues +「一键改写」→ `FIX_COMPLIANCE` + `.score-flash` class

- [ ] **Step 2: Manual check**

Generate → open wechat post → see「最」→ fix → score green,「最」gone.

---

### Task 8: CampaignCalendar + DataDashboard

**Files:**
- Create: `src/pages/CampaignCalendar.tsx`, `src/pages/DataDashboard.tsx`

- [ ] **Step 1: Calendar**

- Columns: 7 days (周一…周日 or date labels)
- Rows: platforms that appear in posts (or fixed 6)
- Cells: if post has `dayIndex` show title + status; else empty
- Actions on draft post:「排到周二」buttons or click empty cell to `SCHEDULE_POST` with that dayIndex;「模拟发布」→ `PUBLISH_POST`

- [ ] **Step 2: Dashboard**

- Stat row: impressions / reads / engagement / followers / leads from `state.metrics` or `BASE_METRICS`
- Platform table with roiScore
- Button「生成 AI 复盘」→ `GENERATE_REVIEW` → show conclusions + nextWeekFocus

- [ ] **Step 3: End-to-end manual path**

Knowledge → Trends (pick 3) → Matrix generate + fix → Calendar schedule+publish → Dashboard review → Reset

- [ ] **Step 4: Build**

Run: `npm run build`  
Expected: success, no TS errors

---

## Spec Coverage Check

| Spec item | Task |
|-----------|------|
| AppShell + 5 nav | 4 |
| Knowledge + facts + fake upload | 5 |
| Trends + max 3 + topics | 6 |
| Matrix 6 platforms + compliance fix | 7 |
| Calendar schedule/publish | 8 |
| Dashboard + AI review | 8 |
| Shared state + reset | 3 |
| Skip-ahead defaults | 3 (`GENERATE_TOPICS` / `GENERATE_POSTS`) |
| WPS teal styles + motion | 1, 7 |
| Mock data under `src/mock/` | 2 |

## Execution note

After plan approval, prefer implementing Tasks 1–8 inline in one session for speed on this greenfield mock; keep reducer tests green before UI polish.
