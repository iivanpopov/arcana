import type { Attachment } from "svelte/attachments"
import { untrack } from "svelte"

export interface StandardSchemaIssue {
  readonly message: string
  readonly path?: ReadonlyArray<PropertyKey | { readonly key: PropertyKey }> | undefined
}

export type StandardSchemaResult<TOutput> =
  | {
      readonly value: TOutput
      readonly issues?: undefined
    }
  | {
      readonly value?: undefined
      readonly issues: readonly StandardSchemaIssue[]
    }

export interface StandardSchema<TInput = unknown, TOutput = TInput> {
  readonly "~standard": {
    readonly version?: 1
    readonly vendor?: string
    readonly validate: (
      value: TInput,
    ) => StandardSchemaResult<TOutput> | Promise<StandardSchemaResult<TOutput>>
    readonly types?:
      | {
          readonly input: TInput
          readonly output: TOutput
        }
      | undefined
  }
}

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
  | {
      readonly valid: true
      readonly value: TOutput
      readonly errors: readonly []
    }
  | {
      readonly valid: false
      readonly value: undefined
      readonly errors: readonly string[]
    }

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

const normalizeErrors = (input: FieldValidatorResult): string[] => {
  if (typeof input === "string") return input ? [input] : []
  if (Array.isArray(input)) return input.filter(Boolean)
  return []
}

export class Field<TValue = string, TOutput = TValue, TElement extends HTMLElement = HTMLElement> {
  #initialValue = $state<TValue>("" as TValue)
  #value = $state<TValue>("" as TValue)
  #errors = $state<readonly string[]>([])
  #isTouched = $state(false)
  #isValidating = $state(false)

  #schema: StandardSchema<TValue, TOutput> | undefined
  #validate: FieldValidator<TOutput> | undefined
  #validateOn: FieldValidateEvent | undefined
  #revalidateOn: FieldValidateEvent | undefined

  #hasValidated = false
  #abortController: AbortController | undefined

  el = $state<TElement | undefined>()

  constructor(options: FieldOptions<TValue, TOutput> = {} as FieldOptions<TValue, TOutput>) {
    const initialValue = ("initialValue" in options ? options.initialValue : "") as TValue

    this.#initialValue = initialValue
    this.#value = initialValue
    this.#schema = options.schema
    this.#validate = options.validate
    this.#validateOn = options.validateOn
    this.#revalidateOn = options.revalidateOn
  }

  get value(): TValue {
    return this.#value
  }

  set value(nextValue: TValue) {
    const currentValue = untrack(() => this.#value)
    if (Object.is(currentValue, nextValue)) return

    this.#value = nextValue
    this.#cancelValidation()

    const shouldValidate =
      this.#validateOn === "change" ||
      (this.#revalidateOn === "change" && (this.#hasValidated || untrack(() => this.isInvalid)))

    if (shouldValidate) {
      void this.validate()
      return
    }

    this.clearError()
  }

  get initialValue(): TValue {
    return this.#initialValue
  }

  get errors(): readonly string[] {
    return this.#errors
  }

  get error(): string | undefined {
    return this.#errors[0]
  }

  get isDirty(): boolean {
    return !Object.is(this.#value, this.#initialValue)
  }

  get isTouched(): boolean {
    return this.#isTouched
  }

  get isInvalid(): boolean {
    return this.#errors.length > 0
  }

  get isValidating(): boolean {
    return this.#isValidating
  }

  attach: Attachment<TElement> = (node) => {
    this.el = node
    node.addEventListener("blur", this.onBlur)

    return () => {
      node.removeEventListener("blur", this.onBlur)
      if (this.el === node) {
        this.el = undefined
      }
    }
  }

  onBlur = () => {
    this.#isTouched = true

    const shouldValidate =
      this.#validateOn === "blur" ||
      (this.#revalidateOn === "blur" && (this.#hasValidated || this.isInvalid))

    if (shouldValidate) {
      void this.validate()
    }
  }

  async validate(options?: FieldErrorOptions): Promise<FieldValidationResult<TOutput>> {
    this.#cancelValidation()

    const currentValue = this.#value
    if (!this.#schema && !this.#validate) {
      this.clearError()
      this.#hasValidated = true
      return { valid: true, value: currentValue as unknown as TOutput, errors: [] }
    }

    const controller = new AbortController()
    this.#abortController = controller
    this.#isValidating = true

    const fail = (errors: readonly string[]): FieldValidationResult<TOutput> => {
      this.#errors = errors
      this.#hasValidated = true
      if (options?.focus) this.focus()
      return { valid: false, value: undefined, errors }
    }

    try {
      let output: TOutput

      if (this.#schema) {
        const result = await this.#schema["~standard"].validate(currentValue)
        if (controller.signal.aborted) {
          return { valid: false, value: undefined, errors: this.#errors }
        }
        if (result.issues && result.issues.length > 0) {
          return fail(result.issues.map((issue) => issue.message || "Invalid value."))
        }
        output = result.value as TOutput
      } else {
        output = currentValue as unknown as TOutput
      }

      if (this.#validate) {
        const customResult = await this.#validate(output, { signal: controller.signal })
        if (controller.signal.aborted) {
          return { valid: false, value: undefined, errors: this.#errors }
        }
        const customErrors = normalizeErrors(customResult)
        if (customErrors.length > 0) {
          return fail(customErrors)
        }
      }

      this.clearError()
      this.#hasValidated = true
      return { valid: true, value: output, errors: [] }
    } catch (error) {
      if (controller.signal.aborted) {
        return { valid: false, value: undefined, errors: this.#errors }
      }
      throw error
    } finally {
      if (this.#abortController === controller) {
        this.#isValidating = false
        this.#abortController = undefined
      }
    }
  }

  setError(error: string | readonly string[], options?: FieldErrorOptions) {
    this.#cancelValidation()
    const nextErrors = normalizeErrors(error)
    if (nextErrors.length === 0) {
      this.clearError()
      return
    }

    this.#errors = nextErrors
    if (options?.focus) this.focus()
  }

  clearError() {
    if (untrack(() => this.isInvalid)) this.#errors = []
  }

  touch() {
    this.#isTouched = true
  }

  reset(nextValue?: TValue) {
    const target = arguments.length > 0 ? (nextValue as TValue) : untrack(() => this.#initialValue)
    this.#cancelValidation()
    this.#initialValue = target
    this.#value = target
    this.clearError()
    this.#isTouched = false
    this.#hasValidated = false
  }

  focus(options?: FocusOptions) {
    const el = untrack(() => this.el)
    if (options) {
      el?.focus(options)
      return
    }
    el?.focus()
  }

  #cancelValidation() {
    if (!this.#abortController) return
    this.#abortController.abort()
    this.#abortController = undefined
    this.#isValidating = false
  }
}
