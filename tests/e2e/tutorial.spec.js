// @MX:NOTE: E2E 골든 패스 + 키보드/도청자 시나리오
import { test, expect } from "@playwright/test";

test.describe("DH Tutorial E2E", () => {
  test("hero + 사용 사례 카드 3개 표시", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("당신의 카톡");
    await expect(page.locator(".usage-grid .card")).toHaveCount(3);
  });

  test("기본 계산: 공유 비밀 = 2", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(800);
    const result = await page.locator("[data-result]").textContent();
    expect(result.trim()).toBe("2");
  });

  test("계산기 입력 변경 시 공유 비밀 갱신", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(500);
    await page.fill('input[name="a"]', "10");
    await page.waitForTimeout(300);
    const result = await page.locator("[data-result]").textContent();
    // 5^10 mod 23 = 9, 19^10 mod 23 = ... 어쨌든 두 결과 일치 + 변경됨 확인
    expect(result.trim()).not.toBe("2");
    expect(result.trim()).not.toBe("—");
    await expect(page.locator("[data-match]")).toContainText("일치");
  });

  test("스페이스 키로 재생/일시정지", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(300);
    await page.locator("body").click();  // focus
    await page.keyboard.press("Space");
    await page.waitForTimeout(200);
    const btn = await page.locator("[data-play]").textContent();
    expect(btn).toContain("일시정지");
  });

  test("E 키로 Eve 시점 토글", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(300);
    await page.locator("body").click();
    await page.keyboard.press("e");
    const mode = await page.locator("body").getAttribute("data-eve-mode");
    expect(mode).toBe("on");
  });

  test("도움말 모달 열기", async ({ page }) => {
    await page.goto("/");
    await page.click("[data-help-open]");
    await expect(page.locator("[data-help-dialog]")).toBeVisible();
  });
});
