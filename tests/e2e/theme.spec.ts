import { expect, test, themeButton } from "./fixtures";

for (const [system, other] of [
  ["light", "dark"],
  ["dark", "light"],
] as const) {
  test.describe(`시스템 설정이 ${system}일 때`, () => {
    test.use({ colorScheme: system });

    test("시스템 설정을 따르고, 직접 바꾸면 새로고침해도 유지한다", async ({
      page,
    }) => {
      const html = page.locator("html");
      const background = () =>
        html.evaluate((el) => getComputedStyle(el).backgroundColor);
      const expectTheme = (theme: string) =>
        theme === "dark"
          ? expect(html).toHaveClass(/dark/)
          : expect(html).not.toHaveClass(/dark/);

      await page.goto("/");
      await expectTheme(system);
      const before = await background();

      await themeButton(page).click();
      await expectTheme(other);
      expect(await background()).not.toBe(before);

      await page.reload();
      await expectTheme(other);

      await themeButton(page).click();
      await page.reload();
      await expectTheme(system);
      expect(await background()).toBe(before);
    });
  });
}
