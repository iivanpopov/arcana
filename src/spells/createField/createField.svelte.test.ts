import { flushSync } from "svelte"
import * as v from "valibot"
import { describe, expect, it, vi } from "vite-plus/test"

import type { StandardSchema } from "./createField.svelte.ts"
import { createField } from "./createField.svelte.ts"

class FakeElement extends EventTarget {
  readonly tagName: string
  focus = vi.fn<(options?: FocusOptions) => void>()

  constructor(tagName: string) {
    super()
    this.tagName = tagName
  }
}

const createDeferred = <Value>() => {
  let resolve!: (value: Value) => void
  let reject!: (reason?: unknown) => void
  const promise = new Promise<Value>((_resolve, _reject) => {
    resolve = _resolve
    reject = _reject
  })
  return { promise, resolve, reject }
}

const valibotNameSchema = v.pipe(v.string(), v.trim(), v.minLength(1, "Enter a name."))
const valibotAgeSchema = v.pipe(
  v.string(),
  v.trim(),
  v.minLength(1, "Enter an age."),
  v.transform(Number),
  v.number("Age must be a number."),
)

const multiIssueSchema: StandardSchema<string, string> = {
  "~standard": {
    validate(value) {
      const trimmed = value.trim()
      if (!trimmed) {
        return { issues: [{ message: "Required." }, { message: "Too short." }, { message: "" }] }
      }
      return { value: trimmed }
    },
  },
}

it("Should initialize with default empty state", () => {
  const field = createField()

  expect(field.value).toBe("")
  expect(field.initialValue).toBe("")
  expect(field.error).toBeUndefined()
  expect(field.errors).toStrictEqual([])
  expect(field.el).toBeUndefined()
  expect(field.isDirty).toBe(false)
  expect(field.isTouched).toBe(false)
  expect(field.isInvalid).toBe(false)
  expect(field.isValidating).toBe(false)
})

const VALUE_VARIANTS = [
  { name: "empty string", initial: "", next: "alpha" },
  { name: "boolean", initial: false, next: true },
  { name: "zero number", initial: 0, next: 42 },
  { name: "undefined", initial: undefined as string | undefined, next: "set" },
]

VALUE_VARIANTS.forEach(({ name, initial, next }) => {
  it(`Should handle ${name} values and return valid discriminated result`, async () => {
    const field = createField({ initialValue: initial })

    expect(field.value).toBe(initial)
    expect(field.initialValue).toBe(initial)
    expect(field.isDirty).toBe(false)

    await expect(field.validate()).resolves.toStrictEqual({
      valid: true,
      value: initial,
      errors: [],
    })

    field.value = next
    expect(field.isDirty).toBe(true)

    await expect(field.validate()).resolves.toStrictEqual({
      valid: true,
      value: next,
      errors: [],
    })
  })
})

it("Should validate using a Valibot schema and return transformed output", async () => {
  const field = createField({ initialValue: "Alpha", schema: valibotNameSchema })

  expect(field.isDirty).toBe(false)

  field.value = "   "
  expect(field.isDirty).toBe(true)

  await expect(field.validate()).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: ["Enter a name."],
  })
  expect(field.error).toBe("Enter a name.")
  expect(field.errors).toStrictEqual(["Enter a name."])
  expect(field.isInvalid).toBe(true)

  field.value = "  Gamma  "
  await expect(field.validate()).resolves.toStrictEqual({
    valid: true,
    value: "Gamma",
    errors: [],
  })
  expect(field.error).toBeUndefined()
  expect(field.errors).toStrictEqual([])
  expect(field.isInvalid).toBe(false)
})

it("Should collect all issues from a Standard Schema adapter", async () => {
  const field = createField({ schema: multiIssueSchema })

  await expect(field.validate()).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: ["Required.", "Too short.", "Invalid value."],
  })
  expect(field.error).toBe("Required.")
  expect(field.errors).toStrictEqual(["Required.", "Too short.", "Invalid value."])
})

it("Should validate using an async Standard Schema adapter", async () => {
  const deferred = createDeferred<{ value: string } | { issues: Array<{ message: string }> }>()
  const asyncSchema: StandardSchema<string, string> = {
    "~standard": {
      validate: () => deferred.promise,
    },
  }
  const field = createField({ initialValue: "alpha", schema: asyncSchema })

  const validation = field.validate()
  expect(field.isValidating).toBe(true)

  deferred.resolve({ value: "ALPHA" })

  await expect(validation).resolves.toStrictEqual({
    valid: true,
    value: "ALPHA",
    errors: [],
  })
  expect(field.isValidating).toBe(false)
})

