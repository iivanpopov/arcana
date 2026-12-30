# Arcana

- Name directories, source files, and guide IDs after their public export: camelCase for functions, spells, and helpers (for example, `src/spells/createField/createField.svelte.ts`), and PascalCase for classes and components.
- Name TypeScript generic type parameters with full descriptive words and no `T` prefix (for example, `Value`, `Input`, `Output`, `Element`, `Args`).
- Default `create*` spells to closure factories returning an explicit `Create*` interface so internal state stays private and methods stay safe to detach. Use a class internally when prototype-shared methods (thousands of instances), `instanceof`, or inheritance warrant it, still exposing a clean `Create*` interface.
- When adding or changing guides, read [GUIDES.md](GUIDES.md).
- **Verification**: run `pnpm check && pnpm typecheck` after changes. Targeted tests: `bun test <path>` for CLI/node tests, or `pnpm exec vp test run <path>` for Vitest.
