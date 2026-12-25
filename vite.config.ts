import { oxfmt } from "@iivanpopov/oxfmt"
import { oxlint } from "@iivanpopov/oxlint"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import { defineConfig } from "vite-plus"

export default defineConfig({
  plugins: [svelte()],
  test: {
    include: ["src/**/*.test.ts"],
  },
  fmt: oxfmt(),
  lint: oxlint({
    vitePlus: true,
    vitest: true,
  }),
})
