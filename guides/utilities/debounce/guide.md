---
name: debounce
description: Delay a callback with reactive isPending state, run(), cancel(), and flush().
keywords: [debounce, delay, timer, autosave, callback, pending, run, cancel, flush]
---

# Debounce

Use `Debounce` to delay a callback until calls pause for a fixed time.
Read `isPending` in Svelte templates or effects to show pending work.

## Usage

```ts
import * as a from "@iivanpopov/arcana"

const save = new a.Debounce((value: string) => persist(value), 400)
save.run("draft")
```

The default delay is `300` milliseconds.

## Example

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

## Behavior

- `run(...args)` resets the timer, stores the latest arguments, and sets `isPending` to `true`.
- When the timer expires, `Debounce` clears pending state before it runs the callback.
- `cancel()` clears the timer and pending arguments without calling the callback.
- `flush()` runs the callback immediately if a call is pending. On an idle instance, `flush()` does nothing.
- `run`, `cancel`, and `flush` are bound arrow methods. Pass them directly as event handlers or `$effect` cleanups.
- `Debounce` does not register `onDestroy`. Call `cancel()` or `flush()` in an `$effect` cleanup if you need cleanup on unmount.

## Type declarations

```ts
export declare class Debounce<TArgs extends unknown[] = []> {
  constructor(callback: (...args: TArgs) => unknown, delay?: number)
  readonly isPending: boolean
  readonly run: (...args: TArgs) => void
  readonly cancel: () => void
  readonly flush: () => void
}
```
