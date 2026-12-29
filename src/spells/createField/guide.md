---
name: createField
category: state
description: Manage a reactive form field with Standard Schema V1 or function validation, Svelte 5 binding, attachment, and abortable async validate().
keywords: [field, form, validation, schema, valibot, zod, blur, attach, error, spell, spells]
---

# createField

Use `createField()` for a single form value with validation, error messages and an optional reference to the input.

## Usage

Bind the input to `field.value`. Attach `field.attach` to track blur and let the field focus the input on validation failure.

```svelte
<script lang="ts">
  import { createField } from "@iivanpopov/arcana"

  const name = createField({
    validate: (value) => (value.trim() ? null : "Enter a name."),
    validateOn: "blur",
    revalidateOn: "change",
  })

  async function onSubmit(event: SubmitEvent) {
    event.preventDefault()
    const result = await name.validate({ focus: true })
    if (result.valid) console.log(result.value)
  }
</script>

<form onsubmit={onSubmit}>
  <label>Name <input bind:value={name.value} {@attach name.attach} /></label>
  {#if name.error}
    <p role="alert">{name.error}</p>
  {/if}
  <button type="submit">Submit</button>
</form>
```

## API

The initial value defaults to an empty string. Supply `initialValue` for other value types.
For example, `createField({ initialValue: false })` infers a boolean field that you can bind with `bind:checked`.
Use `import type { CreateField }` for explicit annotations such as `CreateField<boolean>`.
Pass `{ focus: true }` to `validate()` or `setError()` to focus the attached element on failure. Without `attach`, bind `field.el` and call `field.onBlur` yourself.

{{ SIGNATURE("createField") }}

## Patterns

For controlled components where `{@attach}` does not apply, pass `field.onChange` and `field.onBlur` directly.

```svelte
<script lang="ts">
  import { createField } from "@iivanpopov/arcana"

  import Select from "./Select.svelte"

  const role = createField({
    validate: (value) => (value ? null : "Select a role."),
    validateOn: "blur",
    revalidateOn: "change",
  })
</script>

<Select value={role.value} onValueChange={role.onChange} onblur={role.onBlur} />
```

If a component exposes `focus()`, pass its type as the third type argument to `createField()` and bind it with `bind:this={role.el}`.
You can also call `role.onBlur()` from non-DOM events such as a dropdown closing.

Combine a Standard Schema V1 adapter with a custom validator. The schema runs first, so invalid input never reaches the request.
This example uses Valibot to trim the username and a server endpoint that returns a `taken` flag.

```ts
import { createField } from "@iivanpopov/arcana"
import * as v from "valibot"

const username = createField({
  schema: v.pipe(v.string(), v.trim(), v.minLength(3, "Use at least 3 characters.")),
  validate: async (value, { signal }) => {
    const query = new URLSearchParams({ name: value })
    const response = await fetch(`/api/users/check?${query}`, { signal })
    if (!response.ok) return "Could not check this username."
    const { taken } = await response.json()
    return taken ? "This username exists." : null
  },
  validateOn: "blur",
})
```

## Anti-patterns

Submitting `field.value` after a schema transforms the input sends the original text. Submit `result.value` from a successful `await field.validate()` to keep transformations such as trimming.

## Caveats

Assigning the same value under `Object.is` has no effect. A new value aborts pending validation and clears errors unless change validation runs.
A new validation also supersedes the previous run. Forward the supplied `signal` to `fetch` so obsolete requests stop when the field aborts them.

## Related

For saving drafts after typing pauses, see {{ GUIDE_REF("createDebounce") }}.
