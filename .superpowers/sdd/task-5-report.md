# Task 5 Report: KnowledgeBase page

**Status:** DONE  
**Branch:** `feature/social-matrix-mock`  
**Commit:** `2427d92` — Implement KnowledgeBase page with assets, facts, and simulated upload.

## Summary

Replaced `KnowledgeBase.tsx` stub with full workbench page: product header +「知识库就绪」status badge, assets table with「模拟上传」(~1.2s progress via `START_UPLOAD` / `SET_UPLOAD_PROGRESS` / `FINISH_UPLOAD`), success banner「已解析并写入知识库」, appended fake third asset「客户成功案例集」, and facts table from `FACTS`.

## Verification

```
npm run build
✓ tsc -b && vite build — success

npm test
✓ src/test/demoReducer.test.ts (4 tests) — all pass
```

Manual (brief): `/knowledge` — click 模拟上传, progress 0→100, banner appears, third row added; facts table shows 7 rows; 重置演示 clears local upload state.

## Files

| File | Action |
|------|--------|
| `src/pages/KnowledgeBase.tsx` | modified — full page implementation |

## Requirements met

- [x] Uses `PRODUCT`, `ASSETS`, `FACTS` from mock
- [x] `useDemo()` upload actions wired
- [x] Status「知识库就绪」/「解析中…」via `StatusBadge`
- [x] Assets table + 模拟上传 with ~1.2s progress bar
- [x] Completion message + fake third asset in local UI
- [x] Facts table listing all `FACTS`
- [x] WPS teal workbench style, Chinese UI, tables not cards
- [x] CSS vars throughout; `LoadingButton` used
- [x] `npm run build` passes

## Notes / concerns

1. Third asset lives in component local state; reset syncs when global `uploadProgress` drops from 100→0 (RESET).
2. Re-upload after first success is blocked while `knowledgeReady` is true — button re-enables immediately after FINISH_UPLOAD.
3. No new unit tests for page (brief required build + manual check only).

## Out of Scope

Other page implementations (Tasks 6–8).

---

## Fix: upload timer cancel on RESET (Task 5 review)

**Issue:** Mid-upload「重置演示」left the ~1.2s `setTimeout` loop running; timers kept dispatching `SET_UPLOAD_PROGRESS` / `FINISH_UPLOAD` after global RESET.

**Change:** Added `uploadingRef` + `cancelUploadTimer()`; tick bails when cancelled. Effect detects RESET via (a) in-flight upload + `uploadProgress===0` + `knowledgeReady`, or (b) existing 100→0 path — clears timer and resets `localAssets` / `uploadDone`.

**Verification (fix):**

```
npm run build
✓ tsc -b && vite build — success

npm test
✓ src/test/demoReducer.test.ts (4 tests) — all pass
```
