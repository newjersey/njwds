import { expect, test } from "@playwright/test";
import { STORYBOOK_URL } from "../../../../utils/config";
import { runA11ySuite } from "../../../../utils/runA11ySuite";

// Define all the story URLs and friendly names for reporting
const TEST_CASES = [
  {
    name: "Default",
    url: `/iframe.html?id=components-footer--default&viewMode=story`,
  },
  {
    name: "Big",
    url: `/iframe.html?id=components-footer--default&viewMode=story&args=variant:Big`,
  },
  {
    name: "Slim",
    url: `/iframe.html?id=components-footer--default&viewMode=story&args=variant:Slim`,
  },
];

runA11ySuite({
  suiteName: "Footer",
  include: ".usa-footer",
  cases: TEST_CASES,
});

// 320px is the WCAG reflow width; 481px is just past the mobile-lg breakpoint,
// where the footer switches to its column layout.
const REFLOW_WIDTHS = [320, 481];

test.describe("Footer responsive layout", () => {
  for (const { name, url } of TEST_CASES) {
    for (const width of REFLOW_WIDTHS) {
      test(`${name} does not overflow a ${width}px viewport`, async ({ page }) => {
        await page.setViewportSize({ width, height: 800 });
        await page.goto(`${STORYBOOK_URL}${url}`);
        await expect(page.locator(".usa-footer")).toBeVisible();

        const dimensions = await page.locator("html").evaluate((element) => ({
          clientWidth: element.clientWidth,
          scrollWidth: element.scrollWidth,
        }));

        expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth);
      });
    }

    test(`${name} aligns primary links with "Return to top" at 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 800 });
      await page.goto(`${STORYBOOK_URL}${url}`);

      // Where the text starts, which is inside any padding on the element
      const textLeft = (selector: string) =>
        page
          .locator(selector)
          .first()
          .evaluate(
            (element) =>
              element.getBoundingClientRect().left +
              parseFloat(getComputedStyle(element).paddingLeft),
          );

      expect(await textLeft(".usa-footer__primary-link")).toBe(
        await textLeft(".usa-footer__return-to-top a"),
      );
    });
  }

  for (const width of [320, 1280]) {
    test(`Slim separates the phone and email at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`${STORYBOOK_URL}/iframe.html?id=components-footer--slim&viewMode=story`);

      const links = page.locator(".usa-footer__address a");
      const phone = await links.first().boundingBox();
      const email = await links.last().boundingBox();

      expect(email!.x).toBeGreaterThan(phone!.x + phone!.width);
    });
  }
});
