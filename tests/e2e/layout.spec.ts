import { links } from "@/lib/links";
import { card, expect, openShare, photo, shareButton, test, themeButton } from "./fixtures";

const sizes = [
  { name: "작은 휴대폰", width: 320, height: 568 },
  { name: "휴대폰", width: 390, height: 844 },
  { name: "휴대폰 가로", width: 640, height: 340 },
  { name: "태블릿", width: 768, height: 1024 },
  { name: "PC", width: 1440, height: 900 },
];

for (const { name, width, height } of sizes) {
  test(`@desktop ${name}(${width}×${height})에서 화면을 벗어나지 않는다`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    const overflow = () =>
      page.evaluate(() => {
        const { scrollWidth, clientWidth } = document.documentElement;
        return scrollWidth - clientWidth;
      });
    expect(await overflow()).toBe(0);

    const targets = [
      shareButton(page),
      themeButton(page),
      photo(page),
      ...links.map(({ title }) => card(page, title)),
    ];
    for (const target of targets) {
      const box = (await target.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);
      // 손가락으로 누르기 쉬운 최소 크기
      expect(Math.min(box.width, box.height)).toBeGreaterThanOrEqual(44);
    }
    // 넓은 화면에서도 카드가 지나치게 늘어나지 않고 가운데에 있다
    const box = (await card(page, links[0].title).boundingBox())!;
    expect(box.width).toBeLessThanOrEqual(448);
    expect(Math.abs(box.x + box.width / 2 - width / 2)).toBeLessThanOrEqual(10);

    const dialog = await openShare(page);
    for (const button of await dialog.getByRole("button").all()) {
      await button.scrollIntoViewIfNeeded();
      await expect(button).toBeInViewport({ ratio: 1 });
      expect((await button.boundingBox())!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await overflow()).toBe(0);
  });
}
