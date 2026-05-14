# 외고반장 UI/UX 상세 기획서

> 작성일: 2026-05-13  
> 기준: 코드베이스 전체 분석 (frontend/, frontend-proto/, docs/ 포함)  
> 이 문서는 화면 설계·컴포넌트 스펙·인터랙션 플로우·상태 정의를 모두 포함합니다.

---

## 목차

1. 레이아웃 시스템
2. 글로벌 컴포넌트
3. 디자인 토큰
4. 화면별 상세 기획
   - 4-1. 오늘 할 일 (Dashboard)
   - 4-2. 채용 준비 (Hiring)
   - 4-3. 근로자 (Workers)
   - 4-4. 컨택 (Contacts)
   - 4-5. 케이스 (Visa/Cases)
   - 4-6. 행정사 검토 (Admin Package)
   - 4-7. 판단 기록 (Evidence Log)
   - 4-8. 승인 센터 (Approvals) — 모바일
   - 4-9. 모바일 홈
   - 4-10. 로그인
   - 4-11. CSV 업로드 (미구현)
5. 컴포넌트 스펙 사전
6. 인터랙션 상태 정의
7. 사용자 플로우 (End-to-End)
8. 에러·엣지 케이스
9. 접근성 체크리스트
10. 미결 기획 항목

---

## 1. 레이아웃 시스템

### 1-1. PC 쉘 레이아웃

```
┌──────────────────────────────────────────────────────────────────┐
│  TOPBAR  (height: 58px, sticky, backdrop-blur)                  │
│  [반 로고 32px] [구분선] [사업장명 버튼] [검색바 420px max] [알림] [아바타] │
├──────────────┬───────────────────────────────┬──────────────────┤
│  SIDEBAR     │  MAIN CONTENT                 │  DETAIL PANEL    │
│  (120px      │  (flex: 1, overflow-y: auto)  │  (460px, sticky) │
│   sticky)    │                               │  → 선택 시 표시   │
│              │                               │                  │
│  아이콘+텍스트│  각 화면 콘텐츠               │  근로자/케이스 상세│
│  7개 메뉴    │                               │  추천액션         │
│              │                               │  근거자료         │
└──────────────┴───────────────────────────────┴──────────────────┘
```

**TOPBAR 구성 요소**
- 좌: `[반 로고 뱃지 32×32px / R8] + 브랜드명 "외고반장" (fw:900, fs:20, ls:-0.02em) + 구분선 1×28px + 사업장 전환 버튼`
- 중: `검색 바 (min(420px, 30vw), R16, bg:#F8FAFC)` — 전역 검색 (근로자명, 케이스ID, 서류명)
- 우: `알림 아이콘 버튼 (뱃지 포함) + 사용자 아바타`

**SIDEBAR 구성 요소**
- 메뉴 아이콘 22×22px + 레이블 (fs:12.5, fw:600)
- 활성 상태: 좌측 3px accent bar + 배경 `rgba(0,102,255,0.06)` + 텍스트 `#1B3FA0`
- 비활성: 투명 배경, `var(--semantic-label-alternative)` 색상

**SIDEBAR 메뉴 목록**

| 순서 | 레이블 | 아이콘 | 경로 |
|------|--------|--------|------|
| 1 | 오늘 할 일 | CalendarCheck | /dashboard |
| 2 | 채용 준비 | UserRoundPlus | /hiring |
| 3 | 근로자 | Users | /workers |
| 4 | 컨택 | MessageSquare | /contacts |
| 5 | 케이스 | ClipboardList | /visa |
| 6 | 행정사 검토 | FileCheck2 | /documents |
| 7 | 판단 기록 | Clock3 | /evidence |

---

### 1-2. 모바일 쉘 레이아웃

```
┌─────────────────────────────┐
│  STATUS BAR                 │
├─────────────────────────────┤
│  TOPBAR  (로고 + 사업장명 + 알림)│
│  (height: 52px)              │
├─────────────────────────────┤
│                             │
│  MAIN CONTENT (scroll)      │
│  카드형 UI                  │
│  padding: 16px              │
│                             │
│                             │
├─────────────────────────────┤
│  BOTTOM TAB BAR             │
│  (홈/근로자/컨택/케이스/더보기) │
│  paddingBottom: 6px         │
│  + safe area inset          │
└─────────────────────────────┘
```

**하단 탭 구성**

| 탭 | 아이콘 | 뱃지 조건 |
|----|--------|----------|
| 홈 | House | 없음 |
| 근로자 | Users | 없음 |
| 컨택 | MessageSquare | 응답 도착 건수 |
| 케이스 | ClipboardList | 없음 |
| 더보기 | MoreHorizontal | 없음 |

활성 탭 색상: `#1B3FA0`, 비활성: `var(--semantic-label-alternative)`  
뱃지: `bg:#EF4444`, `color:#fff`, `min-width:15px`, `height:15px`, `fs:9`

---

### 1-3. 간격 시스템 (Spacing Scale)

| 토큰 | 값 | 주요 사용처 |
|------|-----|-----------|
| 2xs | 4px | 아이콘-텍스트 간격 |
| xs | 6px | 뱃지 내부 padding |
| sm | 8px | 카드 내부 섹션 간격 |
| md | 12px | 카드 padding |
| lg | 16px | 섹션 간격, 모바일 gutter |
| xl | 20px | 페이지 섹션 간격 |
| 2xl | 24px | 패널 padding |
| 3xl | 28px | 페이지 좌우 padding (PC) |

---

## 2. 글로벌 컴포넌트

### 2-1. 데모 데이터 배너

API 연결 실패 시 최상단 표시. 절대 생략 금지.

```
┌─────────────────────────────────────────────────────────────────┐
│  ⚠️  데모 데이터  |  백엔드 연결 실패. 샘플 데이터로 표시 중입니다.  │
└─────────────────────────────────────────────────────────────────┘
```

