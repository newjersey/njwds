/**
 * Divider color fallback chain
 *
 * The divider's color resolves, in order: --grove-divider-color (component override),
 * --grove-color-base (from @newjersey/tokens' CSS, when a consumer loads it), then
 * USWDS's compiled base color. This checks only that wiring; that USWDS's base matches
 * the tokens is covered for every color by build-scripts/theme-token-parity.spec.ts.
 */
import { describe, expect, test } from "vitest";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileAsConsumer, readUswdsColors } from "../../../build-scripts/compile-as-consumer.js";

const componentDir = path.dirname(fileURLToPath(import.meta.url));

describe("grove-divider stylesheet", () => {
  test("falls back from --grove-divider-color to --grove-color-base to USWDS base", () => {
    const uswdsColors = readUswdsColors();
    const css = compileAsConsumer(path.join(componentDir, "grove-divider.scss"));

    expect(css).toContain(
      `border-top: 1px solid var(--grove-divider-color, var(--grove-color-base, ${uswdsColors.base}));`,
    );
  }, 30_000);
});