it("Should validate using a sync validator function", async () => {
  const field = createField({
    initialValue: "",
    validate: (value) => {
      if (!value) return "Required."
      if (value === "multi") return ["First error.", "", "Second error."]
      return null
    },
  })

  await expect(field.validate()).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: ["Required."],
  })

  field.value = "multi"
  await expect(field.validate()).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: ["First error.", "Second error."],
  })
  expect(field.error).toBe("First error.")
  expect(field.errors).toStrictEqual(["First error.", "Second error."])

  field.value = "valid"
  await expect(field.validate()).resolves.toStrictEqual({
    valid: true,
    value: "valid",
    errors: [],
  })
})

it("Should validate using an async validator function", async () => {
  const deferred = createDeferred<string | undefined>()
  const field = createField({
    initialValue: "taken",
    validate: () => deferred.promise,
  })

  const validation = field.validate()
  expect(field.isValidating).toBe(true)

  deferred.resolve("Username is taken.")

  await expect(validation).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: ["Username is taken."],
  })
  expect(field.error).toBe("Username is taken.")
  expect(field.isValidating).toBe(false)
})

it("Should run schema before custom validator and pass transformed output", async () => {
  const validate = vi.fn<(age: number) => string | null>((age) =>
    age < 18 ? "Must be 18 or older." : null,
  )
  const field = createField({
    schema: valibotAgeSchema,
    validate,
  })

  await expect(field.validate()).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: ["Enter an age."],
  })
  expect(validate).not.toHaveBeenCalled()

  field.value = "  16  "
  await expect(field.validate()).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: ["Must be 18 or older."],
  })
  expect(validate).toHaveBeenCalledWith(
    16,
    expect.objectContaining({ signal: expect.any(AbortSignal) }),
  )

  field.value = " 21 "
  await expect(field.validate()).resolves.toStrictEqual({
    valid: true,
    value: 21,
    errors: [],
  })
})

it("Should clear errors on value change by default and ignore identical assignment", async () => {
  const field = createField({ schema: valibotNameSchema })

  await field.validate()
  expect(field.error).toBe("Enter a name.")

  field.value = ""
  expect(field.error).toBe("Enter a name.")

  field.value = "A"
  expect(field.error).toBeUndefined()
  expect(field.isInvalid).toBe(false)
})

it("Should preserve the empty errors array when clearing, editing, and resetting", () => {
  const field = createField()
  const errors = field.errors

  field.clearError()
  expect(field.errors).toBe(errors)
  field.value = "Alice"
  expect(field.errors).toBe(errors)
  field.reset()
  expect(field.errors).toBe(errors)
  field.setError("")
  expect(field.errors).toBe(errors)
})

it("Should preserve the empty errors array after successful validation", async () => {
  const field = createField()
  const errors = field.errors
  await field.validate()
  expect(field.errors).toBe(errors)

  const name = createField({ initialValue: "Alice", schema: valibotNameSchema })
  const nameErrors = name.errors
  await name.validate()
  expect(name.errors).toBe(nameErrors)
})

it("Should validate on change when validateOn is change", async () => {
  const field = createField({
    schema: valibotNameSchema,
    validateOn: "change",
  })

  field.value = "   "
  await Promise.resolve()
  expect(field.error).toBe("Enter a name.")

  field.value = "Alice"
  await Promise.resolve()
  expect(field.error).toBeUndefined()
})

it("Should validate on blur and mark field as touched when validateOn is blur", async () => {
  const field = createField({
    schema: valibotNameSchema,
    validateOn: "blur",
  })

  expect(field.isTouched).toBe(false)

  field.onBlur()
  await Promise.resolve()

  expect(field.isTouched).toBe(true)
  expect(field.error).toBe("Enter a name.")

  field.value = "Alice"
  expect(field.error).toBeUndefined()
})

it("Should revalidate on change after initial validation when revalidateOn is change", async () => {
  const field = createField({
    schema: valibotNameSchema,
    revalidateOn: "change",
  })

  field.value = "   "
  await Promise.resolve()
  expect(field.error).toBeUndefined()

  await field.validate()
  expect(field.error).toBe("Enter a name.")

  field.value = "Alice"
  await Promise.resolve()
  expect(field.error).toBeUndefined()

  field.value = "   "
  await Promise.resolve()
  expect(field.error).toBe("Enter a name.")
})

