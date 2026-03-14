PRD: 자산관리 SaaS (Asset + Ticket + RBAC)

버전: v0.1 (MVP)
메인 기술스택: Next.js (App Router) + Zod (입력 검증/스키마)

1) 제품 개요

회사용 자산(유형/무형)을 **등록–추적–순환(담당자 변경)**하고, 자산 관련 요청을 티켓으로 접수/처리하며, **역할 기반 권한(RBAC)**으로 접근을 통제하는 멀티테넌트 SaaS.

2) 목표(Goals)

자산 라이프사이클(등록 → 배정/회수 → 상태변경 → 폐기) 관리의 표준화

자산 담당자 변경(순환)과 이력(히스토리)의 정확한 기록

자산과 연결된 티켓 워크플로우로 요청 처리 추적성 확보

조직/카테고리/자산 단위 권한으로 운영 효율화(어드민/매니저/멤버)

QR 기반 현장 식별(스캔 → 자산 상세/티켓 생성)로 운영 속도 향상

3) 비목표(Non-goals, 추후)

결제/플랜 과금 기능(구독 결제, 인보이스) — “구독 형태”만 데이터 구조로 준비

Google Workspace 등 외부 디렉토리 동기화(조직도/유저) — 연동 고려한 확장성만 확보

재무회계 수준의 감가상각(세무/회계 기준 완전 대응) — MVP는 단순 감가(정액법 등) 옵션 수준

4) 사용자/권한 (Personas & RBAC)
역할 3종

Admin(어드민): 회사 전체에 대한 모든 권한(모든 리소스 CRUD + 권한 부여 + 초대)

Manager(매니저): 권한이 부여된 조직/카테고리/자산 범위 내에서 모든 CRUD + 티켓 처리

Member(멤버): 권한이 부여된 자산 조회만 가능(읽기 전용). 티켓 생성 권한은 정책 선택(기본은 “생성 가능” 권장, 단 처리/상태 변경 불가)

PRD 상 “멤버는 조회만”이 명시되어 있으므로 MVP는 멤버 티켓 생성도 제한(조회만)으로 두고, 옵션 플래그로 확장 가능하게 설계.

5) 핵심 엔티티(데이터 모델, 요약)

멀티테넌트 기준: Company(=Tenant)

5.1 Company / User / Membership

Company: id, name, plan(placeholder), createdAt

User: id, email, name, status(active/invited)

Membership: companyId, userId, role(Admin/Manager/Member), createdAt

Invitation: companyId, email, role, token, expiresAt, acceptedAt

5.2 Org / Category (권한 범위 단위)

OrgUnit: companyId, id, name, parentId(트리 구조), path

Category: companyId, id, name, type(IT/장비/사무용품 등), parentId(optional)

5.3 Asset

Asset: companyId, id, assetCode(내부 식별자), name, categoryId, orgUnitId(optional)

AssetKind: TANGIBLE / INTANGIBLE

공통 필드: manufacturer, model, serialNumber, purchaseDate, purchasePrice, status

Status 예시: InUse, InStock, Repair, Lost, Retired

QR: qrPayload(예: assetId 기반), qrImageUrl(or generated on demand)

5.4 Asset Assignment History (순환 핵심)

AssetAssignment: companyId, id, assetId, assigneeUserId, assignedAt, unassignedAt, note

원칙: “현재 담당자”는 unassignedAt is null 1건으로 표현(유니크 제약)

5.5 Depreciation (유형자산)

DepreciationPolicy: method(STRAIGHT_LINE), usefulLifeMonths, salvageValue(optional)

DepreciationSnapshot(옵션): 월별/분기별 장부가 계산 캐시(초기엔 on-the-fly 계산 가능)

5.6 Expirations / Renewals (무형자산)

IntangibleSchedule: assetId, scheduleType(DOMAIN/CERT/DOC/SUBSCRIPTION)

fields: expiresAt, renewalCycle(MONTHLY/YEARLY/ONE_TIME), autoRenew(bool), vendor, cost(optional), reminderDays[]

5.7 Ticket (자산 연결)

Ticket: companyId, id, title, description, assetId(optional), requesterUserId, assigneeUserId(optional)

Status: Open, InProgress, Resolved, Closed

Priority: Low/Medium/High/Urgent

ActivityLog: ticketId, actorUserId, type(comment/status_change/field_change), payload(json), createdAt

5.8 Audit Log (권장)

