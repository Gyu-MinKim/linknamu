const securityHeaders = [
  {
    // 다른 사이트에 삽입, 기준 주소 변조, 플러그인 실행, 외부로의 폼 전송을 막는다.
    // 스크립트 제한은 테마 스크립트와 정적 페이지에 맞지 않아 넣지 않았다
    key: "Content-Security-Policy",
    value:
      "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
  },
  // frame-ancestors를 모르는 오래된 브라우저용
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // 쓰지 않는 기능만 끈다. 주소 복사와 공유창(clipboard-write, web-share)은 막지 않는다
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
