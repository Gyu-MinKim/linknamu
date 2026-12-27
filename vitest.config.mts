import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const path = (relative: string) =>
  fileURLToPath(new URL(relative, import.meta.url));

export default defineConfig({
  resolve: {
    alias: {
      "@": path("./src"),
      // 모든 시험에서 실제 드라이버 대신 가짜를 쓴다
      mongodb: path("./tests/support/fakeMongo.ts"),
    },
  },
  test: {
    include: ["tests/{unit,integration}/**/*.test.ts"],
    env: { MONGODB_URI: "mongodb://127.0.0.1:1/blocked" },
    coverage: {
      provider: "v8",
      reporter: ["text", "html"],
      // 화면 컴포넌트는 E2E로 확인하므로 이 수치에 넣지 않는다
      include: [
        "src/lib/clickCounts.ts",
        "src/lib/requestGuard.ts",
        "src/lib/mongodb.ts",
        "src/app/api/**/*.ts",
      ],
      thresholds: { statements: 90, branches: 90, functions: 90, lines: 90 },
    },
  },
});
