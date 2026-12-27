# 링크나무

내 모든 링크를 한 페이지에 모아두고, 하나의 URL로 공유하는 서비스입니다.

**사이트:** https://linknamu-tau-mocha.vercel.app

## 주요 기능

- **프로필과 링크 카드:** 이름, 소개, 사진과 SNS 링크를 한 페이지에 표시
- **클릭 수 집계:** 링크별 클릭 횟수를 MongoDB에 저장
- **공유:** QR코드 표시와 PNG 저장, 주소 복사, 휴대폰 공유창
- **공유 미리보기:** 메신저와 SNS에 주소를 붙이면 미리보기 이미지 표시
- **다크모드:** 시스템 설정을 따르고, 직접 전환하면 선택을 기억
- **반응형과 접근성:** 모바일 우선 화면, 키보드와 스크린 리더 지원

## 기술 스택

- Next.js 15 (App Router), React 18, TypeScript
- Tailwind CSS
- MongoDB Atlas
- Vercel
- Vitest, Playwright (테스트), GitHub Actions (CI)

## 시작하기

Node.js 20.19 이상이 필요합니다. 테스트를 실행하려면 22.18 이상이어야 합니다.

1. 패키지를 설치합니다.

   ```bash
   npm install
   ```

2. 프로젝트 폴더에 `.env.local` 파일을 만들고 환경 변수를 넣습니다. 이 파일은 커밋하지 않습니다.

   | 이름 | 필수 | 설명 |
   |---|---|---|
   | `MONGODB_URI` | 예 | MongoDB 연결 주소. 데이터베이스 이름까지 포함합니다. |
   | `NEXT_PUBLIC_SITE_URL` | 아니요 | QR코드와 주소 복사에 쓰는 공개 주소. 없으면 `src/lib/site.ts`의 기본값을 씁니다. |

3. 개발 서버를 실행하고 http://localhost:3000 을 엽니다.

   ```bash
   npm run dev -- -H 127.0.0.1
   ```

   `-H 127.0.0.1`은 같은 네트워크의 다른 기기가 개발 서버에 접속하지 못하게 합니다.

### 명령어

| 명령어 | 설명 |
|---|---|
| `npm run dev` | 개발 서버 실행 |
| `npm run build` | 프로덕션 빌드 |
| `npm run start` | 빌드한 결과 실행 |
| `npm run lint` | 코드 검사 |
| `npm run typecheck` | 타입 검사 |
| `npm test` | 단위·통합 테스트 |
| `npm run test:unit` | 단위 테스트만 |
| `npm run test:integration` | 통합 테스트만 |
| `npm run test:coverage` | 단위·통합 테스트와 커버리지 |
| `npm run test:e2e` | 프로덕션 빌드 후 E2E 테스트 |

## 테스트

| 종류 | 도구 | 확인하는 것 |
|---|---|---|
| 단위 (`tests/unit`) | Vitest | 클릭 수 계산, 요청 출처와 형식 검사 |
| 통합 (`tests/integration`) | Vitest | 클릭 수 API의 정상·거절·DB 장애 응답, DB 연결 재사용 |
| E2E (`tests/e2e`) | Playwright | 화면, 테마, 클릭 수, 공유와 QR코드, 반응형, 키보드 |

**어떤 테스트도 실제 DB나 외부 사이트에 접속하지 않으며, 환경 변수나 비밀키 없이 실행됩니다.**

- `mongodb` 패키지를 메모리에서만 동작하는 `tests/support/fakeMongo.ts`로 바꿔 끼웁니다. 앱이 DB에 새 명령을 쓰면 이 파일에도 추가해야 합니다.
- E2E는 가짜 DB의 값이 보일 때만 시작하고, 외부 링크는 가짜 페이지로 응답합니다.

### E2E 실행

처음 한 번은 시험용 브라우저를 설치합니다.

```bash
npx playwright install chromium
```

빌드 폴더(`.next`)를 함께 쓰므로 **개발 서버를 끈 뒤** 실행하세요. 실패하면 `npx playwright show-trace <trace.zip 경로>`로 과정을 다시 볼 수 있습니다.

### 커버리지

`clickCounts`, `requestGuard`, `mongodb`, 클릭 수 API를 재며, 90%보다 낮으면 실패합니다. 화면 컴포넌트는 E2E로 확인하므로 이 수치에 넣지 않습니다. 자세한 결과는 `coverage/index.html`에 있습니다.

실제 MongoDB의 권한과 동작, Vercel 방화벽, iPhone Safari, 휴대폰 공유창은 자동 테스트로 확인하지 않습니다.

### CI (GitHub Actions)

`main`에 push하거나 `main` 대상 PR을 만들면 `.github/workflows/ci.yml`의 두 작업이 동시에 실행됩니다.

1. 타입 검사 → 린트 → 단위 → 통합 → 커버리지
2. 프로덕션 빌드 → E2E

결과는 저장소의 Actions 탭과 PR에 표시되고, E2E가 실패하면 보고서를 7일간 보관합니다. 저장소에 등록할 비밀값은 없습니다.

Vercel 배포는 CI와 따로 동작하므로 **CI가 실패해도 `main`에 push한 코드는 배포됩니다.** 배포 전에 확인하려면 브랜치에서 PR을 만들고 CI가 통과한 뒤 병합하세요.

## 내용 바꾸기

| 바꿀 것 | 파일 |
|---|---|
| 이름, 소개, 사진 | `src/lib/profile.ts` |
| 링크 | `src/lib/links.ts` |
| 링크 아이콘 | `src/components/LinkIcon.tsx` |
| 공개 주소 | `src/lib/site.ts` |

- 프로필을 바꾸면 공유 미리보기 이미지 `src/app/opengraph-image.png`도 새로 만들어 교체해야 합니다.
- 링크의 `id`는 클릭 수를 저장하는 키이므로 바꾸지 마세요. 바꾸면 클릭 수가 0부터 다시 시작합니다.

## 폴더 구조

```
src/
├── app/           페이지, 전역 스타일, 공유 미리보기 이미지
│   └── api/clicks/  클릭 수 조회와 저장 API
├── components/    화면 컴포넌트
└── lib/           프로필, 링크, 공개 주소, DB 연결

tests/
├── unit/          단위 테스트
├── integration/   통합 테스트
├── e2e/           E2E 테스트
└── support/       가짜 DB와 테스트 준비
```

## 배포

`main` 브랜치에 push하면 Vercel이 자동으로 배포합니다. Vercel 프로젝트의 환경 변수에 `MONGODB_URI`를 등록해야 클릭 수가 표시됩니다.
