import type { Page } from "@playwright/test";
import type jsQR from "jsqr";
import { readFile } from "node:fs/promises";
import { profile } from "@/lib/profile";
import { siteUrl } from "@/lib/site";
import { expect, openShare, shareButton, test } from "./fixtures";

// 시험 화면에 QR 해독기를 넣고 PNG를 읽는다
async function decodeQr(page: Page, png: Buffer) {
  await page.addScriptTag({ path: require.resolve("jsqr") });
  return page.evaluate(async (base64) => {
    const { jsQR: decode } = window as unknown as { jsQR: typeof jsQR };
    const image = new Image();
    image.src = `data:image/png;base64,${base64}`;
    await image.decode();
    const size = 480;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const context = canvas.getContext("2d")!;
    context.drawImage(image, 0, 0, size, size);
    return decode(context.getImageData(0, 0, size, size).data, size, size)?.data;
  }, png.toString("base64"));
}

test.beforeEach(({ page }) => page.goto("/"));

test("닫기 버튼, ESC, 바깥 클릭으로 닫힌다", async ({ page }) => {
  const closeBy = {
    button: () => page.getByRole("button", { name: "닫기" }).click(),
    escape: () => page.keyboard.press("Escape"),
    backdrop: () => page.mouse.click(5, 5),
  };
  for (const close of Object.values(closeBy)) {
    const dialog = await openShare(page);
    await close();
    await expect(dialog).toBeHidden();
    await expect(shareButton(page)).toBeFocused();
  }
});

test("모달 안쪽을 눌러도 닫히지 않는다", async ({ page }) => {
  const dialog = await openShare(page);
  await dialog.getByRole("heading", { name: "공유하기" }).click();
  // 닫힘 애니메이션(0.15초)보다 오래 기다린 뒤에도 열려 있어야 한다
  await page.waitForTimeout(400);
  await expect(dialog).toBeVisible();
});

test("주소를 클립보드에 복사한다", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const dialog = await openShare(page);
  await dialog.getByRole("button", { name: "주소 복사" }).click();
  await expect(dialog.getByRole("status")).toHaveText("주소를 복사했어요");
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(siteUrl);
});

test("복사가 막히면 직접 복사하도록 알려준다", async ({ page }) => {
  await page.evaluate(() => {
    navigator.clipboard.writeText = () => Promise.reject(new Error("blocked"));
  });
  const dialog = await openShare(page);
  await dialog.getByRole("button", { name: "주소 복사" }).click();
  await expect(dialog.getByRole("status")).toContainText("복사하지 못했어요");
  await expect(dialog.getByText(siteUrl, { exact: true })).toBeVisible();
});

test("화면의 QR코드와 저장한 PNG가 모두 공개 주소를 담는다", async ({ page }) => {
  expect(new URL(siteUrl).protocol).toBe("https:");
  const dialog = await openShare(page);
  await expect(dialog.getByText(siteUrl, { exact: true })).toBeVisible();

  const canvas = dialog.locator("canvas");
  expect(await decodeQr(page, await canvas.screenshot())).toBe(siteUrl);

  const downloading = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "QR코드 저장" }).click();
  const download = await downloading;
  expect(download.suggestedFilename()).toBe("linknamu-qr.png");
  const png = await readFile(await download.path());
  expect(png.subarray(1, 4).toString()).toBe("PNG");
  expect(png.readUInt32BE(16)).toBeGreaterThanOrEqual(1024); // 이미지 너비
  expect(await decodeQr(page, png)).toBe(siteUrl);
});

test("@desktop PC에서는 다른 앱 공유 버튼을 숨긴다", async ({ page }) => {
  const dialog = await openShare(page);
  await expect(dialog.getByRole("button", { name: "다른 앱으로 공유" })).toHaveCount(0);
});

test("@mobile 휴대폰에서는 공유창에 제목과 주소를 넘긴다", async ({ page }) => {
  // 실제 공유창은 자동화할 수 없어, 넘기는 값만 확인한다
  await page.evaluate(() => {
    const shared: ShareData[] = [];
    Object.assign(window, { shared });
    Object.defineProperty(navigator, "share", {
      value: async (data: ShareData) => void shared.push(data),
    });
  });
  const dialog = await openShare(page);
  await dialog.getByRole("button", { name: "다른 앱으로 공유" }).click();
  expect(
    await page.evaluate(() => (window as unknown as { shared: ShareData[] }).shared),
  ).toEqual([{ title: `${profile.name} | 링크`, url: siteUrl }]);
});
