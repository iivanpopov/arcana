---
name: debounced
category: utilities
description: Delay a reactive getter value with isPending state, cancel(), and flush().
keywords:
  [debounced, value, getter, derived, search, delay, timer, pending, cancel, flush, spell, spells]
---

# createDebounced

Use `createDebounced()` to keep an input responsive while delaying updates to the value used by a search or filter.

## Usage

```svelte
<script lang="ts">
  import { createDebounced } from "@iivanpopov/arcana"

  let query = $state("")
  const search = createDebounced(() => query, 300)
</script>

<input type="search" aria-label="Search" bind:value={query} />
{#if search.isPending}
  <span>Updating</span>
{/if}
<p>{search.current}</p>
```

## API

{{ SIGNATURE("createDebounced") }}

The delay defaults to 300 milliseconds.
The getter determines the result type. For a string getter, import `CreateDebouncedResult<string>` as a type when an explicit annotation is useful.

- `current` starts with the initial getter value and updates after changes pause.
- `isPending` is true while an update is scheduled.
- `cancel()` clears the timer and keeps the last committed value.
- `flush()` reads the latest getter value and commits it immediately.

## Patterns

Read `search.current` in markup or a derived expression. To commit the latest input when a user submits a search, call `search.flush()` before reading `search.current`. Both methods are bound and can be passed as callbacks.

## Anti-patterns

Destructuring `const { current } = search` during initialization captures the value at that moment.
Later updates will leave that variable unchanged. Read the property where it is used, or use `const term = $derived(search.current)`.

## Caveats

Call the factory during component initialization or inside `$effect.root`. The internal effect clears the timer on teardown.
The spell compares values with `Object.is`. Returning to the committed value cancels a pending update.

## Related

To delay a callback with arguments, see [createDebounce](../debounce/guide.md).
