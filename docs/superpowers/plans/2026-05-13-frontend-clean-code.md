# Frontend Clean Code Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Refactor the PC Shell and mobile approval demo so the UI remains visually identical to the approved screenshots while the code is smaller, easier to test, and safer to change.

**Architecture:** Keep the current Next.js App Router routes and behavior. Split large PC view and CSS files by feature responsibility, move shared Nguyen/demo constants into one source, and keep workflow/API wiring in a thin shell layer. Do not add new backend features or external delivery behavior.

**Tech Stack:** Next.js App Router, React 18, TypeScript, CSS Modules for PC Shell, existing global CSS for mobile demo until it is safely migrated.

---

## Current State

- Branch `main` is synced with `origin/main` at `3c53a366 merge: pc shell and mobile approval UI sync`.
- PC routes use `frontend/features/pc/PcRoutePage.tsx -> PcShell`.
- Mobile routes `/mobile-demo` and `/mobile/daily-briefing` use `frontend/components/mobile/MobileApprovalDemo.tsx`.
- Verification on merged `main` passed:
  - `npm run test`
  - `npm run build`
  - HTTP smoke for `/dashboard`, `/hiring`, `/workers`, `/contacts`, `/visa`, `/documents`, `/evidence`, `/mobile/daily-briefing`, `/mobile-demo`

## Not Finished Yet

- Mobile current screenshots were not captured into `docs/ui-review/2026-05-13/current/mobile/`.
- `frontend/features/pc/views.tsx` is 628 lines and mixes seven screens, shared tiny components, data shaping, and dashboard interaction state.
- `frontend/features/pc/PcShell.tsx` is 347 lines and mixes route shell, workflow API bridge, drawer state, chat state, and action routing.
- `frontend/features/pc/PcShell.module.css` is 744 lines and mixes shell layout, dashboard, drawer, table, cards, and page-specific styles.
- `frontend/app/globals.css` still owns the entire mobile demo styling block. The mobile components are small, but the CSS is global and broad.
- `frontend/features/pc/data.ts` is still screen-data heavy. It is useful for the demo UI, but the shape is not separated by page domain.
- User-facing code still has a component named `Evidence` in `frontend/features/pc/views.tsx`; rendered labels are Korean, but the implementation name conflicts with the product wording rule.
- PC visual verification is documented, but final review statuses in `docs/ui-review/2026-05-13/diff-notes.md` remain `대기`.
- There are no component/unit tests for the click contract. Current confidence relies on TypeScript, build, HTTP smoke, and manual/browser DOM checks.

---

## Refactor Boundaries

Do not change these behaviors:

- `/dashboard` keeps the right-side detail panel.
- Detail panel opens on summary card or worker row click, closes with X, and reopens on click.
- `AI 반장`, `초안 보기`, `요청서 보기`, `승인 요청`, `수정 요청`, and `PDF 내보내기` remain responsive.
- No real external send, government submission, or admin delivery is executed.
- User-facing wording uses `판단 기록`, `검토 자료`, `판단 근거`, `업무 기록`.

Recommended branch:

```powershell
git checkout -b codex/frontend-clean-code
```

---

## File Structure Target

### PC Shell

- Keep: `frontend/features/pc/PcRoutePage.tsx`
- Modify: `frontend/features/pc/PcShell.tsx`
- Modify: `frontend/features/pc/PcShell.module.css`
- Split from `frontend/features/pc/views.tsx` into:
  - `frontend/features/pc/views/TodayTasksView.tsx`
  - `frontend/features/pc/views/HiringPreparationView.tsx`
  - `frontend/features/pc/views/WorkersView.tsx`
  - `frontend/features/pc/views/ContactView.tsx`
  - `frontend/features/pc/views/CasesView.tsx`
  - `frontend/features/pc/views/AdminReviewView.tsx`
  - `frontend/features/pc/views/JudgmentLogView.tsx`
  - `frontend/features/pc/views/shared.tsx`
  - `frontend/features/pc/views/index.ts`
- Split `frontend/features/pc/data.ts` into:
  - `frontend/features/pc/data/company.ts`
  - `frontend/features/pc/data/today.ts`
  - `frontend/features/pc/data/workers.ts`
  - `frontend/features/pc/data/contact.ts`
  - `frontend/features/pc/data/cases.ts`
  - `frontend/features/pc/data/adminReview.ts`
  - `frontend/features/pc/data/judgment.ts`
  - `frontend/features/pc/data/index.ts`

### Mobile

- Keep component structure under `frontend/components/mobile/`.
- Create shared constants:
  - `frontend/features/demo/nguyenCase.ts`
- Modify:
  - `frontend/components/mobile/demoTask.ts`
  - `frontend/features/pc/data/today.ts`
  - any PC data file that repeats Nguyen values
