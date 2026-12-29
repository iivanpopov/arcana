---
"@iivanpopov/arcana": minor
---

Breaking changes for the 0.x API and CLI:

- Rename `CreateDebounceResult`, `CreateDebouncedResult`, and `CreateFieldResult` to `CreateDebounce`, `CreateDebounced`, and `CreateField`, and rename `FieldErrorOptions` to `FieldFocusOptions`.
- Use exact export names as guide and source IDs (`createField`, `createDebounce`, `createDebounced`, `hasTouch`, `isMobile`) powered by `@iivanpopov/guidance@0.4.0`, and rename source directories/files to match.

New features and improvements:

- Add `arcana source <id>` and `arcana source --list` to print copy-ready TypeScript source files with `// file:` headers and automatic `@iivanpopov/arcana` import rewriting for cross-export dependencies.
- Add `onChange` to `createField`, relax the `Element` constraint to `{ focus: (options?: FocusOptions) => void }` for controlled components, and document controlled usage in the guide.
- Add JSDoc comments to public option and `Create*` interfaces and expand `{{ SIGNATURE(...) }}` to include referenced local types (supporting `extends` and skipping `@ignore` protocol types such as `StandardSchema`).
- Remove the redundant `timeoutId === undefined` guard from `clearTimer()` in `createDebounce` and `createDebounced`, and note in their guides that `delay` is read once and not reactive.
