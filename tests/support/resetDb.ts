import { fakeDb } from "./fakeMongo";

// 가짜 DB의 값과 앱이 보관해 둔 연결(src/lib/mongodb.ts)을 모두 처음으로 되돌린다
export function resetDb() {
  fakeDb.reset();
  delete (globalThis as { mongoClientPromise?: unknown }).mongoClientPromise;
}
