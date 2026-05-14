# 외고반장 UI/UX — Next.js 구현 기획서

> 작성일: 2026-05-13  
> 기준: Next.js 16 · App Router · TypeScript strict · Tailwind CSS 3.4 · CSS Modules · lucide-react

---

## 목차

1. 기술 스택 & 환경
2. 폴더 구조 전체 맵
3. 스타일링 전략
4. Server Component vs Client Component 분기 기준
5. 라우트 & 페이지 파일 목록
6. 화면별 컴포넌트 트리
7. API 패턴 (`lib/api.ts`)
8. Custom Hooks 설계
9. TypeScript 타입 정의 위치
10. 전역 CSS 변수 (Design Token)
11. 구현 우선순위 파일 목록

---

## 1. 기술 스택 & 환경

| 항목 | 값 |
|------|----|
| Next.js | `^16.2.6` (App Router) |
| React | `18.3.1` |
| TypeScript | `^5.9.3` (strict mode) |
| Tailwind CSS | `^3.4.19` (`preflight: false`) |
| CSS Modules | 복잡 레이아웃용 (`PcShell.module.css` 등) |
| 아이콘 | `lucide-react ^1.14.0` |
| 스타일 변수 | CSS Custom Properties (`globals.css`) |
| API Base | `NEXT_PUBLIC_API_BASE_URL` env (미설정 시 `/api/v1` fallback) |
| API Proxy | `next.config.mjs` rewrite → `http://127.0.0.1:8000/api/v1/*` |
| 개발 포트 | `3000` (localhost 127.0.0.1) |

### 환경변수 파일 (.env.local)

```bash
NEXT_PUBLIC_API_BASE_URL=http://127.0.0.1:8000/api/v1
```

> `NEXT_PUBLIC_` 접두사 없으면 브라우저에서 접근 불가. API 호출 관련 변수는 반드시 이 접두사 사용.

---

## 2. 폴더 구조 전체 맵

