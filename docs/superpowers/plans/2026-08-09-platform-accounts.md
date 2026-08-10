# Platform Accounts Implementation Plan

> **For agentic workers:** Execute inline or via subagent-driven-development.

**Goal:** Add `/accounts` page for platform account CRUD and require account selection when publishing from the calendar.

**Architecture:** Extend `DemoState` with `accounts`; mock presets; Accounts page; calendar publish modal/picker requiring `accountId`.

**Tech Stack:** Existing Vite + React + TS + demoReducer.

## Global Constraints

- Chinese UI; WPS teal styles
- Passwords are fake demo data; mask by default
- Nav order: …矩阵工坊 → 平台账号 → 宣发日历 → 数据看板
- `PUBLISH_POST` requires `accountId`

## Tasks

### Task 1: Types + mock + reducer
- Add `PlatformAccount`; extend `Post` with `accountId?` / `accountName?`
- `src/mock/accounts.ts` — 6 preset accounts
- Reducer: accounts in state; ADD/UPDATE/DELETE; PUBLISH_POST with accountId; RESET restores presets
- Tests for account CRUD + publish binding

### Task 2: Accounts page + nav/route
- `PlatformAccounts.tsx` with table CRUD + password toggle
- Wire AppShell + App routes

### Task 3: Calendar publish picker
- Before publish, pick active account for platform; block if none
- Show `@accountName` on published cells

### Task 4: Verify
- `npm test` && `npm run build`
