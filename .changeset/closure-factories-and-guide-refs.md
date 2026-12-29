---
"@iivanpopov/arcana": patch
---

Rewrite `createDebounce`, `createDebounced`, and `createField` as closure factories with clean `Create*Result` interfaces (no leaked private fields in `.d.ts` and all methods safe to detach), remove the `defineSpell` wrapper, rename generic type parameters to descriptive names without `T` prefixes, and switch guide cross-references to explicit `GUIDE_REF` macros.
