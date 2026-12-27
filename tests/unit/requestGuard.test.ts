import { describe, expect, it } from "vitest";
import { isJson, isSameOrigin } from "@/lib/requestGuard";

const SITE = "linknamu-tau-mocha.vercel.app";

type Sent = { proto?: string; host?: string; origin?: string; site?: string };

function check({ proto, host, origin, site }: Sent) {
  const headers = new Headers();
  if (proto) headers.set("x-forwarded-proto", proto);
  if (host) headers.set("host", host);
  if (origin) headers.set("origin", origin);
  if (site) headers.set("sec-fetch-site", site);
  return isSameOrigin(headers);
}

describe("Origin 비교: 같은 출처는 허용", () => {
  it.each<[string, Sent]>([
    ["localhost", { proto: "http", host: "localhost:3000", origin: "http://localhost:3000" }],
    ["127.0.0.1", { proto: "http", host: "127.0.0.1:3000", origin: "http://127.0.0.1:3000" }],
    ["IPv6 로컬 주소", { proto: "http", host: "[::1]:3000", origin: "http://[::1]:3000" }],
    ["같은 네트워크의 휴대폰", { proto: "http", host: "192.168.0.5:3000", origin: "http://192.168.0.5:3000" }],
    ["운영 도메인", { proto: "https", host: SITE, origin: `https://${SITE}` }],
    ["기본 포트를 적은 host", { proto: "https", host: `${SITE}:443`, origin: `https://${SITE}` }],
    ["대문자 host", { proto: "https", host: SITE.toUpperCase(), origin: `https://${SITE}` }],
  ])("%s", (_name, sent) => {
    expect(check(sent)).toBe(true);
  });
});

describe("Origin 비교: 하나라도 다르면 거절", () => {
  it.each<[string, Sent]>([
    ["https 사이트에 http 출처", { proto: "https", host: SITE, origin: `http://${SITE}` }],
    ["http 사이트에 https 출처", { proto: "http", host: "localhost:3000", origin: "https://localhost:3000" }],
    ["다른 포트", { proto: "http", host: "localhost:3000", origin: "http://localhost:4000" }],
    ["다른 사이트", { proto: "https", host: SITE, origin: "https://evil.example" }],
    ["운영 주소로 시작하는 다른 사이트", { proto: "https", host: SITE, origin: `https://${SITE}.evil.example` }],
    ["운영 주소를 계정처럼 넣은 사이트", { proto: "https", host: SITE, origin: `https://${SITE}@evil.example` }],
    ["다른 vercel.app 사이트", { proto: "https", host: SITE, origin: "https://other.vercel.app" }],
  ])("%s", (_name, sent) => {
    expect(check(sent)).toBe(false);
  });
});

describe("빠지거나 잘못된 헤더는 거절", () => {
  it.each<[string, Sent]>([
    ["헤더 없음", {}],
    ["Origin 없음", { proto: "https", host: SITE }],
    ["host 없음", { proto: "https", origin: `https://${SITE}` }],
    ["프로토콜 없음", { host: SITE, origin: `https://${SITE}` }],
    ["Origin이 null", { proto: "https", host: SITE, origin: "null" }],
    ["해석할 수 없는 host", { proto: "https", host: "a b", origin: "https://a b" }],
    ["프로토콜이 여러 개", { proto: "https,http", host: SITE, origin: `https://${SITE}` }],
    ["http가 아닌 프로토콜과 null", { proto: "foo", host: "x", origin: "null" }],
  ])("%s", (_name, sent) => {
    expect(check(sent)).toBe(false);
  });
});

describe("Sec-Fetch-Site가 있으면 그 값으로 판단", () => {
  const same = { proto: "https", host: SITE, origin: `https://${SITE}` };

  it("same-origin은 허용한다", () => {
    expect(check({ site: "same-origin" })).toBe(true);
  });

  it.each(["cross-site", "same-site", "none", "unknown"])(
    "%s은 Origin이 같아도 거절한다",
    (site) => {
      expect(check({ ...same, site })).toBe(false);
    },
  );
});

describe("Content-Type", () => {
  it.each([
    ["application/json", true],
    ["application/json; charset=utf-8", true],
    ["Application/JSON", true],
    ["text/plain", false],
    ["application/x-www-form-urlencoded", false],
    ["multipart/form-data; boundary=x", false],
    ["application/jsonp", false],
    ["text/plain; application/json", false],
  ])("%s → %s", (type, expected) => {
    expect(isJson(new Headers({ "content-type": type }))).toBe(expected);
  });

  it("없으면 거절한다", () => {
    expect(isJson(new Headers())).toBe(false);
  });
});
