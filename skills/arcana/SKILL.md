---
name: arcana
description: Use @iivanpopov/arcana in Svelte 5 when choosing a spell or helper, copying source code to customize locally, replacing custom reactive logic, checking an API, or fixing a form, debouncer or device check.
license: ISC
metadata:
  author: iivanpopov
---

# Arcana

Use the offline CLI bundled with the project's installed version of `@iivanpopov/arcana`. Run the commands below from the consuming project. With another package manager, use its local binary runner.

## Find the right guide

1. If you already know the export name, retrieve it directly with `pnpm exec arcana docs retrieve createField`. Compare adjacent APIs in one call with `pnpm exec arcana docs retrieve createDebounce,createDebounced`.
2. Otherwise, search by a short English task, such as `pnpm exec arcana docs search "delay search results"`.
3. If the query misses, list the available topics with `pnpm exec arcana docs list --categories`, then narrow the results with `pnpm exec arcana docs list -c browser`.

If the CLI is unavailable, read the matching section of `node_modules/@iivanpopov/arcana/dist/guide.md`. Inside the Arcana repository, run `pnpm build:cli` and use `node dist/cli.js` in place of `pnpm exec arcana`.

## Copy source to customize locally

When you need to fork or customize a spell or helper inside the project (or without installing the package via `pnpm dlx @iivanpopov/arcana source <id>`):

1. Run `pnpm exec arcana source <id>` to print the TypeScript source to stdout, or `pnpm exec arcana source --list` to list available IDs and filenames.
2. Save the output using the filename extension shown in the first-line `// file:` comment (`.svelte.ts` for runes, `.ts` for plain helpers).
3. If the header lists `// uses: ...`, keep the `"@iivanpopov/arcana"` import or fetch those IDs with `arcana source <id>` and adjust the import path.

## Apply the API

- Import spells and helpers from `@iivanpopov/arcana`. Call a `create*` factory once for the state it owns. Read reactive properties where Svelte tracks them.
- Use the signature and example in the retrieved guide. Prefer inference. For an explicit result type, use a type-only import such as `import type { CreateField } from "@iivanpopov/arcana"`.
- Call helpers as ordinary functions. Choose `hasTouch()` for touch capability, `isMobile()` for a phone identification hint, and Svelte's `MediaQuery` for a reactive media condition.
- Check cleanup and server-rendering behavior in the guide. Verify the affected interaction with the project's type checker and tests.
