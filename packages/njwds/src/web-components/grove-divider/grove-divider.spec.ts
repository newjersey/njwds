/**
 * Divider color fallback chain
 *
 * The divider's color resolves, in order: --grove-divider-color (component override),
 * --grove-color-base (from @newjersey/tokens' CSS, when a consumer loads it), then
 * USWDS's compiled base color. Grove's Sass doesn't import tokens, so this guards
 * against the USWDS theme and the tokens package drifting apart.
 */
import { describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { compileAsConsumer } from "../../../build-scripts/compile-as-consumer.js";

const componentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(componentDir, "../../..");
const tokensJsonPath = path.resolve(projectRoot, "../tokens/build/json/tokens.json");

describe("grove-divider stylesheet", () => {
  test("falls back from --grove-divider-color to --grove-color-base to a base color matching tokens", () => {
    const tokens = JSON.parse(readFileSync(tokensJsonPath, "utf8"));
    const css = compileAsConsumer(path.join(componentDir, "grove-divider.scss"));

    expect(css).toContain(
      `border-top: 1px solid var(--grove-divider-color, var(--grove-color-base, ${tokens.color.base}));`,
    );
  }, 30_000);
});
