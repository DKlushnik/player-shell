import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Theme boundary: app code must never import a theme package's raw
    // token CSS directly. Only src/theme/ThemeBoundary.tsx may do that
    // (see override below).
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: ["**/tokens.css", "*/tokens.css"],
              message:
                "Do not import theme token files directly from app code. Go through src/theme/ThemeBoundary.tsx instead.",
            },
          ],
        },
      ],
    },
  },
  {
    files: ["src/theme/ThemeBoundary.tsx"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