- 배경: `rgba(245,158,11,0.10)`, 테두리: `rgba(245,158,11,0.30)`
- 위치: Topbar 아래 sticky
- 숨기지 않음 (dismiss ❌)

---

### 2-2. 승인 필요 안전 배너

모든 초안 미리보기/승인 관련 패널에 반드시 포함.

```
🛡️  승인 전에는 외부로 발송되지 않습니다. AI는 판정자가 아니라 검토 도우미입니다.
```

- 배경: `rgba(27,63,160,0.07)`, 테두리: `rgba(27,63,160,0.18)`
- 색상: `#1B3FA0`, fs:13, fw:500

---

### 2-3. AI 채팅 패널

- 트리거: `?ai=1` URL 파라미터 or 우측 하단 FAB 버튼
- 위치: 우측 오버레이 (width: 420px)
- 내용: 자연어 질문 → `/api/v1/agent/chat` 호출 → 스트리밍 응답
- 응답에 RAG citation 인라인 포함
- 닫기: ESC or X 버튼

---

## 3. 디자인 토큰

### 3-1. 컬러

**시멘틱 텍스트**

| 토큰 | 용도 |
|------|------|
| `--semantic-label-normal` | 기본 본문 텍스트 |
| `--semantic-label-alternative` | 보조 설명, placeholder |
| `--semantic-label-neutral` | 중간 강조 (날짜, 부연) |
| `--semantic-label-strong` | 강조 텍스트 |

**시멘틱 상태**

| 토큰 | 색상값 | 용도 |
|------|--------|------|
| `--semantic-status-negative` | `#FF4242` | Critical, 오류 |
| `--semantic-status-cautionary` | `#FF9200` | Warning, High |
| `--semantic-status-positive` | `#00BF40` | 정상, 승인 완료 |
| `--semantic-primary-normal` | `#0066FF` | Primary 액션 |

**위험도 팔레트 (SEVERITY_PALETTE)**

| 등급 | dot 색상 | bg | fg | 표시 레이블 |
|------|---------|----|----|-----------|
| CRITICAL | `#EF4444` | `#FEE2E2` | `#7F1D1D` | 즉시 확인 |
| HIGH | `#F97316` | `#FFEDD5` | `#7C2D12` | 우선 확인 |
| MEDIUM | `#EAB308` | `#FEF9C3` | `#713F12` | 확인 필요 |
| LOW | `#10B981` | `#D1FAE5` | `#065F46` | 참고 |

**법령 인용 등급 팔레트 (EVIDENCE_GRADE)**

| 등급 | bg | fg | border | 의미 |
|------|----|----|--------|------|
| A | `rgba(0,102,255,0.10)` | `#0054D1` | `rgba(0,102,255,0.25)` | 법령·고시 |
| B | `rgba(0,191,64,0.10)` | `#006E25` | `rgba(0,191,64,0.25)` | 공식 안내 |
| C | `rgba(245,158,11,0.10)` | `#9C5800` | `rgba(245,158,11,0.25)` | 내부 패턴 |

---

### 3-2. 타이포그래피

| 용도 | font-size | font-weight | letter-spacing |
|------|-----------|-------------|----------------|
| 페이지 제목 | 22px | 700 | -0.02em |
| 섹션 제목 | 15–16px | 700 | -0.015em |
| 카드 본문 | 13–14px | 400–500 | 0 |
| 보조 텍스트 | 11.5–12px | 500 | 0 |
| 숫자 (D-day) | 24px | 800 | -0.03em |
| 모노 (ID, 번호) | 11–12px | 400 | 0 (font-variant: tabular-nums) |

---

### 3-3. 그림자 (Shadow)

| 토큰 | 용도 |
|------|------|
| `var(--shadow-small)` | 카드 기본 |
| `0 2px 12px rgba(29,78,216,0.07)` | 승인 대기 강조 카드 |
| `0 2px 8px rgba(27,63,160,0.28)` | Primary 버튼 |

---

## 4. 화면별 상세 기획

---

### 4-1. 오늘 할 일 (Dashboard)

**레이아웃**

```
┌─────────────────────────────────────────────────────────┐
│  BRIEFING CARD (full width)                             │
│  "반" 그라디언트 마크 / 브리핑 제목 / 케이스 카운트 요약 │
│  [생성시각 표시]  [다시 생성 버튼 (secondary)]          │
├─────────────────────────────────────────────────────────┤
│  SUMMARY GRID  (7열, gap:10px)                         │
│  [체류임박] [서류보완] [채용준비] [컨택대기] [응답도착] [승인대기] [행정사검토] │
├─────────────────────────────────────────────────────────┤
│  FILTER ROW 1  (우선순위)                               │
│  [전체] [즉시확인 1] [우선확인 3] [확인필요 2] [참고 1] │
│  FILTER ROW 2  (상태)                                   │
│  [전체 라인] [승인대기만] [서류보완 필요]                │
├─────────────────────────────────────────────────────────┤
│  TASK TABLE (Card 컨테이너, overflow:hidden)            │
│  thead: 근로자 / 국적·체류 / 체류만료 D-day / 계약종료 / 서류 / 위험도·케이스 / 다음처리 │
│  tbody: 근로자 행 (클릭 → 우측 Detail Panel 열림)       │
└─────────────────────────────────────────────────────────┘
```

**BRIEFING CARD 스펙**

```
bg: #fff / border: 1px solid var(--semantic-line-normal-alternative)
border-radius: 12px / padding: 20px 24px
layout: flex row, gap: 12px

좌: 그라디언트 마크 "반" (w:40px, h:40px, border-radius:10px, gradient: #2563eb→#00BFA5)
중:
  - 제목: fw:700, fs:15 ("오늘 브리핑이 준비되었습니다")
  - 부제: fs:13.5, color:label-alternative (케이스 수, 즉시확인/우선확인/승인대기 수)
우: 시각 표시 + [다시 생성] 버튼 (secondary variant, RefreshCcw 아이콘 16px)
```

**SUMMARY GRID 카드 스펙 (7종)**