```
frontend/
├── app/                          # Next.js App Router (라우트 전용, 로직 최소화)
│   ├── layout.tsx                # 루트 레이아웃 (html/body, 메타데이터, 폰트)
│   ├── page.tsx                  # "/" → /dashboard redirect
│   ├── globals.css               # CSS 변수 + Tailwind import + 전역 reset
│   ├── dashboard/
│   │   └── page.tsx              # PcRoutePage 렌더
│   ├── hiring/
│   │   └── page.tsx              # PcRoutePage 렌더
│   ├── workers/
│   │   └── page.tsx              # PcRoutePage 렌더
│   ├── contacts/
│   │   └── page.tsx              # PcRoutePage 렌더
│   ├── visa/
│   │   └── page.tsx              # PcRoutePage 렌더
│   ├── documents/
│   │   └── page.tsx              # PcRoutePage 렌더
│   ├── evidence/
│   │   └── page.tsx              # PcRoutePage 렌더
│   ├── approvals/
│   │   └── page.tsx              # ApprovalsInbox 렌더
│   ├── admin/
│   │   └── page.tsx              # AdminOperationsPanel 렌더
│   ├── mobile/
│   │   └── daily-briefing/
│   │       └── page.tsx          # 모바일 브리핑 페이지
│   └── mobile-demo/
│       └── page.tsx              # 모바일 데모 진입점
│
├── features/                     # 도메인별 핵심 기능 모듈 (화면 로직 여기서)
│   ├── pc/                       # PC 쉘 & 뷰 전체
│   │   ├── PcShell.tsx           # ✅ 구현됨 — 사이드바+헤더+메인 레이아웃
│   │   ├── PcRoutePage.tsx       # ✅ 구현됨 — PcShell 래퍼
│   │   ├── PcShell.module.css    # ✅ 구현됨 — CSS Modules 스타일
│   │   ├── views.tsx             # ✅ 구현됨 — 각 탭 뷰 컴포넌트
│   │   ├── ui.tsx                # ✅ 구현됨 — 공통 UI 유틸 (Button, Badge 등)
│   │   └── data.ts               # ✅ 구현됨 — 타입 정의 + 목 데이터
│   │
│   ├── dashboard/                # 대시보드 & 브리핑
│   │   ├── DashboardShell.tsx    # ✅ 구현됨
│   │   ├── DailyBriefingPanel.tsx        # ✅ 구현됨
│   │   ├── DailyBriefingChatPanel.tsx    # ✅ 구현됨
│   │   ├── MobileDailyBriefingPanel.tsx  # ✅ 구현됨
│   │   ├── RouteOverview.tsx     # ✅ 구현됨
│   │   ├── mockData.ts           # ✅ 구현됨
│   │   ├── useAgentChat.ts       # ✅ 구현됨
│   │   └── useDailyBriefingWorkflow.ts   # ✅ 구현됨
│   │
│   ├── approvals/
│   │   └── ApprovalsInbox.tsx    # ✅ 구현됨 (API 연동)
│   │
│   ├── evidence/
│   │   └── EvidenceEventsPanel.tsx  # ✅ 구현됨 (부분)
│   │
│   ├── admin/
│   │   └── AdminOperationsPanel.tsx  # ✅ 구현됨
│   │
│   └── workers/                  # 🔴 미구현 — 신규 작성 필요
│       ├── WorkersPage.tsx           # 근로자 목록 페이지
│       ├── WorkerDetailPanel.tsx     # 우측 슬라이드 상세 패널
│       ├── WorkerTable.tsx           # 테이블 컴포넌트
│       └── useWorkers.ts             # 근로자 데이터 훅
│
├── components/                   # 화면 독립 공통 컴포넌트
│   └── mobile/                   # ✅ 모바일 전용 컴포넌트 구현됨
│       ├── MobileShell.tsx
│       ├── BottomNav.tsx
│       ├── MobileBriefingScreen.tsx
│       ├── MobileApprovalDemo.tsx
│       ├── MobileCard.tsx
│       ├── StatusBadge.tsx
│       └── ...
│
├── lib/
│   ├── api.ts                    # ✅ 구현됨 — 중앙 API 클라이언트
│   └── constants.ts              # (필요 시 공통 상수)
│
└── types/
    └── dailyBriefing.ts          # ✅ 구현됨 — API 응답 타입
```

### 아직 만들어야 할 파일 (현재 .gitkeep 상태)

```
features/workers/WorkersPage.tsx      — 근로자 목록 뷰
features/workers/WorkerDetailPanel.tsx — 상세 슬라이드
features/workers/useWorkers.ts        — 데이터 훅
app/login/page.tsx                    — 로그인 페이지 (미존재)
app/workers/[id]/page.tsx             — 근로자 개별 상세 라우트 (선택)
```

---

## 3. 스타일링 전략

현재 코드베이스는 **3가지 스타일 방식을 혼합** 사용합니다. 신규 작성 시 아래 기준을 따릅니다.

### 방식 1: CSS Custom Properties (Design Token) — 우선 사용

`app/globals.css`에 정의된 변수를 Tailwind arbitrary value 또는 인라인으로 사용.

```css
/* globals.css 현재 정의된 변수 */
:root {
  --ink:    #111827;   /* 기본 텍스트 */
  --muted:  #6b7280;   /* 보조 텍스트 */
  --line:   rgba(17,24,39,0.1); /* 구분선 */
  --paper:  #ffffff;   /* 카드 배경 */
  --field:  #f7f7f8;   /* 입력 배경 */
  --forest: #1b3fa0;   /* Primary (파랑) */
  --moss:   #10b981;   /* 성공/초록 */
  --amber:  #d97706;   /* 경고/주황 */
  --red:    #dc2626;   /* 오류/위험 */
  --blue:   #2563eb;   /* 링크/정보 */
  --violet: #6d5dfc;   /* 보조 포인트 */
  --teal:   #00a991;   /* 그라디언트 끝 */
  --shadow: 0 14px 34px rgba(15,23,42,0.08);
}
```

