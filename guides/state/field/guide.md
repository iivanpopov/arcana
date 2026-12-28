---
name: field
description: Manage a reactive form field with Standard Schema V1 or function validation, Svelte 5 binding, attachment, and abortable async validate().
keywords: [field, form, validation, schema, valibot, zod, blur, attach, error]
---

# Field

Use `Field` to store a form value, validation errors, an element reference, and field flags.
Bind `field.value` with `bind:value` or `bind:checked`.
Attach `field.attach` to an HTML element.

## Usage

```ts
import * as a from "@iivanpopov/arcana"
import * as v from "valibot"

const name = new a.Field({
  schema: v.pipe(v.string(), v.trim(), v.minLength(1, "Enter a name.")),
  validateOn: "blur",
  revalidateOn: "change",
})
```

For non-string values, pass `initialValue` so TypeScript infers `TValue`.

```ts
const accepted = new a.Field({
  initialValue: false,
  validate: (checked) => (checked ? null : "Accept the terms."),
})
```

Pass both `schema` and `validate` when a field needs parsing and a custom or async check.
`Field` runs `schema` first.
If `schema` succeeds, `Field` passes the parsed output and `{ signal }` to `validate`.

```ts
const username = new a.Field({
  initialValue: "",
  schema: v.pipe(v.string(), v.trim(), v.minLength(3, "Use at least 3 characters.")),
  validate: async (value, { signal }) => {
    const response = await fetch(`/api/users/check?name=${value}`, { signal })
    const { taken } = await response.json()
    return taken ? "This username exists." : null
  },
  validateOn: "blur",
})
```

## Example

```svelte
<script lang="ts">
  import * as a from "@iivanpopov/arcana"
  import * as v from "valibot"

  const email = new a.Field({
    schema: v.pipe(v.string(), v.trim(), v.email("Enter a valid email.")),
    validateOn: "blur",
    revalidateOn: "change",
  })

  async function onSubmit(event: SubmitEvent) {
    event.preventDefault()
    const result = await email.validate({ focus: true })
    if (!result.valid) return
    console.log(result.value)
  }
</script>

<form onsubmit={onSubmit}>
  <input type="email" bind:value={email.value} {@attach email.attach} />
  {#if email.error}
    <p>{email.error}</p>
  {/if}
  <button type="submit">Submit</button>
</form>
```

## Behavior

- `validate()` returns a promise with `{ valid: true, value, errors: [] }` or `{ valid: false, value: undefined, errors }`.
- A new `validate()` call aborts the previous active run and ignores its result.
- `validateOn` runs on fresh fields.
- `revalidateOn` runs after the field validates once or has an error.
- `focus` defaults to `false` on `validate()` and `setError()`. Pass `{ focus: true }` to focus `el` on failure.
- `attach` requires Svelte `^5.29.0`. Without `attach`, bind `field.el` and call `field.onBlur`.
- `isDirty` compares `value` and `initialValue` with `Object.is`.
- Assigning a value identical under `Object.is` does nothing.
- Assigning a new value aborts active validation and clears errors unless change validation runs.
- `setError("")` and `setError([])` clear errors without moving focus.
- `reset(nextValue?)` restores `initialValue` (or sets a new baseline), clears errors, resets `isTouched`, and aborts active validation.

## Type declarations

```ts
import type { Attachment } from "svelte/attachments"

export type FieldValidateEvent = "blur" | "change"
export type FieldValidatorResult = string | readonly string[] | null | undefined

export interface FieldValidatorContext {
  readonly signal: AbortSignal
}

export type FieldValidator<TValue = string> = (
  value: TValue,
  context: FieldValidatorContext,
) => FieldValidatorResult | Promise<FieldValidatorResult>

export type FieldValidationResult<TOutput = string> =
  | { readonly valid: true; readonly value: TOutput; readonly errors: readonly [] }
  | { readonly valid: false; readonly value: undefined; readonly errors: readonly string[] }

export interface FieldErrorOptions {
  focus?: boolean
}

export type FieldOptions<TValue = string, TOutput = TValue> = (string extends TValue
  ? { initialValue?: TValue }
  : { initialValue: TValue }) & {
  schema?: StandardSchema<TValue, TOutput>
  validate?: FieldValidator<TOutput>
  validateOn?: FieldValidateEvent
  revalidateOn?: FieldValidateEvent
}

export declare class Field<
  TValue = string,
  TOutput = TValue,
  TElement extends HTMLElement = HTMLElement,
> {
  el: TElement | undefined
  constructor(options?: FieldOptions<TValue, TOutput>)

  get value(): TValue
  set value(nextValue: TValue)
  get initialValue(): TValue
  get errors(): readonly string[]
  get error(): string | undefined
  get isDirty(): boolean
  get isTouched(): boolean
  get isInvalid(): boolean
  get isValidating(): boolean

  attach: Attachment<TElement>
  onBlur: () => void
  validate(options?: FieldErrorOptions): Promise<FieldValidationResult<TOutput>>
  setError(error: string | readonly string[], options?: FieldErrorOptions): void
  clearError(): void
  touch(): void
  reset(nextValue?: TValue): void
  focus(options?: FocusOptions): void
}
```
