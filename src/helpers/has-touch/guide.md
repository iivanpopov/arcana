---
name: has-touch
category: browser
description: Check whether a device supports touch input with hasTouch().
keywords: [hastouch, touchscreen, gesture, swipe, pointer, coarse, device, ssr, helper, helpers]
---

# hasTouch

Use `hasTouch()` to offer an optional touch gesture on a phone, tablet or touchscreen laptop.

## Usage

```ts
import { hasTouch } from "@iivanpopov/arcana"

const showSwipeHint = hasTouch()
```

## API

{{ SIGNATURE("hasTouch") }}

Each call returns a boolean based on `navigator.maxTouchPoints > 0`. The result is a snapshot.

## Patterns

A touchscreen laptop may have a mouse as its primary pointer. To adjust a control for limited pointer accuracy, track the primary pointer with Svelte's `MediaQuery`.

```svelte
<script lang="ts">
  import { MediaQuery } from "svelte/reactivity"

  const coarse = new MediaQuery("(pointer: coarse)")
</script>

<input type="range" aria-label="Volume" step={coarse.current ? 5 : 1} />
```

## Anti-patterns

Hiding keyboard controls when `hasTouch()` is true can leave hybrid device users without a usable control.
Keep the controls available. To identify a specific touch gesture, check `event.pointerType === "touch"` on that pointer event.

## Caveats

The result is `false` when touch information is unavailable, including during server rendering.
If a hint would change the initial markup, check touch support after mounting.

## Related

For phone identification, see [isMobile](../is-mobile/guide.md).
