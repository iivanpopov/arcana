# @iivanpopov/arcana

## 0.4.0

### Minor Changes

- [#12](https://github.com/iivanpopov/arcana/pull/12) [`8993bbf`](https://github.com/iivanpopov/arcana/commit/8993bbfbea954023270943069f6a86d652db7b89) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Breaking change for the 0.x API: remove the `isMobile()` helper, its guide, tests, and skill references.

## 0.3.1

### Patch Changes

- [#10](https://github.com/iivanpopov/arcana/pull/10) [`fdae862`](https://github.com/iivanpopov/arcana/commit/fdae862f7dac455a36c4c118a2fa491b7d8d70fa) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Simplify `arcana source` by removing the redundant `-l`/`--list` flag (use `arcana source` to list exports and `arcana source <id>` to print source), update the bundled `@iivanpopov/guidance` dependency to `0.5.0`, and refresh the skill instructions and CLI tests.

## 0.3.0

### Minor Changes

- [#8](https://github.com/iivanpopov/arcana/pull/8) [`fc87acd`](https://github.com/iivanpopov/arcana/commit/fc87acd0a53c7e3f32e05b573ca63417938f933b) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Breaking changes for the 0.x API and CLI:

  - Rename `CreateDebounceResult`, `CreateDebouncedResult`, and `CreateFieldResult` to `CreateDebounce`, `CreateDebounced`, and `CreateField`, and rename `FieldErrorOptions` to `FieldFocusOptions`.
  - Use exact export names as guide and source IDs (`createField`, `createDebounce`, `createDebounced`, `hasTouch`, `isMobile`) powered by `@iivanpopov/guidance@0.4.0`, and rename source directories/files to match.

  New features and improvements:

  - Add `arcana source <id>` and `arcana source --list` to print copy-ready TypeScript source files with `// file:` headers and automatic `@iivanpopov/arcana` import rewriting for cross-export dependencies.
  - Add `onChange` to `createField`, relax the `Element` constraint to `{ focus: (options?: FocusOptions) => void }` for controlled components, and document controlled usage in the guide.
  - Add JSDoc comments to public option and `Create*` interfaces and expand `{{ SIGNATURE(...) }}` to include referenced local types (supporting `extends` and skipping `@ignore` protocol types such as `StandardSchema`).
  - Remove the redundant `timeoutId === undefined` guard from `clearTimer()` in `createDebounce` and `createDebounced`, and note in their guides that `delay` is read once and not reactive.

## 0.2.1

### Patch Changes

- [#6](https://github.com/iivanpopov/arcana/pull/6) [`09e2c62`](https://github.com/iivanpopov/arcana/commit/09e2c62ba7a725f8aed369a3986f7e2c09874a8e) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Rewrite `createDebounce`, `createDebounced`, and `createField` as closure factories with clean `Create*Result` interfaces (no leaked private fields in `.d.ts` and all methods safe to detach), remove the `defineSpell` wrapper, rename generic type parameters to descriptive names without `T` prefixes, and switch guide cross-references to explicit `GUIDE_REF` macros.

## 0.2.0

### Minor Changes

- [#3](https://github.com/iivanpopov/arcana/pull/3) [`aff5551`](https://github.com/iivanpopov/arcana/commit/aff5551714232305b276b4adad5f155199d0a995) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Add `createDebounce` and `createDebounced` Svelte 5 utilities, replace static skill rule files with `@iivanpopov/guidance` guides, and ship the bundled `arcana` docs CLI, offline handbook and `arcana` skill in one package.

- [#5](https://github.com/iivanpopov/arcana/pull/5) [`8ad1a72`](https://github.com/iivanpopov/arcana/commit/8ad1a72f406ad7a805dadf93bdfca42eec27850f) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Add `hasTouch()` and `isMobile()` for one-time checks of touch support and phone identification.

- [#5](https://github.com/iivanpopov/arcana/pull/5) [`8ad1a72`](https://github.com/iivanpopov/arcana/commit/8ad1a72f406ad7a805dadf93bdfca42eec27850f) Thanks [@iivanpopov](https://github.com/iivanpopov)! - Breaking change for the 0.x API. Replace `new Field(options)` with `createField(options)` and use `import type { CreateFieldResult }` for explicit annotations. The debounce factories are `createDebounce` and `createDebounced`, with types `CreateDebounceResult` and `CreateDebouncedResult`.

  Build the offline CLI and Markdown handbook (`dist/guide.md`) from the same guides stored alongside each implementation.
