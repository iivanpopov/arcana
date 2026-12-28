---
name: is-mobile
category: browser
description: Estimate whether a browser identifies as a phone with isMobile().
keywords:
  [
    ismobile,
    phone,
    tablet,
    device,
    useragent,
    user-agent,
    ssr,
    viewport,
    responsive,
    helper,
    helpers,
  ]
---

# isMobile

Use `isMobile()` to estimate whether a browser identifies as a phone.

## Usage

```ts
import { isMobile } from "@iivanpopov/arcana"

const phone = isMobile()
```

## API

{{ SIGNATURE("isMobile") }}

Each call returns a boolean. An explicit user agent string takes precedence, including an empty string.
Without an argument, the function reads `navigator.userAgentData.mobile` when available, including an explicit `false`.
Otherwise it checks the browser user agent for phone markers and excludes common tablet identifiers.

## Patterns

In a server request handler, pass the request's user agent. An absent header becomes an empty string.

```ts
import { isMobile } from "@iivanpopov/arcana"

export const isPhoneRequest = (request: Request) =>
  isMobile(request.headers.get("user-agent") ?? "")
```

## Anti-patterns

Using `isMobile()` to switch layouts misses narrow desktop windows and ignores resizing.
Track available space with Svelte's `MediaQuery` and read `.current` in the template.

```svelte
<script lang="ts">
  import { MediaQuery } from "svelte/reactivity"

  const narrow = new MediaQuery("(width < 40rem)")
</script>

<details open={!narrow.current}>
  <summary>Filters</summary>
  <label><input type="checkbox" /> In stock</label>
</details>
```

## Caveats

Desktop mode and modified user agents can affect the estimate.
Without browser information or a supplied user agent, the function returns `false`.

## Related

For touch support, see [hasTouch](../has-touch/guide.md).