```tsx
// 사용 예시 (Tailwind arbitrary + CSS var)
<div className="bg-[var(--paper)] text-[var(--ink)] border border-[var(--line)]">
```

### 방식 2: CSS Modules — 복잡한 레이아웃에 사용

`features/pc/PcShell.module.css` 패턴 참조. 레이아웃 grid/flex 구조처럼 재사용성이 높고 복잡한 경우.

```tsx
import styles from "./MyFeature.module.css";

<div className={styles.shell}>
  <aside className={styles.sidebar}>...</aside>
  <main className={styles.main}>...</main>
</div>
```

```css
/* MyFeature.module.css */
.shell { display: flex; min-height: 100vh; }
.sidebar { width: 120px; flex-shrink: 0; }
.main { flex: 1; overflow-y: auto; }
```

### 방식 3: Tailwind Utility — 단순 간격/색상에 사용

> ⚠️ `preflight: false` — Tailwind 기본 reset이 비활성화되어 있습니다. `button`, `input` 등 기본 스타일이 브라우저 기본값 그대로입니다. 모든 인터랙티브 요소에 `font-family: inherit`을 명시해야 합니다.

```tsx
// 단순 간격, 텍스트 크기는 Tailwind 사용
<p className="text-sm text-gray-500 mt-2 mb-4">...</p>

// 색상은 CSS var 사용 권장 (일관성)
<button className="px-4 py-2 rounded-lg bg-[var(--forest)] text-white">
```

### cn() 유틸리티

`features/pc/ui.tsx`에 정의된 `cn()`을 공통 사용.

```ts
// features/pc/ui.tsx
export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

// 사용 예
<div className={cn(styles.card, isActive && styles.active, className)}>
```

---

## 4. Server Component vs Client Component 분기 기준

Next.js App Router에서 기본은 **Server Component**입니다. 아래 조건에 해당하면 파일 최상단에 `"use client"` 추가.

### Client Component로 만들어야 하는 경우

| 조건 | 예시 |
|------|------|
| `useState`, `useEffect`, `useCallback` 등 React Hook 사용 | 탭 전환, 슬라이드 패널 열기/닫기 |
| 클릭/입력 등 이벤트 핸들러 | 승인 버튼, 필터 버튼 |
| 브라우저 전용 API (`window`, `localStorage`) | 데모 데이터 fallback 감지 |
| useRouter, usePathname, useSearchParams | 사이드바 active 메뉴 |

### Server Component로 유지하는 경우 (기본값)

| 조건 | 예시 |
|------|------|
| 정적 레이아웃 | `app/layout.tsx`, `app/*/page.tsx` |
| 단순 마크업 렌더링 | 페이지 헤더, 설명 텍스트 |
| 서버 데이터 fetch (향후 RSC) | Worker 목록 초기 로드 |

### 현재 패턴

```
app/*/page.tsx         → Server Component (단순 feature 컴포넌트 import)
features/**/*.tsx      → "use client" (대부분 인터랙션 있음)
components/mobile/*.tsx → "use client"
lib/api.ts             → 순수 함수 (클라이언트 fetch)
```

### 예시: page.tsx ↔ feature 컴포넌트 분리

```tsx
// app/workers/page.tsx  ← Server Component
// 로직 없음, feature 컴포넌트만 import
import { WorkersPage } from "@/features/workers/WorkersPage";

export default function WorkersRoute() {
  return <WorkersPage />;
}
```

```tsx
// features/workers/WorkersPage.tsx  ← Client Component
"use client";

import { useState } from "react";
// ... 인터랙션 로직
```

---

## 5. 라우트 & 페이지 파일 목록

### App Router 라우트 전체