AuditLog: companyId, actorUserId, entityType, entityId, action(CREATE/UPDATE/DELETE), diff, createdAt

목적: 운영 추적/보안/컴플라이언스

6) 기능 요구사항 (MVP)
6.1 회사/계정/초대

FR-1 회사 생성

회사 생성자가 자동으로 Admin 멤버십 획득

회사별 플랜 필드 존재(결제 연동 전이라도 Plan = FREE/TRIAL/PRO 등 placeholder)

FR-2 이메일 초대 기반 계정 생성

Admin이 이메일/역할 입력 → 초대 메일 발송(토큰 링크)

초대 수락 시: 계정 생성(or 기존 계정 연결) + Membership 생성

초대 토큰 만료/재발급 지원

Acceptance

초대 링크 만료(예: 7일) 시 “재초대” 가능

동일 이메일 중복 초대 정책: 기존 미수락 초대는 갱신/무효화

6.2 자산 등록/조회/검색/수정

FR-3 자산 CRUD

유형/무형 구분 및 필수 필드 분기

카테고리 지정(필수), 조직 단위(optional)

자산 상태 변경(재고/사용중/수리/분실/폐기 등)

FR-4 자산 목록/검색

필터: 카테고리, 유형/무형, 상태, 담당자(현재), 조직, 만료 임박(무형)

정렬: 최신 등록, 만료일 임박, 상태, 담당자

Acceptance

동일 회사 내 assetCode 유니크

serialNumber 중복은 허용하되 경고 옵션(현장 현실 반영)

6.3 자산 “순환” (담당자 변경 + 이력)

FR-5 자산 배정/회수(담당자 매칭)

배정: assetId + assigneeUserId + note

회수: 현재 배정건 unassignedAt set

재배정: 기존 배정 자동 회수 후 신규 배정(원자적 처리)

FR-6 이력 조회

자산 상세에서 배정/회수 타임라인(담당자, 기간, 메모)

Acceptance

한 자산에 “현재 담당자”는 최대 1명

재배정 시 이력 누락 없이 assignedAt/unassignedAt 정확 기록

6.4 유형자산 감가상각(간소화)

FR-7 감가 정책 입력(옵션)

usefulLifeMonths, method(정액법), salvageValue(optional)

자산 상세에서 “현재 장부가(추정)” 표시

Acceptance

purchaseDate 누락 시 감가 계산 비활성

MVP는 회계 기준 완전 일치 보장 X (명확히 UI에 “추정” 표기)

6.5 무형자산 만료/갱신 트래킹

FR-8 만료일/갱신 주기 관리

expiresAt, renewalCycle(MONTHLY/YEARLY), vendor, cost(optional)

만료 임박 필터/대시보드 카드

(옵션) 리마인더: in-app 알림(이메일은 추후)

Acceptance

expiresAt는 미래/과거 모두 입력 가능(이미 만료된 항목 추적)

renewalCycle=MONTHLY/YEARLY 시 다음 갱신 예정일 계산 표시

6.6 QR 생성 및 라벨 인쇄

FR-9 자산별 QR 생성

QR payload 최소 구성: {companyId, assetId} 또는 서명된 토큰

QR 스캔 → 로그인 상태면 자산 상세로 라우팅, 미로그인이면 로그인 후 리다이렉트

FR-10 라벨 출력

자산 상세/목록에서 “라벨 PDF 생성”

라벨 내용: 자산명, assetCode, QR, (선택) 시리얼/카테고리

Acceptance

최소 A4 라벨 템플릿 1종 제공(그리드)

브라우저 인쇄 품질 고려(PDF 기반 권장)

6.7 티켓(요청 접수/처리) + 자산 자동 연결

FR-11 티켓 생성

자산 상세에서 “티켓 생성” 시 assetId 자동 연결

요청자(requester) 자동 지정

첨부파일은 MVP에서 optional(추후)

FR-12 티켓 처리

상태 변경(Open→InProgress→Resolved→Closed)

담당자 할당(Manager/Admin)

변경 이력(ActivityLog) 자동 기록

티켓에서 자산 상태 업데이트(옵션): 예) 수리 티켓 처리 시 Asset.status=Repair

Acceptance

티켓 상세에서 연결 자산 링크/요약 카드 표시

티켓 상태/담당자 변경 시 ActivityLog 생성

6.8 대시보드

FR-13 자산 현황 대시보드(회사 단위)

KPI 카드:

총 자산 수 / 사용중 / 재고 / 수리 / 분실 / 폐기

