import type { FullConfig } from "@playwright/test";
import { isDeepStrictEqual } from "node:util";
import { SEED } from "./fakeMongo";

// 서버가 켜진 뒤 첫 시험 전에 한 번 실행된다.
// 가짜 DB의 값이 아니면, 저장 요청을 한 번도 보내지 않은 상태에서 전체를 중단한다
export default async function checkFakeServer(config: FullConfig) {
  const { baseURL } = config.projects[0].use;
  const res = await fetch(`${baseURL}/api/clicks`);
  if (!res.ok || !isDeepStrictEqual(await res.json(), SEED)) {
    throw new Error("가짜 DB에 연결된 서버가 아니어서 E2E 시험을 중단합니다.");
  }
}
