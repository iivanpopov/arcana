---
name: arcana
description: Use @iivanpopov/arcana in Svelte 5 when choosing a spell or helper, replacing custom reactive logic, checking an API, or fixing a form, debouncer or device check.
license: ISC
metadata:
  author: iivanpopov
---

# Arcana

Use the offline CLI bundled with the project's installed version of `@iivanpopov/arcana`. Run the commands below from the consuming project. With another package manager, use its local binary runner.

## Find the right guide

1. Search by public export or a short English task, such as `pnpm exec arcana docs search "delay search results"`.
2. Retrieve the matching ID with `pnpm exec arcana docs retrieve debounced`. Compare adjacent APIs in one call with `pnpm exec arcana docs retrieve debounce,debounced`.
3. If the query misses, list the available topics with `pnpm exec arcana docs list --categories`, then narrow the results with `pnpm exec arcana docs list -c browser`.

If the CLI is unavailable, read the matching section of `node_modules/@iivanpopov/arcana/dist/guide.md`. Inside the Arcana repository, run `pnpm build:cli` and use `node dist/cli.js docs` in place of `pnpm exec arcana docs`.

## Apply the API

- Import spells and helpers from `@iivanpopov/arcana`. Call a `create*` factory once for the state it owns. Read reactive properties where Svelte tracks them.
- Use the signature and example in the retrieved guide. Prefer inference. For an explicit result type, use a type-only import such as `import type { CreateFieldResult } from "@iivanpopov/arcana"`.
- Call helpers as ordinary functions. Choose `hasTouch()` for touch capability, `isMobile()` for a phone identification hint, and Svelte's `MediaQuery` for a reactive media condition.
- Check cleanup and server-rendering behavior in the guide. Verify the affected interaction with the project's type checker and tests.
