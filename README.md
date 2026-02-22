# Saju Life Curve

사주 기반 연도별 인생 굴곡 그래프 웹앱입니다.

## Tech Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Recharts

## Pages

- `/` 입력 페이지
  - 이름(닉네임), 성명, 성별, 생년월일시, 태어난 곳, 시간대 입력
  - 시간대 미입력 시 태어난 곳 기반 추정, 실패 시 `Asia/Seoul`
  - `POST /api/calc` 호출 후 결과를 `sessionStorage`에 저장하고 `/result` 이동
- `/result` 결과 페이지
  - 종합운/연애운/직업운/건강운/재물운/귀인운 전환
  - 연도별 라인차트(0~100), 대운 경계선 표시, 툴팁 상세 정보
  - 사주/오행/대운/세운 요약 및 구간별 설명 표시

## API

- `POST /api/calc`
  - 입력: 프로필/출생 정보
  - 출력: 프로필, 사주팔자, 오행, 대운/세운, 카테고리별 연도 점수 JSON

## 주요 파일 구조

```text
app/
  api/calc/route.ts
  page.tsx
  result/page.tsx
  globals.css
lib/saju/
  constants.ts
  engine.ts
  timezone.ts
  types.ts
```

## 실행 방법

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000` 접속.

## 검증 커맨드

```bash
npm run lint
npx tsc --noEmit
npm run build
```

## 계산 엔진 메모

- 본 프로젝트는 요구사항의 B전략(직접 구현)을 사용했습니다.
- 간지/사주팔자/세운/대운/십성/십이운성은 일관된 규칙 기반 계산으로 구현했습니다.
- 향후 정밀도 확장을 위해 `lib/saju/engine.ts`에 TODO 확장 지점을 남겼습니다.
