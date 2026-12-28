import { expect, expectTypeOf, it } from "vite-plus/test"

import { defineSpell } from "./define-spell.ts"

it("Should create independent instances and forward optional arguments", () => {
  class Counter {
    value: number

    constructor(value = 0) {
      this.value = value
    }
  }

  const createCounter = defineSpell(Counter)
  const first = createCounter(2)
  const second = createCounter()
  first.value++
  expect(first).toBeInstanceOf(Counter)
  expect(first.value).toBe(3)
  expect(second.value).toBe(0)
})

it("Should preserve defaults, inferred types and explicit type arguments", () => {
  class Value<T = string> {
    current: T | undefined

    constructor(initial?: T) {
      this.current = initial
    }
  }

  const createValue = defineSpell(Value)
  expectTypeOf(createValue().current).toEqualTypeOf<string | undefined>()
  expectTypeOf(createValue(false)).toEqualTypeOf<Value<boolean>>()
  expectTypeOf(createValue<string | number>(42)).toEqualTypeOf<Value<string | number>>()
})

it("Should infer the parameter tuple and return type of a callback", () => {
  class Callback<TArgs extends unknown[], TResult> {
    run: (...args: TArgs) => TResult

    constructor(run: (...args: TArgs) => TResult) {
      this.run = run
    }
  }

  const createCallback = defineSpell(Callback)
  const callback = createCallback((text: string, count: number) => text.repeat(count))
  expectTypeOf(callback).toEqualTypeOf<Callback<[string, number], string>>()
  expect(callback.run("a", 2)).toBe("aa")
})