```
각 카드:
  bg: #fff / border-radius: 12px / padding: 16px
  border: 1px solid var(--semantic-line-normal-alternative)
  box-shadow: 0 1px 4px rgba(0,0,0,0.04)
  flex-direction: column / gap: 10px
  cursor: pointer (클릭 시 해당 섹션으로 스크롤 + 필터 활성화)

내부 구조:
  [아이콘 타일 40×40 / R10 / 색상별 배경]
  [레이블 fs:11.5 / fw:500 / color:label-alternative]
  [숫자 fs:24 / fw:800 / ls:-0.03em / 색상 = 아이콘 색상]
  [상세 fs:11 / color:label-alternative]
```

**TASK TABLE 컬럼 상세**

| 컬럼명 | 너비 비율 | 내용 |
|--------|---------|------|
| 근로자 | 1.8fr | Avatar(36px) + 이름(fw:600) + 부서라인(보조) |
| 국적·체류 | 0.9fr | 국기 이모지 + 국적 + 체류자격 |
| 체류만료/D-day | 1fr | 날짜(tabular-nums) + D-day 배지 |
| 계약 종료 | 1fr | 날짜 + D-day 보조 |
| 서류 | 1fr | 서류 항목별 22×22px 색상 타일 (green/orange/red) |
| 위험도/케이스 | 1fr | RiskPill 컴포넌트 |
| 다음 처리 | 0.7fr | 추천 액션 버튼 |

**테이블 행 상태**

```
기본:     background: transparent
hover:    background: var(--semantic-fill-alternative)
선택:     background: rgba(0,102,255,0.04)
CRITICAL: 좌측 3px 세로 바 #EF4444 추가
```

**D-day 배지 (DDayBar 컴포넌트)**

```
D+N(초과):   bg:#FEE2E2, color:#7F1D1D, 아이콘: ⛔
D-0~D-30:   bg:#FFEDD5, color:#7C2D12
D-31~D-90:  bg:#FEF9C3, color:#713F12
D-91+:      bg:#F0F9FF, color:#1B3FA0
표시 없음:   color:label-alternative
```

---

### 4-2. 채용 준비 (Hiring)

**레이아웃**

```
┌───────────────────────────────────────────────────────┐
│  PAGE HEADER                                          │
│  제목: "채용 준비" (fs:22, fw:700)                    │
│  부제: "신규 고용 준비 상태를 점검합니다. 후보자 점수화나 추천은 하지 않습니다." │
├───────────────────────────────────────────────────────┤
│  SUMMARY BANNER                                       │
│  [그라디언트 아이콘 타일 36×36] + [진행 중 N건 / 검토필요 N건 / 준비중 N건] │
├───────────────────────────────────────────────────────┤
│  RECRUITMENT CARD × N (vertical stack, gap:16px)     │
│  각 카드: RecruitmentRequestCard 컴포넌트             │
└───────────────────────────────────────────────────────┘
```

**RecruitmentRequestCard 스펙**

```
container:
  bg: var(--semantic-background-elevated-normal)
  border: 1px solid var(--semantic-line-normal-neutral)
  border-radius: 16px / padding: 20px 22px
  box-shadow: var(--shadow-small)
  position: relative / overflow: hidden

상단 컬러바 (position:absolute, top:0, left:0, right:0, height:3px):
  review_required: gradient(#F59E0B → #FBBF24)
  in_progress:     gradient(#1B3FA0 → #00BFA5)

헤더 행:
  [채용유형 뱃지 E-9 · N명] [상태 뱃지] + 우: [마감일]

제목: fs:16, fw:700, ls:-0.015em
부제: fs:13, color:label-alternative + note(주황색)

ReadinessBar 컴포넌트:
  height: 6px / border-radius: 999 / overflow: hidden
  배경: var(--semantic-fill-alternative)
  채워진 바:
    pct >= 80: gradient(#10B981 → #059669)
    그 외:     gradient(#1B3FA0 → #00BFA5)
  레이블:
    pct >= 80: #006E25 / pct >= 50: #1B3FA0 / 그 외: #9C5800

WorkforceChecklist:
  각 태스크 행: 빈 체크박스(18×18, R5) + 텍스트 fs:13
  완료건: 우측 상단 "N/N 완료" 표시

하단 액션 버튼:
  [요청서 보기 (outlined)] [행정사 검토 요청 (outlined)]
  → "행정사 검토 요청" 클릭 시: 승인 센터로 항목 이동 (APPROVAL_REQUIRED)
```

**채용 상태 뱃지 (RecruitStatusBadge)**

| status | label | bg | color |
|--------|-------|----|-------|
| in_progress | 준비 중 | `rgba(59,130,246,0.12)` | `#1B3FA0` |
| review_required | 검토 필요 | `rgba(245,158,11,0.12)` | `#9C5800` |
| done | 완료 | `rgba(16,185,129,0.12)` | `#006E25` |

---

### 4-3. 근로자 (Workers)

**레이아웃**

```
┌───────────────────────────────────────────────────┐
│  PAGE HEADER  +  [근로자 등록 버튼 (outlined)]    │
├───────────────────────────────────────────────────┤
│  STATS ROW  (4열 그리드, gap:10px)               │
│  [전체 등록] [즉시·우선 확인] [서류 보완 필요] [정상] │
├───────────────────────────────────────────────────┤
│  SEARCH BAR (full width, R12, bg:F8FAFC)          │
├───────────────────────────────────────────────────┤
│  WORKERS TABLE (Card, no padding)                 │
│  thead: 근로자 / 국적·체류 / 체류만료 / 계약종료 / 서류현황 / 위험도 / 근속 │
│  tbody: 근로자 행 (클릭 → Detail Panel)           │
└───────────────────────────────────────────────────┘
```

**STATS 카드 스펙**

```
padding: 14px 16px / border-radius: 12px
bg: var(--semantic-background-elevated-normal)
border: 1px solid var(--semantic-line-normal-neutral)
레이블: fs:11.5, color:label-alternative
숫자: fs:26, fw:700, ls:-0.025em, lh:1
단위: fs:12, color:label-alternative
```

