---
name: Field
category: State
usage: high
---

# Field

Manages one reactive form field with Standard Schema V1 or function validation, two-way Svelte 5 binding, `{@attach}`, and abortable async `validate()`.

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

Non-string fields require `initialValue` so TypeScript infers `TValue`:

```ts
const accepted = new a.Field({
  initialValue: false,
  validate: (checked) => (checked ? null : "Accept the terms."),
})
```

Combine `schema` and `validate` when a field needs parsing plus a custom or async check. `schema` runs first and passes its parsed `TOutput` and `{ signal }` to `validate`:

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

## Notes

- `validate()` is always async and returns a discriminated union (`result.valid` narrows `result.value` vs `result.errors`). It cancels any prior in-flight run via `AbortController` and swallows abort rejections.
- `validateOn` fires on fresh fields; `revalidateOn` fires after the field has validated once or has an error. Omitting both keeps validation manual.
- `focus` on `validate()` and `setError()` defaults to `false`. Pass `{ focus: true }` for single-field submit, or call `firstInvalid.focus(options)` when validating multiple fields in parallel.
- `attach` requires Svelte `^5.29.0`. For elements or custom components without `attach`, bind `field.el` and call `field.onBlur`.
- `isDirty` compares `value` and `initialValue` with `Object.is`.
- Assigning a value identical under `Object.is` is a no-op; assigning a new value cancels active validation and clears errors unless change validation triggers.
- `setError("" | [])` clears errors and skips focus.
- `reset(nextValue?)` restores `initialValue` (or replaces it), clears errors, resets `isTouched`, and cancels active validation.

## Type Declarations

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
