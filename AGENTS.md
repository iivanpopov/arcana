# Arcana

- Name TypeScript generic type parameters with full descriptive words and no `T` prefix (for example, `Value`, `Input`, `Output`, `Element`, `Args`).
- Default `create*` spells to closure factories returning an explicit `Create*Result` interface so internal state stays private and methods stay safe to detach. Use a class internally when prototype-shared methods (thousands of instances), `instanceof`, or inheritance warrant it, still exposing a clean `Create*Result` interface.
- When adding or changing guides, read [GUIDES.md](GUIDES.md).