| URL | 파일 | 렌더 컴포넌트 | 비고 |
|-----|------|--------------|------|
| `/` | `app/page.tsx` | redirect → `/dashboard` | Server |
| `/dashboard` | `app/dashboard/page.tsx` | `PcRoutePage` → `PcShell` | Client |
| `/hiring` | `app/hiring/page.tsx` | `PcRoutePage` → `PcShell` | Client |
| `/workers` | `app/workers/page.tsx` | `PcRoutePage` → `PcShell` | Client |
| `/contacts` | `app/contacts/page.tsx` | `PcRoutePage` → `PcShell` | Client |
| `/visa` | `app/visa/page.tsx` | `PcRoutePage` → `PcShell` | Client |
| `/documents` | `app/documents/page.tsx` | `PcRoutePage` → `PcShell` | Client |
| `/evidence` | `app/evidence/page.tsx` | `PcRoutePage` → `PcShell` | Client |
| `/approvals` | `app/approvals/page.tsx` | `ApprovalsInbox` | Client |
| `/admin` | `app/admin/page.tsx` | `AdminOperationsPanel` | Client |
| `/mobile/daily-briefing` | `app/mobile/daily-briefing/page.tsx` | 모바일 브리핑 | Client |
| `/mobile-demo` | `app/mobile-demo/page.tsx` | 모바일 데모 | Client |
| `/login` | `app/login/page.tsx` | LoginPage | ⚠️ 미구현 |

### PC 뷰 라우팅 방식

모든 PC 화면은 URL 변경에도 `PcShell`이 유지되고, 내부에서 `usePathname()`으로 활성 뷰를 결정합니다.

```ts
// features/pc/PcShell.tsx 내부 라우팅 로직
const pathToView: Record<string, PcViewKey> = {
  "/dashboard": "today",
  "/hiring":    "hiring",
  "/workers":   "workers",
  "/contacts":  "contact",
  "/visa":      "cases",
  "/documents": "admin",
  "/evidence":  "judgment",
};
```

---

## 6. 화면별 컴포넌트 트리

### 6-1. PC 전체 트리

```
app/dashboard/page.tsx
└── features/pc/PcRoutePage.tsx
    └── features/pc/PcShell.tsx  ["use client"]
        ├── <header>  (Topbar)
        │   ├── 브랜드 로고 뱃지
        │   ├── 사업장 전환 버튼
        │   ├── 검색 바
        │   ├── 알림 버튼 (Bell 아이콘)
        │   └── 사용자 아바타
        ├── <nav>  (Sidebar)
        │   └── Link × 7  (lucide 아이콘 + 레이블)
        ├── <main>  (Content Area)
        │   └── renderView(activeView)  → 아래 뷰 중 하나
        └── DailyBriefingChatPanel  (chatOpen 시 오버레이)
```

### 6-2. 각 뷰 컴포넌트 트리

**TodayTasksView** (`features/pc/views.tsx`)
```
TodayTasksView
├── Card.briefing          — 브리핑 요약 카드
├── div.summaryGrid        — 요약 통계 7종 카드
│   └── button.summaryButton × 7  (클릭 → selectedSummaryId 변경)
├── div.filterButtons      — 우선순위/상태 필터
├── Card.tableWrap
│   └── <table>
│       ├── <thead>  (7컬럼 헤더)
│       └── <tbody>
│           └── <tr> × N  (클릭 → selectedWorkerId, detailOpen)
└── DetailPanel (조건부)    — 우측 상세 패널 [신규 구현]
    ├── PiiToggleButton
    ├── WorkerHeader
    ├── RiskSection
    ├── ScheduleSection
    ├── DocumentsSection
    └── ActionsSection
```

**HiringPreparationView**
```
HiringPreparationView
├── PageHeader
├── SummaryBanner
└── RecruitmentRequestCard × N
    ├── StatusColorBar (상단 3px)
    ├── CardHeader (유형/상태/마감일)
    ├── ReadinessBar
    ├── WorkforceChecklist
    └── ActionButtons
```

**WorkersView**
```
WorkersView
├── PageHeader + RegisterButton
├── StatsRow (4종 카드)
├── SearchInput
└── WorkersTable (Card)
    ├── TableHead
    └── TableBody
        └── WorkerRow × N  (클릭 → selectedId)
[+ Detail Panel (우측 sticky)]
```

