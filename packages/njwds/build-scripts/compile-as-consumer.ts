/**
 * Compiles Grove's Sass the way a consumer does: with only the USWDS load path, so
 * imports that resolve only inside this repo (where src/sass is also on the load
 * path) fail here too.
 */
import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { resolveUswdsRoot } from "./resolve-uswds-root.ts";

const buildScriptsDir = path.dirname(fileURLToPath(import.meta.url));
const consumerLoadPath = path.join(resolveUswdsRoot(import.meta.url), "packages");

// Compiles in a child process; see compile-sass-as-consumer.mjs for why.
export function compileAsConsumer(file: string): string {
  return execFileSync(
    process.execPath,
    [path.join(buildScriptsDir, "compile-sass-as-consumer.mjs"), file, consumerLoadPath],
    { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 },
  );
}

const uswdsColorsProbe = path.join(buildScriptsDir, "uswds-colors.probe.scss");

/**
 * Reads the probe's `--<name>: #AARRGGBB;` lines into lowercase `#rrggbb`, keeping the
 * alpha (`#rrggbbaa`) on translucent colors so they never match an opaque token.
 */
export function parseUswdsColors(css: string): Record<string, string> {
  const colors: Record<string, string> = {};
  for (const [, name, alpha, rgb] of css.matchAll(/--([\w-]+):\s*#([0-9a-f]{2})([0-9a-f]{6});/gi)) {
    const hex = `#${rgb}`.toLowerCase();
    colors[name] = alpha.toLowerCase() === "ff" ? hex : `${hex}${alpha.toLowerCase()}`;
  }
  return colors;
}

// Every USWDS color, by name, as Grove's theme compiles it for consumers.
export function readUswdsColors(): Record<string, string> {
  return parseUswdsColors(compileAsConsumer(uswdsColorsProbe));
}
