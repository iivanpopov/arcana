# @iivanpopov/arcana

## 0.2.1

### Patch Changes

- [#6](https://github.com/iivanpopov/arcana/pull/6) [`09e2c62`](https://github.com/iivanpopov/arcana/commit/09e2c62ba7a725f8aed369a3986f7e2c09874a8e) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Rewrite `createDebounce`, `createDebounced`, and `createField` as closure factories with clean `Create*Result` interfaces (no leaked private fields in `.d.ts` and all methods safe to detach), remove the `defineSpell` wrapper, rename generic type parameters to descriptive names without `T` prefixes, and switch guide cross-references to explicit `GUIDE_REF` macros.

## 0.2.0

### Minor Changes

- [#3](https://github.com/iivanpopov/arcana/pull/3) [`aff5551`](https://github.com/iivanpopov/arcana/commit/aff5551714232305b276b4adad5f155199d0a995) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Add `createDebounce` and `createDebounced` Svelte 5 utilities, replace static skill rule files with `@iivanpopov/guidance` guides, and ship the bundled `arcana` docs CLI, offline handbook and `arcana` skill in one package.

- [#5](https://github.com/iivanpopov/arcana/pull/5) [`8ad1a72`](https://github.com/iivanpopov/arcana/commit/8ad1a72f406ad7a805dadf93bdfca42eec27850f) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Add `hasTouch()` and `isMobile()` for one-time checks of touch support and phone identification.

- [#5](https://github.com/iivanpopov/arcana/pull/5) [`8ad1a72`](https://github.com/iivanpopov/arcana/commit/8ad1a72f406ad7a805dadf93bdfca42eec27850f) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Breaking change for the 0.x API. Replace `new Field(options)` with `createField(options)` and use `import type { CreateFieldResult }` for explicit annotations. The debounce factories are `createDebounce` and `createDebounced`, with types `CreateDebounceResult` and `CreateDebouncedResult`.

  Build the offline CLI and Markdown handbook (`dist/guide.md`) from the same guides stored alongside each implementation.