**ContactView**
```
ContactView
├── PageHeader
└── ContactLayout (flex, 높이 calc)
    ├── ContactThreadList (260px)
    │   └── ThreadCard × N  (클릭 → selectedThreadId)
    └── DraftPreviewPanel (flex:1)
        ├── PanelHeader (이름/채널/상태)
        ├── ApprovalSafetyBanner
        ├── LangTabs (ko / vi / ...)
        ├── MessageDraftBox (pre 태그)
        ├── ResponseScenarioCards (3종)
        └── ActionBar (나중에보기 / 수정요청 / 보내기승인)
```

**CasesView**
```
CasesView
├── PageHeader
└── SeverityGroups (CRITICAL → HIGH → MEDIUM → LOW)
    └── SeveritySection × N
        ├── SeverityHeader (dot + 레이블 + 건수)
        └── CaseCard × N
            ├── CaseHeader (RiskPill + 제목 + 근로자 + ID)
            ├── CaseSummary
            └── TagRow (CitationTag × N + ActionTag × N)
```

**AdminReviewView** (행정사 검토)
```
AdminReviewView
├── PackageDocument (Card, flex:1)
│   ├── DocumentHeader (제목 + 승인대기 뱃지)
│   └── DocumentSections × 4
│       └── KvTable (key-value 테이블)
└── ActionSidebar (320px, sticky)
    ├── NextStepsCard
    │   ├── ApproveButton (solid)
    │   ├── ReviseButton (outlined)
    │   └── PdfExportButton (ghost)
    ├── CitationsCard
    └── ApprovalFlowCard (4단계 타임라인)
```

**JudgmentLogView** (판단 기록)
```
JudgmentLogView
└── Card (no-padding)
    ├── CardHeader (제목 + 필터 Chip)
    └── LogTable
        └── LogRow × N
            ├── Timestamp
            ├── EventTypeBadge
            ├── Actor
            ├── Summary
            └── CaseId
```

### 6-3. 승인 센터 트리

```
app/approvals/page.tsx
└── features/approvals/ApprovalsInbox.tsx  ["use client"]
    ├── InboxHeader (제목 + 대기건수 뱃지)
    ├── SafetyBanner
    ├── FilterTabs (승인대기 / 승인완료 / 전체)
    └── ApprovalItemCard × N
        ├── CardHeader (위험도 + 타입 + 상태 뱃지 + 제목 + 근로자)  ← 항상 표시
        └── [expanded 시]
            ├── SummaryText
            ├── CitationList
            │   └── CitationRow × N  (EvidenceGradePill + 법령명)
            ├── SafetyPrincipleBanner
            └── ActionButtons
                ├── ReviseButton  (outlined)
                └── ApproveButton  (solid, gradient)
```

### 6-4. 모바일 트리

```
app/mobile/daily-briefing/page.tsx
└── components/mobile/MobileShell.tsx  ["use client"]
    ├── MobileTopBar
    ├── [activeTab에 따라]
    │   ├── MobileBriefingScreen     — 홈 탭
    │   │   ├── BriefingBanner
    │   │   ├── ApprovalTaskCard × N
    │   │   └── AiChatFab
    │   ├── WorkersTab               — 근로자 탭 [신규]
    │   ├── ContactTab               — 컨택 탭 [신규]
    │   └── CasesTab                 — 케이스 탭 [신규]
    └── components/mobile/BottomNav.tsx
```

---

## 7. API 패턴 (`lib/api.ts`)

### 기본 fetch 패턴

```ts
// lib/api.ts

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "/api/v1";

// ① 안전한 GET fetch (에러를 throw하지 않고 ApiResult<T>로 반환)
export async function safeJsonFetch<T>(url: string): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      headers: { accept: "application/json" },
      cache: "no-store",  // 항상 최신 데이터
    });
    if (!response.ok) return { ok: false, error: `HTTP ${response.status}` };
    return { ok: true, data: await response.json() as T };
  } catch (error) {
    return { ok: false, error: error instanceof Error ? error.message : "unknown" };
  }
}

// ② 인증 헤더 포함 POST (Agent Chat, 승인 등)
export async function runDailyBriefing(companyId: string, date: string) {
  const response = await fetch(`${API_BASE_URL}/daily-briefings/run`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Company-Id": companyId,
      "X-User-Role": "manager",
      "X-User-Id": "manager_001",
    },
    body: JSON.stringify({ company_id: companyId, date }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}
```

