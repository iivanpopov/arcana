import { flushSync } from "svelte"
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test"

import type { CreateDebounced } from "./createDebounced.svelte.ts"
import { createDebounced } from "./createDebounced.svelte.ts"

const DELAY_MS = 300

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

it("Should initialize with the current getter value and default delay to 300ms", () => {
  let source = $state("a")
  let debounced!: CreateDebounced<string>

  const cleanup = $effect.root(() => {
    debounced = createDebounced(() => source)
  })

  flushSync()
  expect(debounced.current).toBe("a")
  expect(debounced.isPending).toBe(false)

  source = "b"
  flushSync()
  vi.advanceTimersByTime(DELAY_MS - 1)
  expect(debounced.current).toBe("a")

  vi.advanceTimersByTime(1)
  expect(debounced.current).toBe("b")
  expect(debounced.isPending).toBe(false)

  cleanup()
})

it("Should update current value after custom delay and track isPending", () => {
  let source = $state("a")
  let debounced!: CreateDebounced<string>

  const cleanup = $effect.root(() => {
    debounced = createDebounced(() => source, DELAY_MS)
  })

  flushSync()
  expect(debounced.current).toBe("a")
  expect(debounced.isPending).toBe(false)

  source = "b"
  flushSync()
  expect(debounced.current).toBe("a")
  expect(debounced.isPending).toBe(true)

  vi.advanceTimersByTime(DELAY_MS - 1)
  expect(debounced.current).toBe("a")
  expect(debounced.isPending).toBe(true)

  source = "c"
  flushSync()
  vi.advanceTimersByTime(DELAY_MS - 1)
  expect(debounced.current).toBe("a")

  vi.advanceTimersByTime(1)
  expect(debounced.current).toBe("c")
  expect(debounced.isPending).toBe(false)

  cleanup()
})

it("Should cancel pending update when source reverts to current value", () => {
  let source = $state("alpha")
  let debounced!: CreateDebounced<string>

  const cleanup = $effect.root(() => {
    debounced = createDebounced(() => source, DELAY_MS)
  })

  flushSync()
  source = "beta"
  flushSync()
  expect(debounced.isPending).toBe(true)

  source = "alpha"
  flushSync()
  expect(debounced.isPending).toBe(false)

  vi.advanceTimersByTime(DELAY_MS)
  expect(debounced.current).toBe("alpha")

  cleanup()
})

it("Should support cancel and flush with detached references", () => {
  let source = $state(1)
  let debounced!: CreateDebounced<number>

  const cleanup = $effect.root(() => {
    debounced = createDebounced(() => source, DELAY_MS)
  })

  flushSync()
  const { cancel, flush } = debounced

  source = 2
  flushSync()
  cancel()
  vi.advanceTimersByTime(DELAY_MS)
  expect(debounced.current).toBe(1)
  expect(debounced.isPending).toBe(false)

  source = 3
  flush()
  expect(debounced.current).toBe(3)
  expect(debounced.isPending).toBe(false)

  expect(() => cancel()).not.toThrow()
  expect(debounced.current).toBe(3)
  expect(debounced.isPending).toBe(false)

  cleanup()
})

it("Should clear pending update on effect teardown", () => {
  let source = $state("initial")
  let debounced!: CreateDebounced<string>

  const cleanup = $effect.root(() => {
    debounced = createDebounced(() => source, DELAY_MS)
  })

  flushSync()
  source = "updated"
  flushSync()
  expect(debounced.isPending).toBe(true)

  cleanup()
  vi.advanceTimersByTime(DELAY_MS)
  expect(debounced.current).toBe("initial")
})
