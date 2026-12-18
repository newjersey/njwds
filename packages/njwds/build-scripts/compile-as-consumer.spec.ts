import { expect, test } from "vitest";
import { parseUswdsColors } from "./compile-as-consumer";

test("parseUswdsColors lowercases, drops opaque alpha, keeps translucent alpha", () => {
  const css = ".probe {\n  --base: #FF71767A;\n  --black-transparent-10: #1A000000;\n}";

  expect(parseUswdsColors(css)).toEqual({ base: "#71767a", "black-transparent-10": "#0000001a" });
});
