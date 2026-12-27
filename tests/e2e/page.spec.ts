import { links } from "@/lib/links";
import { profile } from "@/lib/profile";
import { card, expect, photo, test } from "./fixtures";

test.beforeEach(({ page }) => page.goto("/"));

test("프로필과 페이지 정보를 표시한다", async ({ page }) => {
  await expect(page).toHaveTitle(`${profile.name} | 링크`);
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    profile.bio.join(" | "),
  );
  await expect(
    page.getByRole("heading", { level: 1, name: profile.name }),
  ).toBeVisible();
  for (const line of profile.bio) {
    await expect(page.getByText(line, { exact: true })).toBeVisible();
  }

  const image = photo(page).locator("img");
  await expect(image).toBeVisible();
  await expect
    .poll(() => image.evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0);
});

test("링크 카드가 순서대로 올바른 주소를 가리킨다", async ({ page }) => {
  await expect(page.getByRole("listitem")).toHaveCount(links.length);
  for (const [index, { title, href }] of links.entries()) {
    const link = page.getByRole("listitem").nth(index).getByRole("link");
    await expect(link).toContainText(title);
    await expect(link).toHaveAttribute("href", href);
    await expect(link.locator("svg")).toBeVisible();
  }
});

test("웹 링크는 안전하게 새 탭으로, 메일은 현재 탭으로 연다", async ({ page }) => {
  for (const { title, href } of links) {
    const link = card(page, title);
    if (href.startsWith("mailto:")) {
      await expect(link).not.toHaveAttribute("target");
    } else {
      expect(new URL(href).protocol).toBe("https:");
      await expect(link).toHaveAttribute("target", "_blank");
      await expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }
  }
});

test("사진을 누르면 키캡이 나왔다가 모두 사라진다", async ({ page }) => {
  await photo(page).click();
  await expect(page.locator(".keycap").first()).toBeAttached();
  await expect(page.locator(".keycap")).toHaveCount(0, { timeout: 15_000 });
});

test("화면을 여는 것만으로는 외부 사이트에 접속하지 않는다", async ({
  page,
  externalRequests,
}) => {
  await expect(card(page, links[0].title)).toContainText("회");
  expect(externalRequests).toEqual([]);
});

test("@desktop 페이지와 API에 보안 헤더가 있다", async ({ request }) => {
  for (const path of ["/", "/api/clicks"]) {
    const headers = (await request.get(path)).headers();
    expect(headers).toMatchObject({
      "content-security-policy":
        "frame-ancestors 'none'; base-uri 'self'; object-src 'none'; form-action 'self'",
      "x-frame-options": "DENY",
      "x-content-type-options": "nosniff",
      "referrer-policy": "strict-origin-when-cross-origin",
      "permissions-policy": "camera=(), microphone=(), geolocation=()",
    });
  }
});
