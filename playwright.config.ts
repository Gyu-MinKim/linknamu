import { defineConfig, devices } from "@playwright/test";

const port = 3100;
const baseURL = `http://127.0.0.1:${port}`;
const start = `npm run start -- -H 127.0.0.1 -p ${port}`;

export default defineConfig({
  testDir: "./tests/e2e",
  globalSetup: "./tests/support/checkFakeServer.ts",
  forbidOnly: !!process.env.CI,
  // 가끔 실패하는 시험을 숨기지 않도록 다시 시도하지 않는다
  retries: 0,
  // 모든 시험이 서버 하나의 가짜 DB를 함께 쓰므로 하나씩 실행한다
  workers: 1,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL,
    locale: "ko-KR",
    colorScheme: "light",
    trace: "retain-on-failure",
    launchOptions: {
      // 가로채지 못한 요청이 있어도 외부 주소를 찾을 수 없게 한다
      args: ["--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1"],
    },
  },
  projects: [
    {
      name: "desktop",
      use: { ...devices["Desktop Chrome"] },
      grepInvert: /@mobile/,
    },
    { name: "mobile", use: { ...devices["Pixel 7"] }, grepInvert: /@desktop/ },
  ],
  webServer: {
    // CI에서는 앞 단계에서 이미 빌드했다
    command: process.env.CI ? start : `npm run build && ${start}`,
    url: baseURL,
    reuseExistingServer: false,
    timeout: 180_000,
    env: {
      // Next.js는 .env.local을 자동으로 읽지만 여기서 정한 값이 우선한다.
      // 가짜로 바꿔 끼우지 못하더라도 아무 데도 연결되지 않는 주소를 쓴다
      MONGODB_URI: "mongodb://127.0.0.1:1/blocked",
      NEXT_PUBLIC_SITE_URL: "",
      NEXT_TELEMETRY_DISABLED: "1",
      NODE_OPTIONS:
        "--import ./tests/support/useFakeMongo.ts --disable-warning=MODULE_TYPELESS_PACKAGE_JSON",
    },
  },
});
