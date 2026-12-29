# Writing an Arcana guide

For new guides, API changes and search misses, use the `guidance-authoring` skill from `@iivanpopov/guidance` when available.
Write one `guide.md` beside the implementation and tests of each public spell or helper.
The offline CLI and Markdown handbook both read this file. Keep examples inline.
See [createDebounce](./src/spells/createDebounce/guide.md) and [hasTouch](./src/helpers/hasTouch/guide.md).

## Metadata

- Set `name` to the source directory name, matching the public export name (camelCase for functions, PascalCase for classes and components). This is the stable ID used by `arcana docs retrieve` and `arcana source`.
- Set `category` to a lowercase slug. The CLI and handbook discover categories from published guides automatically.
- Write a short `description` for search results. Add terms a reader might search for in `keywords`.
- Start the body with a level-one heading matching the public export, such as `# createField`.

## Categories

Use the following categories to group related tasks. A new category only needs a `category` value in a guide.

- `async` — requests, concurrency and asynchronous work
- `browser` — browser APIs, device capabilities and environment checks
- `elements` — DOM elements, focus and interactions
- `helpers` — general-purpose functions
- `sensors` — observers, input and device events
- `state` — reactive state, fields and storage
- `time` — clocks, timers and intervals
- `utilities` — scheduling, debouncing and throttling

## Content

Use a `svelte` fence for complete components so tests compile them for client and server.
Explain the inferred result and show the public `Create*` type when readers need an explicit annotation.
Use `{{ GUIDE_REF("<id>") }}` to reference another guide. The build checks that the target exists and renders handbook links and CLI commands.

Use `{{ SIGNATURE("createField") }}` to include a public function signature and its referenced local types with JSDoc comments. The build reads the types from `src/index.ts`.
Write concise JSDoc on public `Create*` and option members so guides and editor tooltips share one source of truth. Mark protocol types with `/** @ignore */` to omit their definitions from guides.
Put behavior checks in the existing tests. The guide should make sense on its own.

## Build and distribution

The Bun entry point `scripts/build.ts` runs TypeScript for the library and bundles `src/cli/index.ts` for Node with the offline catalog and embedded TypeScript sources for `arcana source`. The same catalog supplies `dist/guide.md`. The package ships the `arcana` command and `skills/arcana/SKILL.md` alongside the library. Consumers only need the published Arcana package and its Svelte peer.

`@iivanpopov/guidance` is a published devDependency bundled into `dist/cli.js` during the build.

## Verification

Run `pnpm test` to compile the Svelte examples and check the guides and `arcana source` outputs.
Run `pnpm build:cli` to regenerate `dist/guide.md` and the offline CLI.
Check `node dist/cli.js docs search "<task>"`, `node dist/cli.js docs retrieve <id>`, and `node dist/cli.js source <id>`.
