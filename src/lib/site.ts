// QR코드와 주소 복사에 쓰는 공개 주소.
// 로컬에서 만든 QR코드도 실제 사이트로 연결되도록 접속 중인 주소(localhost)를 쓰지 않는다.
// 주소가 바뀌면 아래 기본값을 고치거나 환경 변수 NEXT_PUBLIC_SITE_URL을 설정한다.
export const siteUrl = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://linknamu-tau-mocha.vercel.app"
).replace(/\/+$/, "");
