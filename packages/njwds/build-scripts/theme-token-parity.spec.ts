/**
 * USWDS theme ↔ design token color parity
 *
 * Grove's Sass doesn't import @newjersey/tokens. Components fall back from a
 * --grove-color-* custom property (set by @newjersey/tokens' CSS) to the color the
 * USWDS theme compiles to, so consumers who don't load tokens.css get the USWDS
 * value. This compares every color token to the USWDS color of the same name, with
 * Grove's theme applied, so the two can't drift apart silently. Component specs
 * check only their fallback wiring and rely on this for the values.
 *
 * This can be deleted once njwds takes on the tokens package (a breaking change).
 */
import { beforeAll, describe, expect, test } from "vitest";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readUswdsColors } from "./compile-as-consumer";

const buildScriptsDir = path.dirname(fileURLToPath(import.meta.url));
const tokensJsonPath = path.resolve(buildScriptsDir, "../../tokens/build/json/tokens.json");
const colorTokens: Record<string, string> = JSON.parse(readFileSync(tokensJsonPath, "utf8")).color;

// Tokens named differently from USWDS. USWDS has no "cyan-vivid-*"; it calls them
// cyan-30v and cyan-40v.
const USWDS_NAME_FOR_TOKEN: Record<string, string> = {
  "cyan-vivid-30v": "cyan-30v",
  "cyan-vivid-40v": "cyan-40v",
};

// Color tokens with no USWDS counterpart, each with the reason it has none. A USWDS
// color set to false (unused) counts as no counterpart, since it has no value.
const NO_USWDS_EQUIVALENT: Record<string, string> = {};

describe("color tokens match the USWDS theme", () => {
  let uswdsColors: Record<string, string>;

  beforeAll(() => {
    uswdsColors = readUswdsColors();
  }, 30_000);

  test.each(Object.entries(colorTokens))("color token %s matches USWDS", (name, value) => {
    const uswdsName = USWDS_NAME_FOR_TOKEN[name] ?? name;

    if (name in NO_USWDS_EQUIVALENT) {
      expect(
        uswdsColors[uswdsName],
        `"${name}" is listed in NO_USWDS_EQUIVALENT but USWDS has it`,
      ).toBeUndefined();
      return;
    }

    expect(
      uswdsColors[uswdsName],
      `no USWDS color named "${uswdsName}"; map it in USWDS_NAME_FOR_TOKEN or list it in NO_USWDS_EQUIVALENT with a reason`,
    ).toBe(value.toLowerCase());
  });

  test("tokens.json has color tokens to compare", () => {
    expect(Object.keys(colorTokens).length).toBeGreaterThan(0);
  });

  test("every exception entry is still a color token", () => {
    const exceptions = [...Object.keys(USWDS_NAME_FOR_TOKEN), ...Object.keys(NO_USWDS_EQUIVALENT)];

    expect(exceptions.filter((name) => !(name in colorTokens))).toEqual([]);
  });
});