### 신규 API 함수 추가 패턴

근로자, 케이스, 컨택 등 새 엔드포인트를 추가할 때 이 패턴을 따릅니다.

```ts
// lib/api.ts에 추가할 예시

// 근로자 목록
export async function getWorkers(companyId: string) {
  return safeJsonFetch<WorkerListResponse>(
    `${API_BASE_URL}/workers?company_id=${companyId}`
  );
}

// 케이스 목록
export async function getRiskCases(companyId: string) {
  return safeJsonFetch<RiskCaseListResponse>(
    `${API_BASE_URL}/cases?company_id=${companyId}`
  );
}

// 승인 처리 (APPROVAL_REQUIRED)
export async function approveItem(approvalId: string, reviewerId: string) {
  const response = await fetch(`${API_BASE_URL}/approvals/${approvalId}/approve`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reviewed_by: reviewerId }),
  });
  if (!response.ok) throw new Error(`Approve failed: HTTP ${response.status}`);
  return response.json();
}
```

### API Proxy 설정 (next.config.mjs)

```js
rewrites: async () => [{
  source: '/api/v1/:path*',
  destination: 'http://127.0.0.1:8000/api/v1/:path*',
}]
```

→ 프론트에서 `/api/v1/workers`로 호출하면 `http://127.0.0.1:8000/api/v1/workers`로 프록시.  
→ `CORS` 설정 없이 개발 가능.

### 데모 데이터 Fallback 패턴

```ts
// features/dashboard/useDailyBriefingWorkflow.ts 패턴 참조
const runBriefing = useCallback(async () => {
  setLoading(true);
  try {
    const data = await runDailyBriefingApi(companyId, date);
    setBriefing(data);
    setIsDemoData(false);  // API 성공 → 실데이터
  } catch {
    setBriefing(MOCK_BRIEFING);   // API 실패 → mock 데이터
    setIsDemoData(true);           // 데모 배너 표시
  } finally {
    setLoading(false);
  }
}, [companyId, date]);
```

---

## 8. Custom Hooks 설계

### 기존 훅 (이미 구현됨)

| 훅 | 파일 | 역할 |
|----|------|------|
| `useDailyBriefingWorkflow` | `features/dashboard/useDailyBriefingWorkflow.ts` | 브리핑 실행·승인·패키지·citation 전체 워크플로우 |
| `useAgentChat` | `features/dashboard/useAgentChat.ts` | AI 채팅 메시지 송수신 |

### 신규 구현 필요 훅

**`useWorkers`** — 근로자 목록 데이터

```ts
// features/workers/useWorkers.ts
"use client";
import { useCallback, useEffect, useState } from "react";
import { getWorkers } from "@/lib/api";
import type { Worker } from "@/types/workers";

export function useWorkers(companyId: string) {
  const [workers, setWorkers] = useState<Worker[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDemoData, setIsDemoData] = useState(false);

  const fetchWorkers = useCallback(async () => {
    setLoading(true);
    const result = await getWorkers(companyId);
    if (result.ok && result.data) {
      setWorkers(result.data.items);
      setIsDemoData(false);
    } else {
      setWorkers(DEMO_WORKERS);  // fallback
      setIsDemoData(true);
    }
    setLoading(false);
  }, [companyId]);

  useEffect(() => { void fetchWorkers(); }, [fetchWorkers]);

  return { workers, loading, error, isDemoData, refetch: fetchWorkers };
}
```

**`useApprovals`** — 승인 목록 & 처리 (ApprovalsInbox에 내장 예정)

```ts
// features/approvals/useApprovals.ts
export function useApprovals(companyId: string, statusFilter: ApprovalStatus | "all") {
  // 목록 조회, approve(), reject(), requestRevision() 제공
}
```

