/**
 * Divider color fallback chain
 *
 * The divider's color resolves, in order: --grove-divider-color (component override),
 * --grove-color-base (from @newjersey/tokens' CSS, when a consumer loads it), then a
 * hex compiled in from the tokens package's Sass. Today that hex matches USWDS's
 * gray-cool-50, so only comparing against the tokens build output proves the value
 * comes from tokens rather than USWDS.
 */
import { describe, expect, test } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveUswdsRoot } from "../../../build-scripts/resolve-uswds-root.js";

const componentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(componentDir, "../../..");
const tokensJsonPath = path.resolve(projectRoot, "../tokens/build/json/tokens.json");

// Compiles in a child process; see build-scripts/compile-sass-as-consumer.mjs for why.
function compileDividerStylesheet(): string {
  return execFileSync(
    process.execPath,
    [
      path.join(projectRoot, "build-scripts/compile-sass-as-consumer.mjs"),
      path.join(componentDir, "grove-divider.scss"),
      path.join(resolveUswdsRoot(import.meta.url), "packages"),
    ],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
}

describe("grove-divider stylesheet", () => {
  test("falls back from --grove-divider-color to --grove-color-base to the tokens base color", () => {
    const tokens = JSON.parse(readFileSync(tokensJsonPath, "utf8"));
    const css = compileDividerStylesheet();

    expect(css).toContain(
      `border-top: 1px solid var(--grove-divider-color, var(--grove-color-base, ${tokens.color.base}));`,
    );
  }, 30_000);
});