**WORKERS TABLE 행 상세**

```
grid-template-columns: 1.8fr 0.9fr 1fr 1fr 1fr 1fr 0.7fr
padding: 13px 18px / gap: 14px
border-bottom: 1px solid var(--semantic-line-normal-alternative)

근로자 컬럼:
  Avatar(36px, initial=이름 첫글자, hue=인덱스 기반 색상) + 이름(fw:600) + 영문명(fw:400, 보조)
  + 라인/부서(fs:12, 보조)

체류만료 컬럼:
  날짜 + D-day (DDayBar 컴포넌트)

서류 컬럼 (DocStatusTile):
  서류별 22×22px 타일 (R5)
  ok:      bg:rgba(0,191,64,0.12),  color:#006E25
  missing: bg:rgba(255,146,0,0.12), color:#9C5800
  expired: bg:rgba(255,66,66,0.12), color:#B00C0C
  타일 첫글자 표시 (예: P=여권, A=외국인등록증, C=계약서)

CRITICAL 행: position:absolute, left:0, top:0, bottom:0, width:3px, bg:#EF4444
```

**Detail Panel (우측 슬라이드, 460px)**

```
position: sticky / top: 60px / height: calc(100vh - 60px)
bg: var(--semantic-background-elevated-normal)
border-left: 1px solid var(--semantic-line-normal-neutral)
overflow-y: auto

[헤더]
  우: PII 마스킹 토글 버튼 + 닫기 버튼
  아바타 56px + 이름(fs:20, fw:700) + 국적·체류자격·근속(fs:13)
  + 부서라인 + 외국인등록번호 (기본: ●●●-●●●●●●● 마스킹 / 토글 시 원문)

PII 마스킹 토글 버튼 스펙:
  비활성: bg:fill-alternative, border:line-normal, color:label-alternative, [눈 아이콘] "PII 마스킹"
  활성:   bg:#FEE2E2, border:#EF4444, color:#7F1D1D, [눈 아이콘] "PII 표시 중"

[섹션: 현재 리스크] count 뱃지
  케이스별 카드 (위험도 배경색 적용)
  → 케이스 요약 + 법령 citation 태그

[섹션: 체류/계약]
  2열 그리드: 체류만료일/D-day + 계약종료일/D-day
  D-30 이내: 빨간색 강조

[섹션: 제출 서류] count 뱃지
  서류별 행: 아이콘 + 서류명 + 상태 뱃지 (확보됨/보완필요/만료)

[섹션: 추천 액션] count 뱃지
  액션별 카드:
    제목 + 대상 + 상태 뱃지
    [초안 보기] [검토 자료 보기] [승인] 버튼 (상황별 표시)
```

---

### 4-4. 컨택 (Contacts)

**레이아웃 (좌우 2분할)**

```
┌───────────────────────────────────────────────────────────────┐
│  PAGE HEADER  "메시지 관리"                                   │
│  부제: "근로자별 다국어 컨택 초안을 확인하고 승인합니다."       │
├────────────────────┬──────────────────────────────────────────┤
│  THREAD LIST       │  DRAFT PREVIEW PANEL                    │
│  (width: 260px)    │  (flex: 1)                              │
│  border-right      │                                         │
│  bg: background-   │  [패널 헤더]                            │
│  normal-alternative│    아바타/이름/국적/채널 + 상태뱃지     │
│                    │    승인 안전 배너                        │
│  [목록 헤더]       │                                         │
│  "컨택 목록 · N건" │  [언어 탭: 한국어 / Tiếng Việt / ...]  │
│                    │                                         │
│  스레드 카드 × N   │  [메시지 초안 내용 (pre 태그)]          │
│  (border-left      │    언어별 배경색 구분                   │
│   3px accent)      │  [예상 응답 시나리오 3종 카드]          │
│                    │                                         │
│                    │  [하단 액션바]                          │
│                    │    [나중에보기] [수정요청] [보내기승인]  │
└────────────────────┴──────────────────────────────────────────┘
height: calc(100vh - 260px) / min-height: 480px
border: 1px solid line-normal-neutral / border-radius: 16px / overflow: hidden
```

**ContactThreadList 스레드 카드 스펙**

```
padding: 14px 16px
border-bottom: 1px solid line-normal-alternative
border-left: 3px solid (선택: #1B3FA0 / 비선택: transparent)
bg: 선택 시 rgba(27,63,160,0.06)

아바타: 36×36, R999, gradient(#1B3FA0 → #6541F2), 이름 첫글자
이름 + 국기 + ChannelIcon (20×20)
최근 메시지: text-overflow: ellipsis / max-width 제한
ContactStatusBadge + 업데이트 시각
```

**ContactStatusBadge**

| status | label | bg | color |
|--------|-------|----|-------|
| draft | 초안 | `rgba(107,114,128,0.12)` | `#374151` |
| pending_approval | 승인 대기 | `rgba(245,158,11,0.12)` | `#9C5800` |
| sent | 발송 완료 | `rgba(59,130,246,0.12)` | `#1B3FA0` |
| replied | 응답 도착 | `rgba(16,185,129,0.12)` | `#006E25` |

**ChannelIcon (20×20, R5)**

| 채널 | 배경 | 색상 | 약자 |
|------|------|------|------|
| Zalo | `#0068FF` | 흰색 | Z |
| SMS | `#6B7280` | 흰색 | S |
| Kakao | `#FEE500` | `#3C1E1E` | K |
| WhatsApp | `#25D366` | 흰색 | W |

**DraftPreviewPanel 언어별 배경**

| 탭 | 메시지 배경 | 테두리 |
|----|-----------|--------|
| 한국어(ko) | `rgba(27,63,160,0.04)` | `rgba(27,63,160,0.16)` |
| 베트남어(vi) | `rgba(0,191,165,0.04)` | `rgba(0,191,165,0.16)` |

**ResponseScenarioCards (3종 그리드)**

