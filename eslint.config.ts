/*
    Design System ESLint Configuration
    Standardized for Web Components & Lit
*/
// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from "eslint-plugin-storybook";
import eslint from "@eslint/js";
import tseslint from "typescript-eslint";
import prettierConfig from "eslint-config-prettier";
import globals from "globals";
import { defineConfig } from "eslint/config";

// Framework Specific Plugins
import lit from "eslint-plugin-lit";
import wc from "eslint-plugin-wc";
import litA11y from "eslint-plugin-lit-a11y";

export default defineConfig([
  // 1. Global Ignores (Stand-alone object)
  {
    ignores: [
      "node_modules/",
      "dist/",
      "public/dist/",
      "build/",
      "packages/**/dist/",
      "packages/**/storybook-static/",
      "packages/**/node_modules/",
      "packages/**/coverage/",
      "coverage/",
      "gulpfile.js",
      "*.config.js",
    ],
  },

  // 2. Base Recommendations
  eslint.configs.recommended,
  ...tseslint.configs.recommended,

  // 3. Web Components & Design System Logic
  {
    files: ["**/*.{js,mjs,ts,tsx}"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
      globals: {
        ...globals.node,
        ...globals.browser, // Fixes 'window', 'console', and 'fetch' errors
      },
    },
    plugins: {
      lit,
      wc,
      "lit-a11y": litA11y,
    },
    rules: {
      /* General & TypeScript Settings */
      "no-undef": "off", // TypeScript handles undefined variables natively
      "@typescript-eslint/no-unused-vars": [
        "warn",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/no-namespace": ["error", { allowDeclarations: true }],

      /* Web Component Best Practices (plugin:wc) */
      "wc/no-constructor-attributes": "error",
      "wc/guard-define-call": "warn",
      "wc/no-closed-shadow-root": "error",

      /* Lit & Accessibility (plugin:lit & plugin:lit-a11y) */
      "lit/no-invalid-html": "error",
      "lit-a11y/alt-text": "error",
      "lit-a11y/anchor-is-valid": "error",
      "lit-a11y/click-events-have-key-events": "warn",
      "lit-a11y/no-autofocus": "warn",
    },
  },

  // 4. Published web components: relative imports only, with explicit .js extensions
  // tsc copies import paths into the shipped .d.ts files unchanged, so a repo-only
  // alias there is unresolvable for consumers and silently erases the types it carried.
  // The same goes for extensionless paths under node16/nodenext module resolution.
  {
    files: ["packages/njwds/src/web-components/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "^@(web-components|stories)?/",
              message:
                "Use a relative import. Path aliases are not rewritten in the published .d.ts files, so consumers can't resolve them.",
            },
            {
              // Relative imports must end in .js (resolved to the .ts source) or be a ?inline stylesheet
              regex: "^\\.{1,2}/(?!.*(\\.js|\\.scss\\?inline)$)",
              message:
                'Add the .js extension (e.g. "./grove-divider.js"). The published .d.ts files keep this path, and node16/nodenext consumers can\'t resolve it without one.',
            },
          ],
        },
      ],
    },
  },

  // 5. Formatting (Always last)
  prettierConfig,
  ...storybook.configs["flat/recommended"],
]);
