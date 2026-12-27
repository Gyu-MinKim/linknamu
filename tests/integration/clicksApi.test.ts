import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GET, POST } from "@/app/api/clicks/route";
import { fakeDb, INTERNAL_DETAIL, SEED } from "../support/fakeMongo";
import { resetDb } from "../support/resetDb";

const URL_ = "http://localhost:3000/api/clicks";
const JSON_HEADERS = {
  "content-type": "application/json",
  "sec-fetch-site": "same-origin",
};

function post(body: string, headers: Record<string, string> = JSON_HEADERS) {
  return POST(new Request(URL_, { method: "POST", headers, body }));
}

async function read(response: Response) {
  return { status: response.status, body: await response.json() };
}

beforeEach(() => {
  resetDb();
  vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => vi.restoreAllMocks());

describe("GET /api/clicks", () => {
  it("저장된 링크의 클릭 수를 돌려준다", async () => {
    expect(await read(await GET())).toEqual({ status: 200, body: SEED });
  });
});

describe("POST /api/clicks", () => {
  it("클릭 수를 1 올리고 바뀐 값을 돌려준다", async () => {
    expect(await read(await post('{"id":"github"}'))).toEqual({
      status: 200,
      body: { id: "github", count: 1002 },
    });
    expect(await read(await GET())).toEqual({
      status: 200,
      body: { ...SEED, github: 1002 },
    });
  });

  it("처음 눌린 링크는 1부터 시작한다", async () => {
    expect(await read(await post('{"id":"email"}'))).toEqual({
      status: 200,
      body: { id: "email", count: 1 },
    });
  });

  it("Sec-Fetch-Site가 없는 브라우저는 Origin으로 확인한다", async () => {
    const response = await post('{"id":"github"}', {
      "content-type": "application/json",
      host: "localhost:3000",
      origin: "http://localhost:3000",
      "x-forwarded-proto": "http",
    });
    expect(response.status).toBe(200);
  });

  it("id 외의 값은 무시한다", async () => {
    const response = await post('{"id":"github","count":9999,"$set":{"count":0}}');
    expect(await read(response)).toEqual({
      status: 200,
      body: { id: "github", count: 1002 },
    });
  });
});

describe("잘못된 요청은 저장하지 않고 거절", () => {
  afterEach(() => {
    expect(fakeDb.counts()).toEqual(SEED);
    expect(fakeDb.clients()).toHaveLength(0);
  });

  it.each([
    ["등록되지 않은 id", '{"id":"unknown"}'],
    ["대소문자가 다른 id", '{"id":"GITHUB"}'],
    ["id 없음", "{}"],
    ["null", "null"],
    ["배열", '["github"]'],
    ["배열로 감싼 id", '{"id":["github"]}'],
    ["NoSQL 연산자 $ne", '{"id":{"$ne":null}}'],
    ["NoSQL 연산자 $gt", '{"id":{"$gt":""}}'],
    ["객체 내부 이름", '{"id":"__proto__"}'],
    ["깨진 JSON", '{"id":'],
    ["빈 본문", ""],
  ])("400: %s", async (_name, body) => {
    expect(await read(await post(body))).toEqual({
      status: 400,
      body: { error: "알 수 없는 링크" },
    });
  });

  it.each([
    ["text/plain", { "content-type": "text/plain" }],
    ["폼", { "content-type": "application/x-www-form-urlencoded" }],
  ])("415: %s", async (_name, type) => {
    const response = await post('{"id":"github"}', { ...JSON_HEADERS, ...type });
    expect(await read(response)).toEqual({
      status: 415,
      body: { error: "지원하지 않는 형식" },
    });
  });

  it.each<[string, Record<string, string>]>([
    ["다른 사이트", { "sec-fetch-site": "cross-site" }],
    [
      "다른 Origin",
      {
        host: "localhost:3000",
        origin: "https://evil.example",
        "x-forwarded-proto": "http",
      },
    ],
    ["출처를 알 수 없음", {}],
  ])("403: %s", async (_name, headers) => {
    const response = await post('{"id":"github"}', {
      "content-type": "application/json",
      ...headers,
    });
    expect(await read(response)).toEqual({
      status: 403,
      body: { error: "허용되지 않은 요청" },
    });
  });
});

describe("DB 장애", () => {
  it.each([
    ["연결 실패", () => fakeDb.failNextConnections(1)],
    ["명령 실패", () => fakeDb.failOperations()],
  ])("%s: 500과 정해진 문구만 돌려준다", async (_name, breakDb) => {
    breakDb();
    const get = await GET();
    const getText = await get.text();
    resetDb();
    breakDb();
    const saved = await post('{"id":"github"}');
    const savedText = await saved.text();

    expect([get.status, JSON.parse(getText)]).toEqual([500, { error: "조회 실패" }]);
    expect([saved.status, JSON.parse(savedText)]).toEqual([500, { error: "저장 실패" }]);
    expect(getText + savedText).not.toContain(INTERNAL_DETAIL);
    expect(console.error).toHaveBeenCalledTimes(2);
    expect(fakeDb.counts()).toEqual(SEED);
  });

  it("연결이 돌아오면 다음 요청부터 정상으로 처리한다", async () => {
    fakeDb.failNextConnections(1);
    expect((await post('{"id":"github"}')).status).toBe(500);
    expect((await post('{"id":"github"}')).status).toBe(200);
  });
});
