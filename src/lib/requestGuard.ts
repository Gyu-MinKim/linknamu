// 이 사이트의 화면에서 보낸 요청인지 확인한다.
// 두 헤더 모두 브라우저가 직접 붙이며, 다른 사이트의 스크립트는 바꿀 수 없다
export function isSameOrigin(headers: Headers) {
  const fetchSite = headers.get("sec-fetch-site");
  if (fetchSite) return fetchSite === "same-origin";

  // Sec-Fetch-Site를 보내지 않는 브라우저는 Origin을 접속한 주소와 비교한다.
  // 프로토콜, 호스트, 포트가 모두 같아야 한다. 주소를 고정하지 않으므로
  // localhost(http)와 운영 도메인(https)에서 똑같이 동작한다
  const origin = headers.get("origin");
  const host = headers.get("host");
  // Vercel이 방문자가 쓴 프로토콜로 채우고, 로컬에서는 Next.js가 채운다
  const protocol = headers.get("x-forwarded-proto");
  if (!origin || !host) return false;
  if (protocol !== "https" && protocol !== "http") return false;
  try {
    return new URL(`${protocol}://${host}`).origin === origin;
  } catch {
    return false; // 주소로 해석할 수 없는 값
  }
}

export function isJson(headers: Headers) {
  const type = headers.get("content-type")?.split(";")[0].trim();
  return type?.toLowerCase() === "application/json";
}
