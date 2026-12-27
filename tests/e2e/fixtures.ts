import { test as base, expect, type Page } from "@playwright/test";

type Fixtures = {
  // 시험 중 브라우저가 열려고 한 외부 주소. 실제로는 접속하지 않는다
  externalRequests: string[];
  pageErrors: void;
};

export const test = base.extend<Fixtures>({
  externalRequests: [
    async ({ context, baseURL }, use) => {
      const requests: string[] = [];
      await context.route(
        (url) => url.origin !== baseURL,
        (route) => {
          requests.push(route.request().url());
          return route.fulfill({
            contentType: "text/html; charset=utf-8",
            body: "<title>외부 사이트 대역</title>",
          });
        },
      );
      await use(requests);
    },
    { auto: true },
  ],
  // 처리되지 않은 화면 오류가 하나라도 있으면 실패한다
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("pageerror", (error) => errors.push(error.message));
      await use();
      expect(errors).toEqual([]);
    },
    { auto: true },
  ],
});

export { expect };

export const card = (page: Page, title: string) =>
  page.getByRole("link", { name: title });

export const shareButton = (page: Page) =>
  page.getByRole("button", { name: "페이지 공유" });

export const photo = (page: Page) =>
  page.getByRole("button", { name: /프로필 사진/ });

export const themeButton = (page: Page) =>
  page.getByRole("button", { name: /모드로 전환/ });

export async function openShare(page: Page) {
  await shareButton(page).click();
  const dialog = page.getByRole("dialog", { name: "공유하기" });
  await expect(dialog).toBeVisible();
  return dialog;
}

// 새 탭을 열지 않고 클릭만 시험한다. 클릭 수 저장은 그대로 실행된다
export async function stayOnPage(page: Page) {
  await page.evaluate(() =>
    document.addEventListener("click", (event) => event.preventDefault(), true),
  );
}
