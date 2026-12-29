import type { Attachment } from "svelte/attachments"
import { untrack } from "svelte"

export interface StandardSchemaIssue {
  readonly message: string
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }> | undefined
}

export type StandardSchemaResult<Output> =
  | {
      readonly value: Output
      readonly issues?: undefined
    }
  | {
      readonly value?: undefined
      readonly issues: readonly StandardSchemaIssue[]
    }

/** @ignore */
export interface StandardSchema<Input = unknown, Output = Input> {
  readonly "~standard": {
    readonly version?: 1
    readonly vendor?: string
    readonly validate: (
      value: Input,
    ) => StandardSchemaResult<Output> | Promise<StandardSchemaResult<Output>>
    readonly types?:
      | {
          readonly input: Input
          readonly output: Output
        }
      | undefined
  }
}

export type FieldValidateEvent = "blur" | "change"

export type FieldValidatorResult = string | readonly string[] | null | undefined

export interface FieldValidatorContext {
  readonly signal: AbortSignal
}

export type FieldValidator<Value = string> = (
  value: Value,
  context: FieldValidatorContext,
) => FieldValidatorResult | Promise<FieldValidatorResult>

export type FieldValidationResult<Output = string> =
  | {
      readonly valid: true
      readonly value: Output
      readonly errors: readonly []
    }
  | {
      readonly valid: false
      readonly value: undefined
      readonly errors: readonly string[]
    }

export interface FieldFocusOptions {
  focus?: boolean
}

export type FieldOptions<Value = string, Output = Value> = (string extends Value
  ? { initialValue?: Value }
  : { initialValue: Value }) & {
  /** Standard Schema V1 adapter. Runs before `validate`. */
  schema?: StandardSchema<Value, Output>
  /** Custom sync or async validator receiving the parsed output and an `AbortSignal`. */
  validate?: FieldValidator<Output>
  /** Initial validation trigger (`"blur"` or `"change"`). Omit for manual validation. */
  validateOn?: FieldValidateEvent
  /** Additional trigger used after validation or an error (`"blur"` or `"change"`). */
  revalidateOn?: FieldValidateEvent
}

export interface CreateField<
  Value = string,
  Output = Value,
  Element extends { focus: (options?: FocusOptions) => void } = HTMLElement,
> {
  /** Current input value. */
  value: Value
  /** Baseline value compared by `isDirty` using `Object.is`. */
  readonly initialValue: Value
  /** All current validation error messages. */
  readonly errors: readonly string[]
  /** First validation error message, if any. */
  readonly error: string | undefined
  /** True when `value` differs from `initialValue` under `Object.is`. */
  readonly isDirty: boolean
  /** True after blur or `touch()`. */
  readonly isTouched: boolean
  /** True when `errors` is non-empty. */
  readonly isInvalid: boolean
  /** True while async validation is running. */
  readonly isValidating: boolean
  /** Attached DOM element or focusable component reference. */
  el: Element | undefined
  /** Svelte attachment that stores the element in `el` and tracks blur. */
  attach: Attachment<Element extends EventTarget ? Element : HTMLElement>
  /** Updates `value`, cancels pending validation, and runs change validation or clears errors. */
  onChange: (nextValue: Value) => void
  /** Blur handler that marks the field touched and runs blur validation when configured. */
  onBlur: () => void
  /** Runs schema and custom validation, returning a discriminated result. */
  validate: (options?: FieldFocusOptions) => Promise<FieldValidationResult<Output>>
  /** Sets one or more errors; empty strings or arrays clear errors. */
  setError: (error: string | readonly string[], options?: FieldFocusOptions) => void
  /** Clears all current errors. */
  clearError: () => void
  /** Marks the field as touched. */
  touch: () => void
  /**
   * Restores the baseline, clears errors and touched state, and aborts validation. Pass a value to
   * set a new baseline.
   */
  reset: (nextValue?: Value) => void
  /** Focuses the attached element. */
  focus: (options?: FocusOptions) => void
}

const normalizeErrors = (input: FieldValidatorResult): string[] => {
  if (typeof input === "string") return input ? [input] : []
  if (Array.isArray(input)) return input.filter(Boolean)
  return []
}

export const createField = <
  Value = string,
  Output = Value,
  Element extends { focus: (options?: FocusOptions) => void } = HTMLElement,
