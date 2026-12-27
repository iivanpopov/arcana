# @iivanpopov/arcana

`@iivanpopov/arcana` exports class-based Svelte 5 rune utilities.
It requires Svelte `^5.29.0`.

## Installation

```sh
pnpm add @iivanpopov/arcana
```

## Primitives

- `Field`: manages a reactive form field, validation errors, an element reference, and field flags.
- `Debounce`: delays a callback and exposes a reactive `isPending` flag with `cancel()` and `flush()`.
- `Debounced`: delays updates from a reactive getter and exposes `current` and `isPending`.

## Field

Bind `field.value` with `bind:value` or `bind:checked`.
Attach `field.attach` to an HTML element.

```svelte
<script lang="ts">
  import * as a from "@iivanpopov/arcana"
  import * as v from "valibot"

  const name = new a.Field({
    schema: v.pipe(v.string(), v.trim(), v.minLength(1, "Enter a name.")),
    validateOn: "blur",
    revalidateOn: "change",
  })

  async function onSubmit(event: SubmitEvent) {
    event.preventDefault()
    const result = await name.validate({ focus: true })
    if (!result.valid) return
    console.log(result.value)
  }
</script>

<form onsubmit={onSubmit}>
  <input bind:value={name.value} {@attach name.attach} />
  {#if name.error}
    <p>{name.error}</p>
  {/if}
</form>
```

Pass a Standard Schema V1 adapter in `schema`, a function in `validate`, or both.
When you pass both, `Field` runs `schema` first.
If `schema` succeeds, `Field` passes the parsed output and an `AbortSignal` to `validate`.

For non-string values, set `initialValue` so TypeScript infers `TValue`.

| Option         | Type                              | Default     | Purpose                                                                          |
| -------------- | --------------------------------- | ----------- | -------------------------------------------------------------------------------- |
| `initialValue` | `TValue`                          | `""`        | Starting value. Required when `TValue` excludes `string`.                        |
| `schema`       | `StandardSchema<TValue, TOutput>` | `undefined` | Standard Schema V1 adapter.                                                      |
| `validate`     | `FieldValidator<TOutput>`         | `undefined` | Sync or async validator function. Return strings for errors, or `null` if valid. |
| `validateOn`   | `"blur" \| "change"`              | `undefined` | Event that runs validation. Omit to call `validate()` manually.                  |
| `revalidateOn` | `"blur" \| "change"`              | `undefined` | Event that runs validation after the first validation or error.                  |

| Member                      | Type                                      | Purpose                                                                   |
| --------------------------- | ----------------------------------------- | ------------------------------------------------------------------------- |
| `value`                     | `TValue`                                  | Current value. Writing a new value cancels active validation.             |
| `initialValue`              | `TValue`                                  | Baseline value for `isDirty` and `reset()`.                               |
| `error`                     | `string \| undefined`                     | First error message, or `undefined` when valid.                           |
| `errors`                    | `readonly string[]`                       | Current error messages.                                                   |
| `el`                        | `TElement \| undefined`                   | Attached HTML element.                                                    |
| `isDirty`                   | `boolean`                                 | `true` when `Object.is(value, initialValue)` returns `false`.             |
| `isTouched`                 | `boolean`                                 | `true` after `blur` or `touch()`.                                         |
| `isInvalid`                 | `boolean`                                 | `true` when `errors` is non-empty.                                        |
| `isValidating`              | `boolean`                                 | `true` while `validate()` runs.                                           |
| `attach`                    | `Attachment<TElement>`                    | Sets `el`, listens to `blur`, and cleans up on detach.                    |
| `onBlur`                    | `() => void`                              | Blur handler for elements without `attach`.                               |
| `validate(options?)`        | `Promise<FieldValidationResult<TOutput>>` | Runs `schema` and `validate`. Pass `{ focus: true }` to focus on failure. |
| `setError(error, options?)` | `void`                                    | Sets errors from a string or string array. Empty input clears errors.     |
| `clearError()`              | `void`                                    | Clears all error messages.                                                |
| `touch()`                   | `void`                                    | Sets `isTouched` to `true`.                                               |
| `reset(nextValue?)`         | `void`                                    | Restores `initialValue` (or sets a new baseline) and resets field state.  |
| `focus(options?)`           | `void`                                    | Calls `el?.focus(options)`.                                               |

## Debounce

Use `Debounce` to delay a callback until calls stop for a fixed time.
The default delay is `300` milliseconds.

```svelte
<script lang="ts">
  import * as a from "@iivanpopov/arcana"

  let note = $state("")
  const saveNote = new a.Debounce((value: string) => save(value), 400)

  $effect(() => () => saveNote.cancel())
</script>

<textarea
  bind:value={note}
  oninput={() => saveNote.run(note)}
  onblur={saveNote.flush}
></textarea>
{#if saveNote.isPending}
  <span>Saving</span>
{/if}
```

| Member         | Type      | Purpose                                                           |
| -------------- | --------- | ----------------------------------------------------------------- |
| `isPending`    | `boolean` | `true` while a delayed call waits to run.                         |
| `run(...args)` | `void`    | Resets the timer, stores the latest arguments, and marks pending. |
| `cancel()`     | `void`    | Stops the timer and discards pending arguments.                   |
| `flush()`      | `void`    | Runs the pending call immediately. Does nothing if idle.          |

## Debounced

Use `Debounced` to delay updates from a reactive getter.
Create it inside component initialization or `$effect.root`.

```svelte
<script lang="ts">
  import * as a from "@iivanpopov/arcana"

  let query = $state("")
  const debouncedQuery = new a.Debounced(() => query, 300)
</script>

<input type="search" bind:value={query} />
<p>{debouncedQuery.current}</p>
```

| Member      | Type      | Purpose                                                            |
| ----------- | --------- | ------------------------------------------------------------------ |
| `current`   | `TValue`  | Latest committed value.                                            |
| `isPending` | `boolean` | `true` while a new value waits for the delay.                      |
| `cancel()`  | `void`    | Stops the timer and clears `isPending` without updating `current`. |
| `flush()`   | `void`    | Reads the getter and updates `current` immediately.                |

## Documentation CLI

The package ships an offline `arcana` CLI built with `@iivanpopov/guidance` and `citty`.
Run it with `arcana docs` when installed, or with `pnpx @iivanpopov/arcana docs`.

| Command                                | Output                            |
| -------------------------------------- | --------------------------------- |
| `arcana docs search "form validation"` | Guide IDs and descriptions (JSON) |
| `arcana docs retrieve field`           | Full Markdown guide body          |
| `arcana docs list --categories`        | Guide counts by category (JSON)   |
| `arcana docs list -c utilities`        | Guides in the utilities category  |

## Development

Building the CLI bundle requires Bun 1.5 or later.

| Command          | Purpose                              |
| ---------------- | ------------------------------------ |
| `pnpm check`     | Check formatting and lint rules.     |
| `pnpm typecheck` | Check TypeScript types.              |
| `pnpm test`      | Run unit tests with Vitest.          |
| `pnpm build`     | Build the library and `dist/cli.js`. |
| `pnpm build:cli` | Rebuild only `dist/cli.js` with Bun. |

## License

ISC