무형자산 만료 임박(예: 30일 이내) 수

열린 티켓 수(Open/InProgress)

차트(옵션): 카테고리별 분포, 상태별 분포

“최근 활동”: 최근 배정/회수, 최근 티켓 변경

Acceptance

Manager는 자신 권한 범위 내 데이터만 집계

Member는 대시보드 접근 정책 선택(기본: 제한)

7) 권한 정책(정밀 규칙)

리소스 단위: OrgUnit / Category / Asset 중 최소 1개 축으로 Manager 권한 범위를 지정 가능

7.1 Admin

모든 리소스 접근 + 회사 설정 + 초대/권한

7.2 Manager

Scope(범위) 테이블 예: ManagerScope(companyId, userId, scopeType, scopeId)

규칙:

자신에게 부여된 scope에 포함되는 Asset/Category/OrgUnit만 접근

접근 가능한 범위 내에서 Asset/Ticket CRUD 가능

멤버 초대는 불가(요구사항에 없으므로)

7.3 Member

부여된 Asset만 Read

(MVP) 티켓 조회/생성은 제한(요구사항 그대로). 추후 “요청만 생성” 옵션 확장.

8) 사용자 흐름(핵심 UX 플로우)

Admin 회사 생성 → 대시보드

카테고리/조직 구성 → 자산 등록

자산 상세 → QR 생성/라벨 출력

자산 배정(담당자 지정) → 이력 자동 누적

자산 관련 요청 발생 → 자산 상세에서 티켓 생성

Manager가 티켓 처리/상태 변경 → ActivityLog 기록 → 필요 시 자산 상태 업데이트

대시보드에서 만료 임박/열린 티켓/상태 분포 확인

9) 기술 요구사항 (Next.js App Router + Zod 중심)
9.1 아키텍처 제안

Next.js App Router

app/(auth)/ 로그인/초대수락

app/(dashboard)/ 자산/티켓/대시보드

Server Actions 또는 Route Handlers(/app/api/*) 혼용 가능

Zod

모든 입력(Form/Route/API)에 대해 Zod schema 단일 소스로 검증

공통 패턴: zod schema -> inferred type -> service layer

9.2 API(예시)

POST /api/companies 회사 생성

POST /api/invitations 초대 발송

POST /api/invitations/accept 초대 수락

GET/POST /api/assets

GET/PATCH/DELETE /api/assets/:id

POST /api/assets/:id/assign 배정/재배정

POST /api/assets/:id/unassign 회수

GET/POST /api/tickets

PATCH /api/tickets/:id 상태/담당자 업데이트

GET /api/dashboard 집계 데이터

9.3 QR/라벨

QR 생성: 서버에서 payload 서명(위변조 방지) 권장

라벨 PDF: 서버 사이드 렌더링(PDF) 또는 클라이언트 생성 중 택1

MVP 추천: 서버에서 PDF 생성(일관된 출력)

9.4 보안/데이터 보호

테넌트 격리: 모든 쿼리에 companyId 스코프 강제

데이터 암호화(요구사항):

최소: 민감 필드(예: serialNumber 등) at-rest 암호화(애플리케이션 레벨) 또는 DB 암호화 옵션 고려

감사로그(AuditLog)로 변경 추적

10) 유효성 검증 규칙(Zod 설계 포인트)

AssetCreateSchema

kind=TANGIBLE이면 purchaseDate/purchasePrice/DepreciationPolicy 허용

kind=INTANGIBLE이면 expiresAt/renewalCycle 필수(케이스별)

AssignmentSchema

assigneeUserId는 같은 company의 active user만 허용

TicketSchema

assetId가 있으면 접근권한 체크(서버에서)

11) KPI / 성공 지표

자산 등록 수(주/월)

자산 배정/회수 이벤트 수

티켓 처리 리드타임(Open→Resolved 평균)

만료 자산 “사전 처리율”(만료 전 갱신/정리 비율)

QR 스캔 → 자산 상세 전환율(운영 사용성 지표)

12) 롤아웃 계획(권장)

Phase 1 (MVP): 자산 CRUD + 배정 이력 + 티켓 + RBAC + QR + 라벨 + 기본 대시보드

Phase 2: 무형자산 리마인더 이메일/슬랙, 첨부파일, 고급 라벨 템플릿

Phase 3: Google Workspace 조직도 동기화, 결제/플랜, 회계 수준 감가상각 확장