it("Should revalidate on blur after manual error when revalidateOn is blur", async () => {
  const field = createField({
    schema: valibotNameSchema,
    revalidateOn: "blur",
  })

  field.onBlur()
  await Promise.resolve()
  expect(field.isTouched).toBe(true)
  expect(field.error).toBeUndefined()

  field.setError("Server error")
  field.onBlur()
  await Promise.resolve()
  expect(field.error).toBe("Enter a name.")
})

const ELEMENT_TAGS = ["INPUT", "TEXTAREA", "SELECT", "BUTTON"]

ELEMENT_TAGS.forEach((tag) => {
  describe(`attach (${tag})`, () => {
    it("Should bind element, listen to blur, and clean up on detach", async () => {
      const node = new FakeElement(tag) as unknown as HTMLElement & {
        focus: ReturnType<typeof vi.fn>
      }
      const field = createField({
        schema: valibotNameSchema,
        validateOn: "blur",
      })

      const cleanup = field.attach(node)

      expect(field.el).toBe(node)

      node.dispatchEvent(new Event("blur"))
      await Promise.resolve()

      expect(field.isTouched).toBe(true)
      expect(field.error).toBe("Enter a name.")

      cleanup?.()
      expect(field.el).toBeUndefined()

      field.clearError()
      node.dispatchEvent(new Event("blur"))
      await Promise.resolve()

      expect(field.error).toBeUndefined()
    })
  })
})

it("Should not clear el on stale detach when attached to a new element", () => {
  const first = new FakeElement("INPUT") as unknown as HTMLElement
  const second = new FakeElement("TEXTAREA") as unknown as HTMLElement
  const field = createField()

  const cleanupFirst = field.attach(first)
  const cleanupSecond = field.attach(second)

  cleanupFirst?.()
  expect(field.el).toBe(second)

  cleanupSecond?.()
  expect(field.el).toBeUndefined()
})

it("Should focus attached element only when focus option is requested", async () => {
  const node = new FakeElement("INPUT") as unknown as HTMLElement & {
    focus: ReturnType<typeof vi.fn>
  }
  const field = createField({ schema: valibotNameSchema })
  const cleanup = field.attach(node)

  await field.validate()
  expect(node.focus).not.toHaveBeenCalled()

  field.setError("Server error")
  expect(node.focus).not.toHaveBeenCalled()

  await field.validate({ focus: true })
  expect(node.focus).toHaveBeenCalledOnce()
  expect(node.focus).toHaveBeenLastCalledWith()

  field.setError(["First", "Second"], { focus: true })
  expect(node.focus).toHaveBeenCalledTimes(2)
  expect(field.errors).toStrictEqual(["First", "Second"])

  field.focus({ preventScroll: true })
  expect(node.focus).toHaveBeenCalledTimes(3)
  expect(node.focus).toHaveBeenLastCalledWith({ preventScroll: true })

  cleanup?.()
})

it("Should support manual touch, setError, clearError, and reset", () => {
  const field = createField<string | undefined>({ initialValue: "Alpha" })

  field.value = "Changed"
  field.touch()
  field.setError("Server error")

  expect(field.isDirty).toBe(true)
  expect(field.isTouched).toBe(true)
  expect(field.isInvalid).toBe(true)

  field.clearError()
  expect(field.error).toBeUndefined()
  expect(field.isInvalid).toBe(false)

  field.setError("Another error")
  field.reset()
  expect(field.value).toBe("Alpha")
  expect(field.initialValue).toBe("Alpha")
  expect(field.error).toBeUndefined()
  expect(field.isDirty).toBe(false)
  expect(field.isTouched).toBe(false)

  field.reset("Beta")
  expect(field.value).toBe("Beta")
  expect(field.initialValue).toBe("Beta")
  expect(field.isDirty).toBe(false)

  const emptyValue = ([] as Array<string | undefined>)[0]
  field.reset(emptyValue)
  expect(field.value).toBeUndefined()
  expect(field.initialValue).toBeUndefined()
  expect(field.isDirty).toBe(false)
})

