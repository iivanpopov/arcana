---
name: debounce
category: utilities
description: Delay a callback with reactive isPending state, run(), cancel(), and flush().
keywords: [debounce, delay, timer, autosave, callback, pending, run, cancel, flush, spell, spells]
---

# createDebounce

Use `createDebounce()` to run a callback once after repeated calls stop. The callback receives the latest arguments.

## Usage

```svelte
<script lang="ts">
  import { createDebounce } from "@iivanpopov/arcana"

  const save = createDebounce((text: string) => {
    localStorage.setItem("note", text)
  }, 400)

  $effect(() => save.cancel)
</script>

<textarea
  aria-label="Note"
  oninput={(event) => save.run(event.currentTarget.value)}
  onblur={save.flush}
></textarea>
{#if save.isPending}
  <span>Waiting to save</span>
{/if}
```

## API

{{ SIGNATURE("createDebounce") }}

The delay defaults to 300 milliseconds.
TypeScript infers the callback arguments. An explicit result type for this example is `CreateDebounceResult<[text: string]>`, available via `import type`.

- `run(...args)` schedules a call, replacing the previous timer and arguments.
- `isPending` is true while the timer is active. It becomes false before the callback starts.
- `cancel()` clears the pending call and its arguments.
- `flush()` runs the pending call immediately. It does nothing when idle.

## Patterns

Flush on blur to save the last edit when focus moves away. The methods are bound, so you can pass them directly to event handlers.
On component teardown, return `save.cancel` from an effect to discard pending work, or `save.flush` to commit it.

## Anti-patterns

Creating a new debouncer inside `oninput` gives each keystroke its own timer. Every edit ends up running the callback.
Create one instance per input during component initialization and call its `run` method on each event.

## Caveats

The spell does not register its own teardown. Calling `cancel()` after an async callback has started cannot abort that operation.
Track the operation separately if the UI needs to show network activity.

## Related

To delay updates to a reactive value, see [createDebounced](../debounced/guide.md).