**`useRiskCases`** — 케이스 목록

```ts
// features/cases/useRiskCases.ts
export function useRiskCases(companyId: string) {
  // grouped by severity: CRITICAL/HIGH/MEDIUM/LOW
}
```

---

## 9. TypeScript 타입 정의 위치

### 기존 타입 (`types/dailyBriefing.ts`)

현재 대부분의 타입이 `types/dailyBriefing.ts` 한 파일에 있습니다.

주요 타입:
```ts
type DailyBriefingResult       // 브리핑 API 응답
type NextAction                // 추천 액션
type HandoffPreview            // 행정사 패키지 미리보기
type DocumentRequestDraft      // 서류 요청 초안
type ExternalDeliveryJob       // 외부 전달 작업
type EvidenceEvent             // Evidence Log 이벤트
type CitationDetail            // 법령 인용 상세
```

### 추가해야 할 타입 파일

```
types/
├── dailyBriefing.ts    ✅ 구현됨
├── workers.ts          ⚠️ 신규 작성 필요
│   ├── Worker
│   ├── WorkerDocument
│   └── WorkerListResponse
├── cases.ts            ⚠️ 신규 작성 필요
│   ├── RiskCase
│   ├── CaseSeverity ("CRITICAL"|"HIGH"|"MEDIUM"|"LOW")
│   └── RiskCaseListResponse
├── contacts.ts         ⚠️ 신규 작성 필요
│   ├── ContactThread
│   ├── MessageDraft
│   └── WorkerReply
└── approvals.ts        ⚠️ 신규 작성 필요
    ├── ApprovalItem
    ├── ApprovalStatus ("PENDING"|"APPROVED"|"REJECTED")
    └── ApprovalListResponse
```

### 타입 작성 원칙

```ts
// ✅ 올바른 예
type CaseSeverity = "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";

type Worker = {
  id: string;
  display_name: string;       // PII 마스킹된 표시명
  display_id: string;         // 표시용 ID (외국인등록번호 ❌)
  nationality_code: string;   // ISO 국가코드
  visa_type: string;
  visa_expiry: string;        // ISO date string
  contract_end: string;
};

// ❌ 금지 — raw PII 절대 포함하지 않음
type Worker = {
  alien_registration_number: string;  // ❌ PII
  full_name_ko: string;               // ❌ 실명
};
```

---

## 10. 전역 CSS 변수 (Design Token)

`app/globals.css`에서 정의하고 전체 앱에서 사용.

### 현재 정의된 변수 (기반 변수)

```css
:root {
  /* 텍스트 */
  --ink:    #111827;
  --muted:  #6b7280;

  /* 배경 */
  --paper:  #ffffff;
  --field:  #f7f7f8;

  /* 구분선 */
  --line:   rgba(17,24,39,0.1);

  /* 브랜드 컬러 */
  --forest: #1b3fa0;  /* primary blue */
  --moss:   #10b981;  /* green/success */
  --amber:  #d97706;  /* warning */
  --red:    #dc2626;  /* error/critical */
  --blue:   #2563eb;  /* info */
  --violet: #6d5dfc;  /* accent */
  --teal:   #00a991;  /* gradient end */

  /* 그림자 */
  --shadow: 0 14px 34px rgba(15,23,42,0.08);
}
```

### 추가로 필요한 변수 (globals.css에 추가 권장)

```css
:root {
  /* 위험도 tint backgrounds */
  --critical-bg: #FEF2F2;
  --critical-fg: #EF4444;
  --high-bg:     #FFF7ED;
  --high-fg:     #F97316;
  --medium-bg:   #FEFCE8;
  --medium-fg:   #EAB308;
  --low-bg:      #F0FDF4;
  --low-fg:      #10B981;

  /* 승인 상태 */
  --approval-pending-bg: #EFF6FF;
  --approval-pending-fg: #1D4ED8;

  /* 카드 테두리 */
  --card-border: rgba(17,24,39,0.08);

  /* Primary gradient */
  --gradient-primary: linear-gradient(135deg, var(--forest), var(--teal));
}
```

