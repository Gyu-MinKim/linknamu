import type { Page, Route } from "@playwright/test";
import { links } from "@/lib/links";
import { card, expect, stayOnPage, test } from "./fixtures";

const [first, second] = links;
const API = "**/api/clicks";

// "0회"가 "10회"와 헷갈리지 않도록 앞의 글자까지 비교한다
const format = (count: number) => `클릭 ${count.toLocaleString("ko-KR")}회`;

async function savedCount(page: Page, id: string): Promise<number> {
  return (await (await page.request.get("/api/clicks")).json())[id] ?? 0;
}

// 서버 대신 시험이 직접 응답한다. 저장 요청은 원하는 때에 답하도록 모아 둔다
async function controlApi(page: Page, counts: () => Record<string, number>) {
  const saves: Route[] = [];
  await page.route(API, (route) => {
    if (route.request().method() === "GET") {
      return route.fulfill({ json: counts() });
    }
    saves.push(route);
  });
  return saves;
}

test("서버에 저장된 클릭 수를 표시한다", async ({ page }) => {
  await page.goto("/");
  for (const { id, title } of links) {
    await expect(card(page, title)).toContainText(
      format(await savedCount(page, id)),
    );
  }
});

test("링크를 누르면 새 탭이 열리고 클릭 수가 저장된다", async ({
  page,
  context,
  externalRequests,
}) => {
  await page.goto("/");
  const before = await savedCount(page, first.id);
  await expect(card(page, first.title)).toContainText(format(before));

  const opened = context.waitForEvent("page");
  await card(page, first.title).click();
  const tab = await opened;
  await expect(tab).toHaveTitle("외부 사이트 대역");
  expect(new URL(tab.url()).href).toBe(new URL(first.href).href);
  expect(externalRequests).toEqual([new URL(first.href).href]);

  await expect(card(page, first.title)).toContainText(format(before + 1));
  await expect.poll(() => savedCount(page, first.id)).toBe(before + 1);
});

test("연속으로 눌러도 화면과 저장된 값이 같다", async ({ page }) => {
  await page.goto("/");
  await stayOnPage(page);
  const before = await savedCount(page, second.id);
  await expect(card(page, second.title)).toContainText(format(before));

  for (let i = 0; i < 5; i++) await card(page, second.title).click();

  await expect(card(page, second.title)).toContainText(format(before + 5));
  await expect.poll(() => savedCount(page, second.id)).toBe(before + 5);
});

test("응답이 거꾸로 도착해도 숫자가 줄어들지 않는다", async ({ page }) => {
  const saves = await controlApi(page, () => ({ [first.id]: 10 }));
  await page.goto("/");
  await stayOnPage(page);
  const link = card(page, first.title);
  await expect(link).toContainText(format(10));

  for (let i = 0; i < 3; i++) await link.click();
  await expect(link).toContainText(format(13));
  await expect.poll(() => saves.length).toBe(3);

  for (const count of [13, 12, 11]) {
    const answered = page.waitForResponse(API);
    await saves.pop()!.fulfill({ json: { id: first.id, count } });
    await answered;
    await expect(link).toContainText(format(13));
  }
});

test("저장에 실패하면 되돌리고 실제 값을 다시 확인한다", async ({ page }) => {
  let server = 10;
  const saves = await controlApi(page, () => ({ [first.id]: server }));
  await page.goto("/");
  await stayOnPage(page);
  const link = card(page, first.title);
  await expect(link).toContainText(format(10));

  await link.click();
  await expect(link).toContainText(format(11));
  await expect.poll(() => saves.length).toBe(1);
  await saves.pop()!.fulfill({ status: 500, json: { error: "저장 실패" } });
  await expect(link).toContainText(format(10));

  // 저장은 됐지만 응답만 끊긴 경우
  await link.click();
  await expect.poll(() => saves.length).toBe(1);
  server = 11;
  const checked = page.waitForResponse(API);
  await saves.pop()!.abort();
  await checked;
  await expect(link).toContainText(format(11));
});

test("불러오는 동안 0회를 보여주지 않는다", async ({ page }) => {
  let respond = () => {};
  const waiting = new Promise<void>((resolve) => (respond = resolve));
  await page.route(API, async (route) => {
    await waiting;
    await route.fulfill({ json: { [first.id]: 10 } });
  });
  await page.goto("/");

  await expect(card(page, first.title)).toContainText("수 불러오는 중");
  await expect(card(page, first.title)).not.toContainText("회");
  respond();
  await expect(card(page, first.title)).toContainText(format(10));
  // 응답에 없는 링크는 아직 눌리지 않은 것
  await expect(card(page, second.title)).toContainText(format(0));
});

test("불러오지 못해도 링크는 쓸 수 있다", async ({ page }) => {
  await page.route(API, (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto("/");
  await expect(card(page, first.title)).toContainText("수를 불러오지 못함");
  await expect(card(page, first.title)).toHaveAttribute("href", first.href);
});