| 시나리오 | 배경 | 테두리 | 텍스트 |
|---------|------|--------|--------|
| 긍정 응답 | `rgba(16,185,129,0.08)` | `rgba(16,185,129,0.24)` | `#006E25` |
| 추가 정보 요청 | `rgba(59,130,246,0.08)` | `rgba(59,130,246,0.24)` | `#1B3FA0` |
| 응답 지연 | `rgba(245,158,11,0.08)` | `rgba(245,158,11,0.24)` | `#9C5800` |

**하단 액션 바**

```
[나중에 보기 (ghost)] [수정 요청 (outlined)] [보내기 승인 (solid, gradient)]
→ "보내기 승인" 클릭 후: 버튼 → "✓ 승인됨" 초록 상태로 전환
→ 승인 시: Evidence Log 이벤트 생성
```

---

### 4-5. 케이스 (Visa/Cases)

**레이아웃**

```
┌───────────────────────────────────────────────────┐
│  PAGE HEADER  "리스크 케이스 · N건"               │
├───────────────────────────────────────────────────┤
│  SEVERITY GROUPS (위험도별 섹션 구분)             │
│                                                   │
│  ── CRITICAL ● N건 ───────────────────────────── │
│  [케이스 카드] × N                                │
│                                                   │
│  ── HIGH ● N건 ─────────────────────────────── │
│  [케이스 카드] × N                                │
│                                                   │
│  ── MEDIUM ● N건 ───────────────────────────── │
│  ...                                              │
└───────────────────────────────────────────────────┘
```

**섹션 구분선 헤더**

```
dot(8×8, R999) + 등급 레이블(fs:13, fw:700, color:fg) + 건수 뱃지(fs:12, bg:severity.bg)
border-bottom: 2px solid severity.bd / padding-bottom: 10px / margin-bottom: 10px
```

**CaseCard 스펙**

```
padding: 16px 20px / border-radius: 14px
bg: var(--semantic-background-elevated-normal)
border: 1px solid severity.bd

헤더 행:
  [RiskPill] + [케이스 제목 fs:15, fw:700] + [근로자 아바타+이름] + 케이스 ID (우측, mono fs:11)

케이스 요약: fs:13.5, color:label-neutral, lh:1.65

하단 태그 행:
  Citation 태그: fs:11.5, padding:3px 9px, R5
    → [등급 A/B/C (fw:700, primary-normal)] + 법령명
  Action 태그: fs:11.5, padding:3px 9px, R5, bg:rgba(0,102,255,0.07), color:primary
```

---

### 4-6. 행정사 검토 (Admin Package)

**레이아웃 (2열: 1fr + 320px)**

```
┌──────────────────────────────────────────┬────────────────┐
│  PACKAGE DOCUMENT (좌측, Card)           │  ACTION SIDEBAR│
│                                          │  (우측 sticky) │
│  [헤더]                                  │                │
│    "행정사 검토용 자료 · 초안"            │  [다음단계 카드] │
│    케이스명 + 생성시각 + 수신자           │   승인 버튼     │
│    [승인대기 뱃지]                        │   수정요청 버튼 │
│                                          │   PDF 내보내기 │
│  [문서 섹션 × 4]                         │                │
│    근로자 기본 정보 (마스킹)              │  [근거자료 카드] │
│    체류/계약 상태                        │   citation × 3 │
│    제출 서류                             │                │
│    근거 자료                             │  [승인 흐름 카드]│
│                                          │   4단계 타임라인│
│  [안내 박스 (grey)]                      │                │
│    마스킹·승인 안내 문구                  │                │
└──────────────────────────────────────────┴────────────────┘
```

**문서 섹션 스펙**

```
섹션 제목: fs:13, fw:700, border-bottom:2px solid label-strong, padding-bottom:6px
KV 테이블:
  key 컬럼: width:220px, fs:13, color:label-alternative, fw:500
  value 컬럼: fs:13.5, color:label-normal, font-variant-numeric: tabular-nums
  행 구분: border-bottom: 1px solid line-normal-alternative
  행 padding: 10px 0
```

**승인 흐름 타임라인 (4단계)**

```
1. 시스템 초안 생성   → state: done  (초록 원, 체크 아이콘)
2. 담당자 검토        → state: active (파랑 원, 번호)
3. 사장님 승인        → state: pending (회색 원, 번호)
4. 행정사 전달        → state: pending (회색 원, 번호)

done:    bg:#00BF40 / color:#fff
active:  bg:#0066FF / color:#fff
pending: border:1px solid line-normal / color:label-alternative
```

**주의 문구 (고정 표시)**

```
"승인 후에도 정부 포털 자동 제출은 수행하지 않습니다."
bg: 없음 / 아이콘: AlertCircle / color:label-alternative / fs:11.5
```

---

### 4-7. 판단 기록 (Evidence Log)

**레이아웃**

```
┌──────────────────────────────────────────────────────────────┐
│  CARD HEADER                                                 │
│  제목: "Evidence Log"                                        │
│  부제: "판단 근거, 승인 이력, 실행 이력이 append-only로 기록"│
│  필터 Chip 목록: [전체] [risk_flagged N] [citation_resolved N]│
├──────────────────────────────────────────────────────────────┤
│  LOG TABLE                                                   │
│  grid: 160px 180px 120px 1fr 80px                           │
│  타임스탬프 / 이벤트 타입 / 액터 / 요약 / 케이스ID          │
└──────────────────────────────────────────────────────────────┘
```

**이벤트 타입 색상 코딩**

| 타입 | bg | color |
|------|----|----|
| risk_flagged | `rgba(255,66,66,0.10)` | `#B00C0C` |
| citation_resolved | `rgba(0,102,255,0.08)` | `#0054D1` |
| action_drafted | `rgba(101,65,242,0.10)` | `#3A16C9` |
| briefing_emitted | `var(--semantic-fill-normal)` | `label-neutral` |
| approval_requested | `rgba(255,146,0,0.10)` | `#9C5800` |
| handoff_drafted | `rgba(0,191,64,0.10)` | `#006E25` |
| approval_granted | `rgba(16,185,129,0.12)` | `#006E25` |

