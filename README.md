# @iivanpopov/arcana

`@iivanpopov/arcana` exports class-based Svelte 5 rune utilities.

Requires Svelte `^5.29.0`.

## Installation

```bash
pnpm add @iivanpopov/arcana
```

## Field

`Field<TValue = string, TOutput = TValue, TElement extends HTMLElement = HTMLElement>` stores a reactive value, validation errors, an element reference, and lifecycle flags. Bind `field.value` with `bind:value` or `bind:checked`, and attach `field.attach` to any HTML element.

### Usage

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

### Schema and custom validator

Pass a Standard Schema V1 adapter (Valibot, Zod, ArkType, or a custom adapter) in `schema`, a function in `validate`, or both.

When you pass both, `Field` runs `schema` before `validate`. If `schema` passes, `Field` passes the parsed output and an `AbortSignal` to `validate`.

```ts
import * as a from "@iivanpopov/arcana"
import * as v from "valibot"

const username = new a.Field({
  initialValue: "",
  schema: v.pipe(v.string(), v.trim(), v.minLength(3, "Use at least 3 characters.")),
  validate: async (value, { signal }) => {
    const response = await fetch(`/api/users/check?name=${value}`, { signal })
    const { taken } = await response.json()
    if (taken) return "This username exists."
    return null
  },
  validateOn: "blur",
})
```

### Non-string values

Set `initialValue` to type `Field` for checkboxes, numbers, or custom components.

```svelte
<script lang="ts">
  import * as a from "@iivanpopov/arcana"

  const accepted = new a.Field({
    initialValue: false,
    validate: (checked) => (checked ? null : "Accept the terms."),
  })
</script>

<input type="checkbox" bind:checked={accepted.value} {@attach accepted.attach} />
```

### Options

| Option         | Type                              | Default     | Description                                                                                                       |
| -------------- | --------------------------------- | ----------- | ----------------------------------------------------------------------------------------------------------------- |
| `initialValue` | `TValue`                          | `""`        | Starting value. Required when `TValue` excludes `string`.                                                         |
| `schema`       | `StandardSchema<TValue, TOutput>` | `undefined` | Standard Schema V1 adapter.                                                                                       |
| `validate`     | `FieldValidator<TOutput>`         | `undefined` | Sync or async validator function. Return a string or string array for errors, or `null` / `undefined` when valid. |
| `validateOn`   | `"blur" \| "change"`              | `undefined` | Event that runs validation. Omit to call `validate()` yourself.                                                   |
| `revalidateOn` | `"blur" \| "change"`              | `undefined` | Event that runs validation after the field validates once or receives an error.                                   |

### Properties

| Property       | Type                    | Description                                                                                                   |
| -------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------- |
| `value`        | `TValue`                | Current value. Writing a new value cancels active validation and clears errors unless change validation runs. |
| `initialValue` | `TValue`                | Baseline value for `isDirty` and `reset()`.                                                                   |
| `error`        | `string \| undefined`   | First error message, or `undefined` when valid.                                                               |
| `errors`       | `readonly string[]`     | All current error messages.                                                                                   |
| `el`           | `TElement \| undefined` | Attached HTML element (`HTMLElement` by default).                                                             |
| `isDirty`      | `boolean`               | `true` when `Object.is(value, initialValue)` returns `false`.                                                 |
| `isTouched`    | `boolean`               | `true` after `blur` or `touch()`.                                                                             |
| `isInvalid`    | `boolean`               | `true` when `errors` is not empty.                                                                            |
| `isValidating` | `boolean`               | `true` while `validate()` runs.                                                                               |

### Methods and handlers

| Member                      | Type                                      | Description                                                                                                                                                                  |
| --------------------------- | ----------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `attach`                    | `Attachment<TElement>`                    | Svelte 5 attachment. Sets `el`, listens to `blur`, and cleans up on unmount.                                                                                                 |
| `onBlur`                    | `() => void`                              | Blur handler for elements that skip `attach`.                                                                                                                                |
| `validate(options?)`        | `Promise<FieldValidationResult<TOutput>>` | Runs `schema` and `validate`. Returns `{ valid: true, value, errors: [] }` or `{ valid: false, value: undefined, errors }`. Pass `{ focus: true }` to focus `el` on failure. |
| `setError(error, options?)` | `void`                                    | Sets error messages from a string or string array and cancels active validation. Empty input clears errors without focus. Accepts `{ focus }`.                               |
| `clearError()`              | `void`                                    | Clears all error messages.                                                                                                                                                   |
| `touch()`                   | `void`                                    | Sets `isTouched` to `true`.                                                                                                                                                  |
| `reset(nextValue?)`         | `void`                                    | Restores `initialValue` (or sets a new baseline), clears errors, resets `isTouched`, and cancels active validation.                                                          |
| `focus(options?)`           | `void`                                    | Calls `el?.focus(options)`.                                                                                                                                                  |
