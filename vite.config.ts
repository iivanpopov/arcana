import { oxfmt } from "@iivanpopov/oxfmt"
import { oxlint } from "@iivanpopov/oxlint"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import { defineConfig } from "vite-plus"

export default defineConfig({
  plugins: [svelte()],
  resolve: {
    conditions: ["browser"],
  },
  test: {
    environment: "jsdom",
    include: ["src/**/*.test.ts"],
    exclude: ["src/cli/**"],
  },
  fmt: oxfmt(),
  lint: oxlint(
    {
      vitePlus: true,
      vitest: true,
    },
    {
      rules: {
        "unicorn/filename-case": ["error", { cases: { camelCase: true, pascalCase: true } }],
      },
    },
  ),
})