it("Should abort previous async validation and ignore stale results", async () => {
  const firstDeferred = createDeferred<string | null>()
  const secondDeferred = createDeferred<string | null>()
  const signals: AbortSignal[] = []

  const field = createField({
    initialValue: "first",
    validate: (value, { signal }) => {
      signals.push(signal)
      return value === "first" ? firstDeferred.promise : secondDeferred.promise
    },
  })

  const firstRun = field.validate()
  field.value = "second"
  const secondRun = field.validate()

  expect(signals[0]?.aborted).toBe(true)
  expect(signals[1]?.aborted).toBe(false)

  secondDeferred.resolve(null)
  await expect(secondRun).resolves.toStrictEqual({
    valid: true,
    value: "second",
    errors: [],
  })

  firstDeferred.resolve("Stale error.")
  await expect(firstRun).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: [],
  })

  expect(field.error).toBeUndefined()
  expect(field.isInvalid).toBe(false)
  expect(field.isValidating).toBe(false)
})

it("Should swallow abort rejection from superseded async validation", async () => {
  const field = createField({
    initialValue: "a",
    validate: (_value, { signal }) =>
      new Promise<string | undefined>((_resolve, reject) => {
        signal.addEventListener("abort", () => {
          reject(new DOMException("Aborted", "AbortError"))
        })
      }),
  })

  const run = field.validate()
  field.reset()

  await expect(run).resolves.toStrictEqual({
    valid: false,
    value: undefined,
    errors: [],
  })
  expect(field.isValidating).toBe(false)
})

it("Should reset isValidating and propagate unexpected validator errors", async () => {
  const boom = new Error("Network failure")
  const field = createField({
    validate: () => Promise.reject(boom),
  })

  await expect(field.validate()).rejects.toThrow("Network failure")
  expect(field.isValidating).toBe(false)
})

it("Should not track reactive state when calling reset inside $effect", () => {
  let source = $state("Alpha")
  const field = createField()
  let effectRuns = 0

  const cleanup = $effect.root(() => {
    $effect(() => {
      effectRuns += 1
      field.reset(source)
    })
  })

  flushSync()
  expect(effectRuns).toBe(1)
  expect(field.value).toBe("Alpha")

  field.setError("Already taken")
  flushSync()
  expect(effectRuns).toBe(1)
  expect(field.error).toBe("Already taken")

  source = "Beta"
  flushSync()
  expect(effectRuns).toBe(2)
  expect(field.value).toBe("Beta")
  expect(field.error).toBeUndefined()

  cleanup()
})

it("Should support detached method references", async () => {
  const node = new FakeElement("INPUT") as unknown as HTMLElement & {
    focus: ReturnType<typeof vi.fn>
  }
  const field = createField({ schema: valibotNameSchema })
  const { attach, validate, setError, clearError, touch, reset, focus } = field
  const cleanup = attach(node)

  touch()
  expect(field.isTouched).toBe(true)

  setError("Server error")
  expect(field.error).toBe("Server error")

  clearError()
  expect(field.error).toBeUndefined()

  await validate({ focus: true })
  expect(field.error).toBe("Enter a name.")
  expect(node.focus).toHaveBeenCalledOnce()

  focus({ preventScroll: true })
  expect(node.focus).toHaveBeenLastCalledWith({ preventScroll: true })

  reset("Beta")
  expect(field.value).toBe("Beta")
  expect(field.initialValue).toBe("Beta")
  expect(field.error).toBeUndefined()
  expect(field.isTouched).toBe(false)

  cleanup?.()
})

it("Should support detached onChange and focusable non-DOM controls", async () => {
  const control = { focus: vi.fn<(options?: FocusOptions) => void>() }
  const field = createField<string, string, typeof control>({
    schema: valibotNameSchema,
    validateOn: "blur",
    revalidateOn: "change",
  })
  const { onChange, onBlur } = field
  field.el = control

  onBlur()
  await Promise.resolve()
  expect(field.isTouched).toBe(true)
  expect(field.error).toBe("Enter a name.")

  onChange("Alice")
  await Promise.resolve()
  expect(field.value).toBe("Alice")
  expect(field.error).toBeUndefined()

  onChange("   ")
  await Promise.resolve()
  expect(field.error).toBe("Enter a name.")

  await field.validate({ focus: true })
  expect(control.focus).toHaveBeenCalledOnce()

  field.focus({ preventScroll: true })
  expect(control.focus).toHaveBeenLastCalledWith({ preventScroll: true })
})