>(
  options: FieldOptions<Value, Output> = {} as FieldOptions<Value, Output>,
): CreateField<Value, Output, Element> => {
  const { schema, validate: validateFn, validateOn, revalidateOn } = options
  const start = ("initialValue" in options ? options.initialValue : "") as Value

  let initialValue = $state(start)
  let value = $state(start)
  let errors = $state<readonly string[]>([])
  let isTouched = $state(false)
  let isValidating = $state(false)
  let el = $state<Element | undefined>()

  let hasValidated = false
  let abortController: AbortController | undefined

  const cancelValidation = () => {
    if (!abortController) return
    abortController.abort()
    abortController = undefined
    isValidating = false
  }

  const clearError = () => {
    if (untrack(() => errors.length > 0)) errors = []
  }

  const focus = (focusOptions?: FocusOptions) => {
    const node = untrack(() => el)
    if (focusOptions) {
      node?.focus(focusOptions)
      return
    }
    node?.focus()
  }

  const shouldValidate = (event: FieldValidateEvent) =>
    validateOn === event ||
    (revalidateOn === event && (hasValidated || untrack(() => errors.length > 0)))

  const validate = async (
    validateOptions?: FieldFocusOptions,
  ): Promise<FieldValidationResult<Output>> => {
    cancelValidation()

    const currentValue = value
    if (!schema && !validateFn) {
      clearError()
      hasValidated = true
      return { valid: true, value: currentValue as unknown as Output, errors: [] }
    }

    const controller = new AbortController()
    abortController = controller
    isValidating = true

    const aborted = (): FieldValidationResult<Output> => ({
      valid: false,
      value: undefined,
      errors,
    })

    const fail = (nextErrors: readonly string[]): FieldValidationResult<Output> => {
      errors = nextErrors
      hasValidated = true
      if (validateOptions?.focus) focus()
      return { valid: false, value: undefined, errors: nextErrors }
    }

    try {
      let output: Output

      if (schema) {
        const result = await schema["~standard"].validate(currentValue)
        if (controller.signal.aborted) return aborted()
        if (result.issues && result.issues.length > 0) {
          return fail(result.issues.map((issue) => issue.message || "Invalid value."))
        }
        output = result.value as Output
      } else {
        output = currentValue as unknown as Output
      }

      if (validateFn) {
        const customResult = await validateFn(output, { signal: controller.signal })
        if (controller.signal.aborted) return aborted()
        const customErrors = normalizeErrors(customResult)
        if (customErrors.length > 0) return fail(customErrors)
      }

      clearError()
      hasValidated = true
      return { valid: true, value: output, errors: [] }
    } catch (error) {
      if (controller.signal.aborted) return aborted()
      throw error
    } finally {
      if (abortController === controller) {
        isValidating = false
        abortController = undefined
      }
    }
  }

  const onChange = (nextValue: Value) => {
    if (
      Object.is(
        untrack(() => value),
        nextValue,
      )
    ) {
      return
    }
    value = nextValue
    cancelValidation()
    if (shouldValidate("change")) {
      void validate()
      return
    }
    clearError()
  }

  const onBlur = () => {
    isTouched = true
    if (shouldValidate("blur")) void validate()
  }

  const attach: Attachment<Element extends EventTarget ? Element : HTMLElement> = (node) => {
    const element = node as unknown as Element
    el = element
    node.addEventListener("blur", onBlur)
    return () => {
      node.removeEventListener("blur", onBlur)
      if (el === element) el = undefined
    }
  }

  return {
    get value() {
      return value
    },
    set value(nextValue) {
      onChange(nextValue)
    },
    get initialValue() {
      return initialValue
    },
    get errors() {
      return errors
    },
    get error() {
      return errors[0]
    },
    get isDirty() {
      return !Object.is(value, initialValue)
    },
    get isTouched() {
      return isTouched
    },
    get isInvalid() {
      return errors.length > 0
    },
    get isValidating() {
      return isValidating
    },
    get el() {
      return el
    },
    set el(nextEl) {
      el = nextEl
    },
    attach,
    onChange,
    onBlur,
    validate,
    setError(nextError, errorOptions) {
      cancelValidation()
      const nextErrors = normalizeErrors(nextError)
      if (nextErrors.length === 0) {
        clearError()
        return
      }
      errors = nextErrors
      if (errorOptions?.focus) focus()
    },
    clearError,
    touch() {
      isTouched = true
    },
    reset(nextValue?: Value) {
      const target = arguments.length > 0 ? (nextValue as Value) : untrack(() => initialValue)
      cancelValidation()
      initialValue = target
      value = target
      clearError()
      isTouched = false
      hasValidated = false
    },
    focus,
  }
}