**로그 행 스펙**

```
padding: 12px 20px / gap: 14px
font-size: 13 (기본)
타임스탬프: fs:12, font-variant-numeric:tabular-nums, color:label-alternative
이벤트 타입: font-family:mono, fs:11.5, fw:600, padding:2px 8px, R4
액터: fs:12, color:label-neutral
```

---

### 4-8. 승인 센터 (Approvals) — 모바일/PC 공용

**레이아웃**

```
┌───────────────────────────────────────────┐
│  HEADER                                   │
│  "승인 센터" + [대기 N건 뱃지 (파랑)]    │
│  부제: "AI가 생성한 액션을 검토하세요..."  │
├───────────────────────────────────────────┤
│  SAFETY BANNER (gradient blue)            │
│  🛡️ 승인해도 외부 전송 없음 — 내부 패키지만 │
├───────────────────────────────────────────┤
│  FILTER TABS                              │
│  [승인 대기 🔴N] [승인 완료] [전체]       │
├───────────────────────────────────────────┤
│  APPROVAL CARDS (vertical, max-w:760px)   │
│  ApprovalItemCard × N                     │
└───────────────────────────────────────────┘
```

**ApprovalItemCard 스펙**

```
container:
  bg: #fff / border-radius: 12px
  border: 1px solid (pending: #BFDBFE / 그 외: line-normal-alternative)
  border-left: 4px solid severity.dot
  box-shadow: pending 시 0 2px 12px rgba(29,78,216,0.07)

[접힌 상태 — 헤더만 표시]
  padding: 14px 18px / cursor: pointer
  [위험도 뱃지] [타입 뱃지] [상태 뱃지]
  제목: fs:14.5, fw:700
  근로자명 + 채널 + 요청시각 + 요청자
  우: chevron 아이콘 (접힘/펼침)

[펼친 상태 — 상세 내용]
  border-top: 1px solid line-normal-alternative
  padding: 14px 18px

  요약 텍스트: fs:13.5, lh:1.65
  [근거 자료 섹션]
    EvidenceGradePill + 법령명 + 출처
  [안전 원칙 배너 (주황)]
    🛡️ item.note 텍스트

  [액션 버튼 — pending 시]
    [수정 요청 (outlined)] [승인하기 (solid, gradient)]
    승인하기: bg:gradient(#1B3FA0 → #00BFA5), color:#fff, fw:700
    box-shadow: 0 2px 8px rgba(27,63,160,0.28)

  [완료 상태]
    "✓ 담당자 승인 · 날짜시각" 우측 정렬
```

**ApprovalStatusBadge**

| status | label | bg | fg |
|--------|-------|----|----|
| pending | 승인 대기 | `#EFF6FF` | `#1D4ED8` |
| approved | 승인 완료 | `#D1FAE5` | `#065F46` |
| rejected | 반려 | `#FEE2E2` | `#7F1D1D` |
| revised | 수정 요청 | `#F3E8FF` | `#6B21A8` |

---

### 4-9. 모바일 홈

**레이아웃**

```
┌─────────────────────────────┐
│  TOPBAR                     │
│  [반 로고] 외고반장  [알림]  │
├─────────────────────────────┤
│  BRIEFING BANNER            │
│  "오늘 브리핑 준비됨"        │
│  케이스 수 요약              │
├─────────────────────────────┤
│  승인 태스크 카드 × N        │
│  (ApprovalTaskCard)         │
│  세로 스크롤                │
├─────────────────────────────┤
│  [AI 채팅 FAB 버튼]          │
│  우하단 고정                │
├─────────────────────────────┤
│  BOTTOM TAB BAR             │
└─────────────────────────────┘
```

**ApprovalTaskCard (모바일) 스펙**

```
bg: 상태 색상 tint / border-radius: 16px
border: 1px solid 상태 border-color
border-left: 4px solid 상태 dot 색상

[상태 뱃지] + 제목 + 근로자 + D-day

완료 상태:
  bg: #F0FDF4 / border: rgba(16,185,129,0.3)
  ✓ 아이콘 + "승인 완료" 텍스트

하단 버튼:
  [초안 보기] [승인하기] — 가로 2분할
```

**모바일 AI 채팅 FAB**

```
우하단 fixed 위치 (bottom: 80px + safe-area, right: 16px)
원형 버튼 56×56px
bg: gradient(#1B3FA0, #00BFA5)
아이콘: 채팅 아이콘 / shadow: 0 4px 16px rgba(27,63,160,0.35)
→ 탭 시 전체화면 채팅 모달 열림
```

---

### 4-10. 로그인 (미구현 → 설계 필요)

**설계 방향**

```
┌─────────────────────────────────────────┐
│  로고 + "외고반장"                      │
│  부제: "외국인 고용 운영 OS"            │
├─────────────────────────────────────────┤
│  이메일 입력                            │
│  비밀번호 입력                          │
│  [로그인 버튼 (primary, full-width)]    │
├─────────────────────────────────────────┤
│  비밀번호 찾기 링크                     │
└─────────────────────────────────────────┘
```

- 인증: JWT (backend `/api/v1/auth`)
- 로그인 실패: 에러 메시지 인라인 표시
- 세션 만료: 자동으로 로그인 페이지로 리다이렉트

---

### 4-11. CSV 업로드 (미구현 → 설계 필요)

MVP 핵심 기능. 근로자 데이터 최초 입력 진입점.

**설계 방향**

