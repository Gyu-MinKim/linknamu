import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getClicksCollection } from "@/lib/mongodb";
import { fakeDb } from "../support/fakeMongo";
import { resetDb } from "../support/resetDb";

beforeEach(resetDb);
afterEach(() => vi.unstubAllEnvs());

describe("DB 연결", () => {
  it("환경 변수의 주소로 연결하고, 오래 기다리지 않게 제한한다", async () => {
    vi.stubEnv("MONGODB_URI", "mongodb://127.0.0.1:1/other");
    await getClicksCollection();
    expect(fakeDb.clients()).toEqual([
      {
        uri: "mongodb://127.0.0.1:1/other",
        options: { serverSelectionTimeoutMS: 5000 },
      },
    ]);
  });

  it("동시에 여러 번 불러도 연결은 하나만 만든다", async () => {
    await Promise.all([getClicksCollection(), getClicksCollection()]);
    await getClicksCollection();
    expect(fakeDb.clients()).toHaveLength(1);
  });

  it("연결에 실패하면 버리고 다음 요청에서 다시 연결한다", async () => {
    fakeDb.failNextConnections(1);
    await expect(getClicksCollection()).rejects.toThrow("ECONNREFUSED");
    await expect(getClicksCollection()).resolves.toBeDefined();
    expect(fakeDb.clients()).toHaveLength(2);
  });

  it("환경 변수가 없으면 연결을 시도하지 않고 이유를 알린다", async () => {
    vi.stubEnv("MONGODB_URI", "");
    await expect(getClicksCollection()).rejects.toThrow("MONGODB_URI");
    expect(fakeDb.clients()).toHaveLength(0);
  });
});
