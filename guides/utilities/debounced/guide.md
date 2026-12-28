---
name: debounced
description: Delay a reactive getter value with isPending state, cancel(), and flush().
keywords: [debounced, value, getter, derived, search, delay, timer, pending, cancel, flush]
---

# Debounced

Use `Debounced` to delay updates from a reactive getter until changes pause for a fixed time.
Create `Debounced` inside a component initialization or `$effect.root` because it registers an `$effect`.

## Usage

```ts
import * as a from "@iivanpopov/arcana"

let query = $state("")
const debouncedQuery = new a.Debounced(() => query, 300)
```

The default delay is `300` milliseconds.

## Example

```svelte
<script lang="ts">
  import * as a from "@iivanpopov/arcana"

  let query = $state("")
  const debouncedQuery = new a.Debounced(() => query, 300)
</script>

<input type="search" bind:value={query} />
{#if debouncedQuery.isPending}
  <span>Updating</span>
{/if}
<p>{debouncedQuery.current}</p>
```

## Behavior

- `current` starts with the initial value read from `getter` inside `untrack`.
- When `getter()` returns a different value under `Object.is`, `Debounced` starts the timer and sets `isPending` to `true`.
- When `getter()` returns the same value as `current` under `Object.is`, `Debounced` cancels any pending update and sets `isPending` to `false`.
- `cancel()` stops the timer and clears `isPending` without changing `current`.
- `flush()` stops the timer, reads `getter()` inside `untrack`, updates `current` immediately, and clears `isPending`.
- `cancel` and `flush` are bound arrow methods. Pass them directly as callbacks.
- The internal `$effect` clears the timer on teardown.

## Type declarations

```ts
export declare class Debounced<TValue> {
  constructor(getter: () => TValue, delay?: number)
  readonly current: TValue
  readonly isPending: boolean
  readonly cancel: () => void
  readonly flush: () => void
}
```
