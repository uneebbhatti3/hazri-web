import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
    // Parallel sessions' worktrees are linted from inside each worktree.
    ".claude/worktrees/**",
    // Code generated from the API's OpenAPI spec is never hand-edited.
    "src/lib/api/generated/**",
  ]),
  {
    files: ["src/**/*.{ts,tsx}"],
    languageOptions: {
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    rules: {
      // `any` is never allowed. Use `unknown` and narrow it.
      "@typescript-eslint/no-explicit-any": "error",
      // Catch `any` leaking in from untyped libraries or JSON.
      "@typescript-eslint/no-unsafe-assignment": "error",
      "@typescript-eslint/no-unsafe-member-access": "error",
      "@typescript-eslint/no-unsafe-call": "error",
      "@typescript-eslint/no-unsafe-return": "error",
      "@typescript-eslint/no-unsafe-argument": "error",
      // Feature boundaries: outside a feature, import only its public API
      // ("@/features/marketing", or "@/features/(app)/auth" for product
      // features). Inside a feature, use relative imports.
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              group: [
                "@/features/*/*",
                "!@/features/(app)/*",
                "@/features/(app)/*/*",
              ],
              message:
                "Import from the feature's public API (@/features/<name> or @/features/(app)/<name>) instead of its internals.",
            },
          ],
        },
      ],
    },
  },
]);

export default eslintConfig;