```
┌────────────────────────────────────────────────────┐
│  "근로자 데이터 업로드"                            │
│  부제: "직원 정보 CSV를 업로드하면 체류만료 D-day와 │
│  서류 현황을 자동으로 분석합니다."                  │
├────────────────────────────────────────────────────┤
│  [드래그&드롭 영역]                               │
│  Click to upload / 또는 드래그                    │
│  CSV 형식 안내 + 템플릿 다운로드 링크             │
├────────────────────────────────────────────────────┤
│  [미리보기 테이블] (업로드 후 표시)               │
│  오류 행 빨간 하이라이트                          │
│  경고 메시지 인라인                               │
├────────────────────────────────────────────────────┤
│  [확인 후 업로드 (primary)] [취소]                │
└────────────────────────────────────────────────────┘
```

**CSV 필수 컬럼**

| 컬럼 | 필수 여부 | 형식 |
|------|---------|------|
| 이름 (표시명) | 필수 | 문자열 |
| 국적 | 필수 | 국가명 or ISO 코드 |
| 체류자격 | 필수 | E-9 등 |
| 체류만료일 | 필수 | YYYY-MM-DD |
| 계약종료일 | 권장 | YYYY-MM-DD |
| 담당 라인/부서 | 선택 | 문자열 |

---

## 5. 컴포넌트 스펙 사전

### Button

| variant | bg | color | border | hover |
|---------|-----|-------|--------|-------|
| solid (primary) | `#0066FF` | `#fff` | 없음 | `#005EEB` |
| outlined | `transparent` | `label-neutral` | `1px line-normal` | `fill-alternative` |
| ghost | `transparent` | `label-neutral` | 없음 | `fill-alternative` |
| tonal | `rgba(0,102,255,0.08)` | `#1B3FA0` | 없음 | `rgba(0,102,255,0.14)` |

사이즈: small(padding:6px 12px, fs:12.5), medium(padding:8px 16px, fs:14), large(padding:10px 20px, fs:14)  
border-radius: 8px (small/medium), 10px (large)

### Badge (인라인 카운터)

```
padding: 0 6px / height: 18px / border-radius: 999
bg: rgba(0,0,0,0.08) / color: 상속
fs: 11 / fw: 700
```

tone별 색상: gray / blue / red / orange / green

### RiskPill

```
padding: 3px 9px / border-radius: 999 / fs: 11.5 / fw: 700
CRITICAL: bg:#FEE2E2, color:#7F1D1D
HIGH:     bg:#FFEDD5, color:#7C2D12
MEDIUM:   bg:#FEF9C3, color:#713F12
LOW:      bg:#D1FAE5, color:#065F46
compact 모드: padding:2px 7px / fs:11
```

### Avatar

```
size: 22px (목록 인라인) / 36px (테이블 행) / 56px (상세 패널)
border-radius: 999
initial(첫글자) + hue(인덱스 기반 HSL 배경색)
fallback: 그라디언트 배경
```

### Card

```
bg: var(--semantic-background-elevated-normal)
border: 1px solid var(--semantic-line-normal-neutral)
border-radius: 16px (큰 카드) / 12px (일반 카드)
box-shadow: var(--shadow-small)
padding: 20px (기본) / padded=false 시 자체 지정
```

### StatusBadge (서류/승인 상태)

| tone | label 예시 | bg | color |
|------|-----------|----|----|
| approved | 확보됨 | `rgba(0,191,64,0.12)` | `#006E25` |
| pending | 보완 필요 | `rgba(245,158,11,0.12)` | `#9C5800` |
| expired | 만료 | `rgba(255,66,66,0.12)` | `#B00C0C` |
| info | 검토 필요 | `rgba(59,130,246,0.12)` | `#1B3FA0` |
| draft | 초안 | `rgba(107,114,128,0.12)` | `#374151` |

### Chip (Evidence 필터)

```
padding: 3px 10px / border-radius: 999 / fs: 12 / fw: 600
bg: fill-alternative / color: label-neutral
활성: bg: #1B3FA0, color: #fff
count 뱃지: 우측에 인라인
```

---

## 6. 인터랙션 상태 정의

### 6-1. 메시지 초안 상태 전이

```
[생성 없음]
    ↓ AI 생성
[draft] — 초안 생성됨, 담당자 미확인
    ↓ 담당자 검토 시작
[pending_approval] — 담당자 확인 중, 승인 대기
    ↓ 승인 클릭
[sent] — 외부 발송 완료 (실제 메시징 채널로 전송)
    ↓ 근로자 응답 수신
[replied] — 응답 도착, 해석 필요
    ↓ 해석 후 상태 업데이트 후보 확인
[closed] — 처리 완료
```

### 6-2. 행정사 패키지 상태 전이

```
[draft] — 시스템 생성 초안
    ↓ 담당자 검토
[pending_approval] — 담당자 검토 완료, 최종 승인 대기
    ↓ 승인
[ready] — 행정사 전달 준비 완료
    ↓ 수동 전달
[delivered] — 행정사에 전달 완료 (자동 전달 ❌)
```

### 6-3. 승인 태스크 상태 전이

```
[pending] → 승인 → [approved]
[pending] → 거절 → [rejected]
[pending] → 수정요청 → [revised] → 재생성 → [pending]
```

### 6-4. 케이스 위험도 (자동 계산)

```
CRITICAL: 체류만료 D-30 이하
HIGH:     체류만료 D-31~90 / 필수서류 누락
MEDIUM:   계약종료 D-30 이하 / 선택서류 누락
LOW:      일반 안내 사항
```

---

## 7. 사용자 플로우 (End-to-End)

### 플로우 A: 체류만료 처리 (가장 빈번한 케이스)

```
1. 담당자가 대시보드 접속
2. 오늘 브리핑 확인 → "체류기간 임박 2명" 카드 클릭
3. 테이블 필터: "즉시 확인" 선택 → 해당 근로자 행 클릭
4. 우측 Detail Panel 열림 → 현재 리스크(CRITICAL) + 체류만료일 확인
5. 추천 액션 "행정사 검토 자료 만들기" 클릭
6. 행정사 검토 화면으로 이동 → 자동 생성된 패키지 초안 확인
7. 근거 자료(RAG citation) A등급 법령 확인
8. 안내문 확인: "승인 후에도 정부 포털 자동 제출 없음"
9. [승인 후 검토 자료 확정] 클릭 → 승인 센터로 항목 이동
10. (모바일) 사장님이 승인 센터에서 ApprovalItemCard 확인 후 [승인하기]
11. 행정사 전달 준비 완료 → 수동으로 행정사에 전달
12. Evidence Log에 전체 이력 자동 기록
```

