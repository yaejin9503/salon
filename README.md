# 우리 미용실

50대 미용실 사장님을 위한 손님 · 예약 · 매출 관리 앱 (MVP)

## 설계 원칙

- 표 대신 카드, 큰 글씨/버튼 — 태블릿 1순위 (아이패드 세로)
- "오늘" 중심 홈 화면 — 앱 켜면 오늘 할 일이 바로 보임
- 입력 최소화 — 시술/금액 프리셋 버튼화
- 단골 유지의 핵심: 모발 메모 + 대화 메모 (가족, 관심사)
- 3탭 안에 끝나는 "다녀감 기록" 플로우

## 세팅

1. Supabase 프로젝트 생성
2. `.env.local` 작성 — `.env.local.example` 참고:
   ```
   NEXT_PUBLIC_SUPABASE_URL=...
   NEXT_PUBLIC_SUPABASE_ANON_KEY=...
   ```
3. Supabase SQL 에디터에서 `supabase/schema.sql` 전체 실행
4. 설치/실행
   ```
   npm install
   npm run dev
   ```

## 페이지

| 경로                            | 설명                              |
| ------------------------------- | --------------------------------- |
| `/`                             | 오늘 매출/예약/생일               |
| `/customers`                    | 손님 목록 (이름·전화번호 검색)    |
| `/customers/new`                | 신규 등록                         |
| `/customers/[id]`               | 손님 상세 + 스타일 히스토리       |
| `/customers/[id]/edit`          | 정보 수정                         |
| `/customers/[id]/visits/new`    | 방문/시술 기록                    |
| `/appointments`                 | 예약 목록 (앞으로 50건)           |
| `/appointments/new`             | 예약 추가 (회원/비회원 모두 지원) |
| `/sales`                        | 오늘·주·월 매출, 시술별 TOP 5     |

## DB 스키마

- `customers` — 손님 정보 + 집계 컬럼 (`visit_count`, `total_spent`, `last_visit_date`)
- `visits` — 방문 1건 당 시술·금액·메모·사진. 트리거로 `customers` 자동 집계.
- `appointments` — 예약. 회원/비회원 모두 지원.

## 다음 단계 (초기 사용 후 보강할 것)

1. **사진 업로드** — Supabase Storage 연결 (스타일 히스토리 사진)
2. **인증** — 지금은 RLS 전체 허용. 사장님 1계정 이메일/비번 + 정책 제한
3. **문자 발송** — 생일 축하, 예약 리마인더 (solapi 연동)
4. **재방문 알림** — 염색 주기 기반 자동 알림
5. **PWA** — manifest + 아이콘 추가해서 "홈 화면에 추가" 지원
