import type { StorybookConfig } from "@storybook/web-components-vite";
import path, { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { resolveUswdsRoot } from "../build-scripts/resolve-uswds-root.ts";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const uswdsRoot = resolveUswdsRoot(import.meta.url);
const scssLoadPaths = [path.resolve(__dirname, "../src/sass"), path.join(uswdsRoot, "packages")];

const config: StorybookConfig = {
  stories: ["../src/**/*.mdx", "../src/**/*.stories.@(js|jsx|mjs|ts|tsx)"],
  addons: [
    getAbsolutePath("@storybook/addon-vitest"),
    // "@storybook/addon-a11y",
    getAbsolutePath("@storybook/addon-docs"),
  ],
  framework: getAbsolutePath("@storybook/web-components-vite"),
  staticDirs: ["../public", "../dist"],
  // Our demo stories are lit-html functions with no custom element or manifest, so the
  // docgen server can't build "Show code" snippets for them. Keep the in-browser renderer.
  features: { docgenServer: false },

  async viteFinal(config) {
    // Make sure css.preprocessorOptions.scss.quietDeps is applied
    config.css ??= {};
    config.css.preprocessorOptions ??= {};
    config.css.preprocessorOptions.scss = {
      ...(config.css.preprocessorOptions.scss ?? {}),
      quietDeps: true,
      loadPaths: scssLoadPaths,
    };

    // Add aliases from vite.config.ts
    config.resolve ??= {};
    config.resolve.alias ??= {};
    (config.resolve.alias as Record<string, string>)["@"] = path.resolve(__dirname, "../src");

    return config;
  },
};

export default config;

/**
 * This function is used to resolve the absolute path of a package.
 * It is needed in projects that are set up within a monorepo.
 */
function getAbsolutePath(value: string): string {
  return dirname(fileURLToPath(import.meta.resolve(`${value}/package.json`)));
}
