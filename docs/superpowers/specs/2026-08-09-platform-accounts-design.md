# 平台账号管理 — 设计文档

**日期**: 2026-08-09  
**范围**: 在现有「矩阵宣发」mock demo 上新增独立账号页，并与日历模拟发布绑定。  
**前置**: [社媒宣发矩阵 Mock Demo 设计](./2026-08-09-social-matrix-mock-design.md)

---

## 1. 目标

- 独立页面管理各平台投放账号（增删改查，全本地 mock）
- 日历「模拟发布」必须选择同平台启用账号，体现「内容 → 账号 → 发布」链路
- 不接真实平台 API；密码仅演示用假数据

## 2. 成功标准

- 侧栏可进入「平台账号」页，预置账号可见
- 可新增 / 编辑 / 删除账号；「重置演示」恢复预置
- 密码默认掩码，可切换显示
- 日历模拟发布时必须选账号；无启用账号时有明确提示
- 发布后日历格子可看到绑定账号名

## 3. 页面与导航

- 路由：`/accounts`
- 侧栏标签：**平台账号**（第 6 项，放在「宣发日历」与「数据看板」之间或看板之前均可；推荐：矩阵工坊之后、宣发日历之前）
- 页标题：**平台账号管理**

推荐导航顺序：素材/知识库 → 热点雷达 → 矩阵工坊 → **平台账号** → 宣发日历 → 数据看板

## 4. 数据模型

```ts
interface PlatformAccount {
  id: string
  platform: Platform          // 与现有 Platform 一致
  platformLabel: string
  accountName: string         // 展示名 / 登录名
  password: string            // 假密码
  followers: number           // 粉丝数
  note?: string               // 备注：主号 / 矩阵号等
  status: 'active' | 'disabled'
}
```

`Post` 增加可选字段：

```ts
accountId?: string
accountName?: string  // 冗余展示用，发布时写入
```

## 5. Mock 与 Store

- `src/mock/accounts.ts`：预置 6 条（每平台一条启用账号）
- `DemoState.accounts: PlatformAccount[]`
- Actions：
  - `ADD_ACCOUNT` / `UPDATE_ACCOUNT` / `DELETE_ACCOUNT`
  - `PUBLISH_POST` 扩展为携带 `accountId`（必填）；写入 `status: published` 与账号快照字段
  - `RESET` 恢复预置账号列表

## 6. 平台账号页交互

- 表格列：平台、账号名、密码（掩码/`••••` + 显示切换）、粉丝数、备注、状态、操作（编辑/删除）
- 「新增账号」：行内表单或简单面板（平台下拉、账号名、密码、粉丝数、备注、状态）
- 编辑：同表单回填后保存
- 删除：确认后移除（mock 可用 `window.confirm`）
- 空状态：提示「暂无账号，请新增」

## 7. 日历发布联动

- 点「模拟发布」或「发布到周二」时：
  1. 过滤 `accounts`：同 `platform` 且 `status === 'active'`
  2. 若列表为空 → 提示去「平台账号」添加，不发布
  3. 若仅 1 个 → 可默认选中，仍需确认发布
  4. 若多个 → 下拉选择后确认
- 未选账号禁止发布
- 发布成功：格子展示内容标题 + `@账号名`

## 8. 明确不做

- 真实登录校验、加密存储、OAuth
- 账号与矩阵生成内容的强制绑定（生成阶段不选账号）
- 看板按账号维度拆分指标（可后续扩展）

## 9. 验收清单

- [ ] `/accounts` 可访问，侧栏高亮正确
- [ ] 预置 6 账号；CRUD 可用；重置恢复
- [ ] 密码掩码与显示切换
- [ ] 无启用账号时发布被拦截并有提示
- [ ] 选账号后可发布，格子显示账号名
- [ ] `npm test` / `npm run build` 通过
