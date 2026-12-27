// E2E 서버를 켤 때 먼저 불러와, 앱이 찾는 mongodb 패키지를 가짜로 바꿔 끼운다.
// 실제 드라이버가 실행되지 않으므로 어떤 DB에도 연결할 수 없다 (playwright.config.ts 참고)
import { registerHooks } from "node:module";

const fakeMongo = new URL("./fakeMongo.ts", import.meta.url).href;

registerHooks({
  resolve: (specifier, context, nextResolve) =>
    specifier === "mongodb"
      ? { url: fakeMongo, shortCircuit: true }
      : nextResolve(specifier, context),
});