### Tailwind 커스텀 색상 (tailwind.config.js)

```js
// tailwind.config.js — 현재 설정
colors: {
  brand: {
    50: "#eff6ff",
    100: "#dbeafe",
    500: "#2563eb",
    600: "#1d4ed8",
    700: "#1e40af",
  },
  mint: "#00a6a6",
}

// Tailwind에서 사용 예
<div className="bg-brand-500 text-white">  // primary 버튼
<div className="bg-brand-50">              // 연한 파란 배경
```

---

## 11. 구현 우선순위 파일 목록

### P0 — 즉시 구현 (MVP 진입 필수)

```
app/login/page.tsx
features/auth/LoginForm.tsx
features/auth/useAuth.ts
app/layout.tsx  → 인증 guard 추가 (미인증 시 /login 리다이렉트)
```

```
app/workers/page.tsx  → WorkersPage import
features/workers/WorkersPage.tsx     — 목록 화면
features/workers/WorkerDetailPanel.tsx  — 상세 슬라이드
features/workers/WorkerTable.tsx     — 테이블 컴포넌트
features/workers/useWorkers.ts       — 데이터 훅
types/workers.ts
```

```
(CSV 업로드)
app/upload/page.tsx
features/upload/CsvUploadPage.tsx
features/upload/CsvPreviewTable.tsx
features/upload/useCsvUpload.ts
```

### P1 — 단기 구현

```
features/evidence/EvidenceEventsPanel.tsx  → 상세 모달 추가
features/cases/CasesPage.tsx               → (현재 views.tsx에 있는 CasesView 분리)
lib/api.ts  → getWorkers, getRiskCases, getContacts 함수 추가
types/workers.ts
types/cases.ts
types/contacts.ts
```

### P2 — 중기 구현

```
app/workers/[id]/page.tsx          → 근로자 개별 상세 라우트
features/settings/ProfilePage.tsx  → 사업장 프로필
features/notifications/NotificationSettings.tsx
components/ui/DemoDataBanner.tsx   → 재사용 가능한 글로벌 컴포넌트
components/ui/SafetyBanner.tsx
components/ui/ApprovalGate.tsx     → 승인 게이트 래퍼
```

---

## 부록: 컴포넌트 작성 템플릿

신규 feature 컴포넌트를 만들 때 이 구조를 따릅니다.

```tsx
// features/workers/WorkersPage.tsx
"use client";

import { useState } from "react";
import { cn } from "@/features/pc/ui";
import { useWorkers } from "./useWorkers";
import { WorkerTable } from "./WorkerTable";
import { WorkerDetailPanel } from "./WorkerDetailPanel";
import styles from "./WorkersPage.module.css";

const COMPANY_ID = process.env.NEXT_PUBLIC_DEFAULT_COMPANY_ID ?? "company_001";

export function WorkersPage() {
  const { workers, loading, isDemoData } = useWorkers(COMPANY_ID);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedWorker = workers.find((w) => w.id === selectedId) ?? null;

  return (
    <div className={styles.layout}>
      {/* 데모 데이터 배너 */}
      {isDemoData && (
        <div className={styles.demoBanner}>
          ⚠️ 데모 데이터 — 백엔드 연결 실패
        </div>
      )}

      {/* 메인 콘텐츠 */}
      <div className={cn(styles.main, selectedWorker && styles.mainWithPanel)}>
        <WorkerTable
          workers={workers}
          loading={loading}
          selectedId={selectedId}
          onSelect={setSelectedId}
        />
      </div>

      {/* 상세 패널 */}
      {selectedWorker && (
        <WorkerDetailPanel
          worker={selectedWorker}
          onClose={() => setSelectedId(null)}
        />
      )}
    </div>
  );
}
```

---

*기술 스택 변경 시 이 문서를 먼저 업데이트합니다.  
구현 시 `docs/API_CONTRACT.md`와 `docs/SECURITY_GUARDRAILS.md`를 반드시 함께 참조하세요.*