### 플로우 B: 다국어 메시지 발송

```
1. 담당자가 컨택 화면 접속
2. 스레드 목록에서 "서류 요청 대기" 스레드 선택
3. Draft Preview Panel: 한국어 원문 + 베트남어 번역 확인
4. 예상 응답 시나리오 3종 검토
5. 개인정보 수집 목적 / 제출 기한 포함 여부 확인
6. 수정이 필요하면 [수정 요청] → 내용 수정 후 재생성
7. [보내기 승인] 클릭 → 버튼 "✓ 승인됨"으로 전환
8. Evidence Log: message_drafted + approval_granted 이벤트 기록
9. 실제 Zalo/SMS 발송 (별도 채널 연동 또는 수동)
10. 근로자 응답 도착 시 스레드 status → replied
11. 응답 해석 패널: 한국어 번역 요약 + 서류 수신 여부 + 상태 업데이트 후보
12. 담당자 확인 후 상태 업데이트 확정
```

### 플로우 C: 신규 채용 준비

```
1. 채용 준비 화면 접속
2. 요청서 카드에서 준비 완료도(%) 확인
3. 남은 태스크 체크리스트 확인
4. [행정사 검토 요청] 클릭 → 승인 센터에 항목 추가
5. 승인 완료 후 행정사에 패키지 전달
```

---

## 8. 에러·엣지 케이스

### 8-1. API 연결 실패

| 상황 | 처리 방법 |
|------|----------|
| 백엔드 연결 불가 | 데모 fixture 표시 + 상단 "데모 데이터" 배너 |
| 특정 API만 실패 | 해당 섹션에 에러 토스트 + 재시도 버튼 |
| 타임아웃 | 로딩 스피너 제거 + "데이터를 불러오지 못했습니다" 인라인 표시 |

### 8-2. 빈 상태 (Empty States)

| 화면 | 빈 상태 문구 |
|------|-------------|
| 승인 센터 (승인 대기 없음) | "대기 중인 승인 건이 없습니다." |
| 컨택 (스레드 없음) | "컨택 항목을 선택하세요." (💬 이모지 포함) |
| Evidence Log (이벤트 없음) | "기록된 판단 이력이 없습니다." |
| 케이스 (리스크 없음) | "현재 처리 필요한 케이스가 없습니다. 👍" |
| 근로자 검색 결과 없음 | "검색 결과가 없습니다. 다른 키워드를 입력해보세요." |

### 8-3. PII 노출 방지

| 항목 | 처리 |
|------|------|
| 외국인등록번호 | `***-*******` (Detail Panel 토글로만 원문 노출) |
| 근로자 실명 | 표시명(display_name) 사용, raw DB 이름 표시 ❌ |
| 메시지 전문 | Evidence Log에 저장 안 함 |

### 8-4. 승인 완료 후 재승인 방지

```
승인 완료된 ApprovalItemCard:
  [승인하기] 버튼 제거
  "✓ 담당자명 승인 · 날짜시각" 텍스트로 대체
  border-left 색상 → #10B981
```

### 8-5. 금지 액션 호출 시

```
FORBIDDEN 응답 수신 시:
  UI에 에러 토스트 표시
  "이 작업은 외고반장 MVP의 금지 범위입니다."
  Detail Panel 내 해당 버튼 비활성화
```

---

## 9. 접근성 체크리스트

| 항목 | 요구사항 |
|------|---------|
| 색상 대비 | WCAG AA 기준 4.5:1 이상 (텍스트) |
| 위험도 표시 | 색상만으로 구분하지 않음 → 레이블 텍스트 함께 표시 |
| 버튼 | `aria-label` 필수 (아이콘만 있는 버튼) |
| 키보드 내비게이션 | Tab / Enter / Escape 지원 |
| 포커스 링 | 모든 인터랙티브 요소에 명시적 focus ring |
| 폼 필드 | label 연결 (for/id) |
| 로딩 상태 | `aria-live="polite"` 로딩 상태 알림 |
| 모달 | focus trap 적용, ESC로 닫기 |
| 테이블 | `th scope` 적용, caption 제공 |

---

## 10. 미결 기획 항목

| 항목 | 우선순위 | 비고 |
|------|---------|------|
| 로그인 / 회원가입 화면 | P0 | auth API 구현됨, UI만 없음 |
| CSV 업로드 화면 | P0 | MVP 필수 진입점 |
| 전역 검색 결과 화면 | P1 | Topbar 검색바 결과 표시 |
| 알림 설정 / 푸시 알림 | P1 | visa_alert_task 백엔드 있음 |
| 승인 완료 후 실제 메시지 발송 연동 | P1 | 현재 승인만 기록, 실발송 미연결 |
| PDF 내보내기 (행정사 패키지) | P1 | 버튼은 있으나 기능 미구현 |
| 근로자 개별 등록 폼 | P2 | CSV 외 개별 추가 |
| 사업장 프로필 관리 | P2 | 사업장 정보 수정 |
| 다크모드 | P3 | 토큰 구조는 대응 가능 |
| 반응형 태블릿 브레이크포인트 | P2 | PC / 모바일만 현재 대응 |
| 다국어 UI (관리자 화면) | P3 | 현재 한국어 전용 |
| 케이스 상세 모달 (확장) | P1 | 현재 카드 형태만 존재 |
| 컨택 채널 연동 상태 표시 | P2 | Zalo API 연결 여부 |

---

*이 문서는 코드베이스(frontend-proto, frontend, docs) 전체 분석 기준으로 작성되었습니다.  
실제 구현 시 백엔드 API Contract 문서(`docs/API_CONTRACT.md`)와 함께 검토하세요.*