- Optional later CSS split:
  - `frontend/components/mobile/MobileApprovalDemo.module.css`

### Review Artifacts

- Modify: `docs/ui-review/2026-05-13/diff-notes.md`
- Modify: `docs/ui-review/2026-05-13/capture-checklist.md`
- Add after final capture:
  - `docs/ui-review/2026-05-13/current/mobile/01-briefing.png`
  - `docs/ui-review/2026-05-13/current/mobile/02-agent-process.png`
  - `docs/ui-review/2026-05-13/current/mobile/03-draft.png`
  - `docs/ui-review/2026-05-13/current/mobile/04-approval-done.png`
  - `docs/ui-review/2026-05-13/current/mobile/05-case-detail.png`

---

## Task 1: Add Guardrail Tests for Stable Selectors

**Files:**
- Create: `frontend/features/pc/__tests__/pc-shell-contract.test.ts`
- Create: `frontend/components/mobile/__tests__/mobile-approval-contract.test.ts`
- Modify: `frontend/package.json`

- [ ] Add a real test runner if the project accepts it. Prefer `vitest` and `@testing-library/react`.

Run:

```powershell
cd C:\WorkBridge\frontend
npm install -D vitest @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] Update `frontend/package.json` scripts.

Expected scripts:

```json
{
  "scripts": {
    "build": "next build",
    "dev": "next dev --hostname 127.0.0.1 --port 3000",
    "typecheck": "tsc --noEmit",
    "test": "npm run typecheck && vitest run"
  }
}
```

- [ ] Add PC contract tests for existing `data-testid` values.

Test expectations:

```tsx
expect(screen.getByTestId("dashboard-detail-panel")).toBeInTheDocument();
fireEvent.click(screen.getByTestId("dashboard-detail-close"));
expect(screen.queryByTestId("dashboard-detail-panel")).not.toBeInTheDocument();
fireEvent.click(screen.getByTestId("summary-docs"));
expect(screen.getByTestId("dashboard-detail-panel")).toBeInTheDocument();
```

- [ ] Add mobile contract tests for core navigation.

Test expectations:

```tsx
fireEvent.click(screen.getByTestId("mobile-briefing-approve"));
expect(screen.getByText("AI 처리 과정")).toBeInTheDocument();
fireEvent.click(screen.getByTestId("mobile-process-draft"));
expect(screen.getByText("메시지 초안")).toBeInTheDocument();
fireEvent.click(screen.getByTestId("mobile-draft-approve"));
expect(screen.getByText("승인 완료")).toBeInTheDocument();
```

- [ ] Run:

```powershell
npm run test
```

Expected: PASS.

---

## Task 2: Split PC View Components Without Changing UI

**Files:**
- Modify: `frontend/features/pc/views.tsx`
- Create: `frontend/features/pc/views/*.tsx`

- [ ] Move `TodayTasksView` and `TodayWorkerDetail` into `views/TodayTasksView.tsx`.
- [ ] Move `HiringPreparationView` into `views/HiringPreparationView.tsx`.
- [ ] Move `WorkersView` into `views/WorkersView.tsx`.
- [ ] Move `ContactView` into `views/ContactView.tsx`.
- [ ] Move `CasesView` into `views/CasesView.tsx`.
- [ ] Move `AdminReviewView` into `views/AdminReviewView.tsx`.
- [ ] Move `JudgmentLogView` into `views/JudgmentLogView.tsx`.
- [ ] Move `Scenario`, `InfoTable`, `Info`, `Block`, and `Timeline` into `views/shared.tsx`.
- [ ] Rename internal `Evidence` component to `JudgmentBasis`.

Compatibility export in `frontend/features/pc/views.tsx`:

```tsx
export * from "./views";
```

- [ ] Run:

```powershell
npm run typecheck
npm run test
```

Expected: PASS and no visual change.

---

## Task 3: Split PC Data by Page Domain

**Files:**
- Modify: `frontend/features/pc/data.ts`
- Create: `frontend/features/pc/data/*.ts`

- [ ] Create `data/company.ts` for `company`, `PcViewKey`, and nav metadata.
- [ ] Create `data/today.ts` for dashboard summary, task rows, and detail panel data.
- [ ] Create `data/workers.ts` for worker table rows.
- [ ] Create `data/contact.ts` for contact list and message drafts.
- [ ] Create `data/cases.ts` for risk case groups.
- [ ] Create `data/adminReview.ts` for Bayar review package.
- [ ] Create `data/judgment.ts` for judgment records.
- [ ] Keep `data.ts` as a barrel export:

```ts
export * from "./data";
```

- [ ] Run:

```powershell
npm run typecheck
npm run test
```

Expected: PASS.

---

## Task 4: Isolate PC Shell Workflow Bridge

**Files:**
- Modify: `frontend/features/pc/PcShell.tsx`
- Create: `frontend/features/pc/usePcWorkflowBridge.ts`
- Create: `frontend/features/pc/PcPreviewDrawer.tsx`

- [ ] Move workflow action handlers from `PcShell.tsx` into `usePcWorkflowBridge.ts`.
- [ ] Move `PcDrawer` and preview rendering into `PcPreviewDrawer.tsx`.
- [ ] Keep `PcShell.tsx` responsible only for route shell, nav, current view, and drawer/chat composition.

Target `PcShell.tsx` responsibilities:

```tsx
const { handleAction, infoPanel, closeInfoPanel, chatOpen, openChat, closeChat } = usePcWorkflowBridge();
return <PcPreviewDrawer panel={infoPanel} onClose={closeInfoPanel} />;
```

- [ ] Run:

```powershell
npm run typecheck
npm run test
```

Expected: PASS.

---

## Task 5: Reduce CSS Coupling

**Files:**
- Modify: `frontend/features/pc/PcShell.module.css`
- Optional create:
  - `frontend/features/pc/PcShell.layout.module.css`
  - `frontend/features/pc/PcDashboard.module.css`
  - `frontend/features/pc/PcTables.module.css`

- [ ] Group selectors by responsibility if keeping one file:
  - Shell/header/nav
  - Dashboard summary/detail panel
  - Tables
  - Cards
  - Drawer/chat
  - Responsive rules
- [ ] Remove unused selectors after component split.
- [ ] Keep visual behavior unchanged.

Verification:

```powershell
npm run typecheck
npm run build
```

Expected: PASS.

---

## Task 6: Unify Nguyen Demo Data

**Files:**
- Create: `frontend/features/demo/nguyenCase.ts`
- Modify: `frontend/components/mobile/demoTask.ts`
- Modify: PC data files that mention Nguyen V.

- [ ] Define one shared source:

```ts
export const nguyenCase = {
  workerName: "Nguyen V.",
  nationality: "베트남",
  nationalityCode: "VN",
  visaType: "E-9",
  dDay: 30,
  expiryDate: "2026.06.20",
  contractEndDate: "2026.07.01",
  missingDocuments: ["표준근로계약서 사본", "여권 사본"],
  channel: "Zalo",
  worksite: "화성 2공장",
  line: "조립라인",
  workLogId: "4789"
} as const;
```

- [ ] Replace repeated literals in PC/mobile data where the shared value is expected.
- [ ] Keep intentionally different display dates in unrelated records.

Run:

```powershell
npm run typecheck
npm run test
```

Expected: PASS.

---

## Task 7: Finish UI Review Artifacts

**Files:**
- Modify: `docs/ui-review/2026-05-13/capture-checklist.md`
- Modify: `docs/ui-review/2026-05-13/diff-notes.md`
- Add: `docs/ui-review/2026-05-13/current/mobile/*.png`

- [ ] Capture mobile current screenshots after refactor.
- [ ] Update PC/mobile table statuses from `대기` to one of:
  - `일치`
  - `차이 있음`
  - `후속 필요`
- [ ] Keep `current` screenshots only after code stabilizes.
- [ ] Record any known visual differences instead of hiding them.

Run:

```powershell
npm run build
```

Expected: PASS.

---

## Task 8: Final Verification and Commit

**Files:** all changed files from Tasks 1-7.

- [ ] Run:

```powershell
cd C:\WorkBridge\frontend
npm run typecheck
npm run test
npm run build
```

- [ ] Smoke routes:

```powershell
cd C:\WorkBridge
@('/dashboard','/hiring','/workers','/contacts','/visa','/documents','/evidence','/mobile/daily-briefing','/mobile-demo') | ForEach-Object {
  $r = Invoke-WebRequest -Uri "http://127.0.0.1:3000$_" -UseBasicParsing -TimeoutSec 10
  "$_ $($r.StatusCode)"
}
```

Expected: every route returns `200`.

- [ ] Commit:

```powershell
git add frontend docs/ui-review docs/superpowers/plans/2026-05-13-frontend-clean-code.md
git commit -m "refactor(frontend): clean up pc shell and mobile approval UI"
```

---

## Acceptance Criteria

- `views.tsx` no longer owns all PC screens.
- `PcShell.tsx` is mostly shell/composition, not workflow implementation.
- PC demo data is split by page domain.
- Nguyen values are shared between PC and mobile where expected.
- `Evidence`, `Handoff`, and `Citation` do not appear in user-facing UI text.
- Right-side dashboard detail panel still opens, closes, and reopens.
- Mobile approval flow still matches the five-screen target.
- Tests, typecheck, build, and route smoke pass.
- No real external send, government submit, or admin delivery is introduced.
