import { links } from "@/lib/links";
import { card, expect, photo, shareButton, test, themeButton } from "./fixtures";

test.beforeEach(({ page }) => page.goto("/"));

test("@desktop Tab으로 화면 순서대로 이동하고 초점이 보인다", async ({ page }) => {
  const order = [
    shareButton(page),
    themeButton(page),
    photo(page),
    ...links.map(({ title }) => card(page, title)),
  ];
  for (const target of order) {
    await page.keyboard.press("Tab");
    await expect(target).toBeFocused();
    await expect(target).toHaveCSS("outline-style", "solid");
    await expect(target).toHaveCSS("outline-width", "2px");
  }
});

test("@desktop 키보드만으로 테마를 바꾼다", async ({ page }) => {
  await themeButton(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveClass(/dark/);
  await page.keyboard.press("Space");
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("@desktop 모달이 열리면 초점이 안에 머물고, 닫으면 돌아온다", async ({ page }) => {
  await shareButton(page).focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "공유하기" });
  await expect(page.getByRole("button", { name: "닫기" })).toBeFocused();

  for (const key of ["Tab", "Shift+Tab"]) {
    for (let i = 0; i < 6; i++) {
      await page.keyboard.press(key);
      // 뒤 화면의 버튼이나 링크로 넘어가지 않아야 한다
      const behind = await page.evaluate(() =>
        document.activeElement!.matches("main button:not(dialog *), main a"),
      );
      expect(behind).toBe(false);
    }
  }

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(shareButton(page)).toBeFocused();
});
