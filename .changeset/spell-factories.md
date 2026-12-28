---
"@iivanpopov/arcana": minor
---

Breaking change for the 0.x API. Replace `new Field(options)` with `createField(options)` and use `import type { CreateFieldResult }` for explicit annotations. The debounce factories are `createDebounce` and `createDebounced`, with types `CreateDebounceResult` and `CreateDebouncedResult`.

Build the offline CLI and Markdown handbook (`dist/guide.md`) from the same guides stored alongside each implementation.
