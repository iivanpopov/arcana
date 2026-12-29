import { flushSync } from "svelte"
import { afterEach, beforeEach, expect, it, vi } from "vite-plus/test"

import { createDebounce } from "./createDebounce.svelte.ts"

const DEFAULT_DELAY_MS = 300
const CUSTOM_DELAY_MS = 500

beforeEach(() => {
  vi.useFakeTimers()
})

afterEach(() => {
  vi.useRealTimers()
})

it("Should initialize as idle and default delay to 300ms", () => {
  const fn = vi.fn<(value: string) => void>()
  const debounced = createDebounce(fn)

  expect(debounced.isPending).toBe(false)
  expect(fn).not.toHaveBeenCalled()

  debounced.run("default")
  vi.advanceTimersByTime(DEFAULT_DELAY_MS - 1)
  expect(fn).not.toHaveBeenCalled()
  vi.advanceTimersByTime(1)
  expect(fn).toHaveBeenCalledOnce()
  expect(fn).toHaveBeenCalledWith("default")
})

it("Should invoke callback once with latest arguments after delay", () => {
  const fn = vi.fn<(value: string, count: number) => void>()
  const debounced = createDebounce(fn, CUSTOM_DELAY_MS)

  debounced.run("a", 1)
  expect(debounced.isPending).toBe(true)

  vi.advanceTimersByTime(300)
  expect(fn).not.toHaveBeenCalled()

  debounced.run("b", 2)
  vi.advanceTimersByTime(499)
  expect(fn).not.toHaveBeenCalled()
  expect(debounced.isPending).toBe(true)

  vi.advanceTimersByTime(1)
  expect(fn).toHaveBeenCalledOnce()
  expect(fn).toHaveBeenCalledWith("b", 2)
  expect(debounced.isPending).toBe(false)
})

it("Should cancel pending invocation without calling callback", () => {
  const fn = vi.fn<(value: string) => void>()
  const debounced = createDebounce(fn, DEFAULT_DELAY_MS)

  debounced.run("draft")
  expect(debounced.isPending).toBe(true)

  debounced.cancel()
  expect(debounced.isPending).toBe(false)

  vi.advanceTimersByTime(DEFAULT_DELAY_MS)
  expect(fn).not.toHaveBeenCalled()
})

it("Should do nothing when cancel is called without a pending callback", () => {
  const fn = vi.fn<(value: string) => void>()
  const debounced = createDebounce(fn, DEFAULT_DELAY_MS)

  expect(() => debounced.cancel()).not.toThrow()
  expect(debounced.isPending).toBe(false)
  vi.advanceTimersByTime(DEFAULT_DELAY_MS)
  expect(fn).not.toHaveBeenCalled()
})

it("Should flush pending invocation immediately and ignore idle flush", () => {
  const fn = vi.fn<(value: string) => void>()
  const debounced = createDebounce(fn, DEFAULT_DELAY_MS)

  debounced.flush()
  expect(fn).not.toHaveBeenCalled()

  debounced.run("first")
  debounced.run("latest")
  debounced.flush()

  expect(fn).toHaveBeenCalledOnce()
  expect(fn).toHaveBeenCalledWith("latest")
  expect(debounced.isPending).toBe(false)

  vi.advanceTimersByTime(DEFAULT_DELAY_MS)
  expect(fn).toHaveBeenCalledOnce()
})

it("Should support detached method references", () => {
  const fn = vi.fn<(value: string) => void>()
  const { run, flush, cancel } = createDebounce(fn, DEFAULT_DELAY_MS)

  run("one")
  cancel()
  vi.advanceTimersByTime(DEFAULT_DELAY_MS)
  expect(fn).not.toHaveBeenCalled()

  run("two")
  flush()
  expect(fn).toHaveBeenCalledOnce()
  expect(fn).toHaveBeenCalledWith("two")
})

it("Should keep state consistent when callback schedules another run", () => {
  let runs = 0
  const debounced = createDebounce(() => {
    runs += 1
    if (runs === 1) debounced.run()
  }, 100)

  debounced.run()
  vi.advanceTimersByTime(100)
  expect(runs).toBe(1)
  expect(debounced.isPending).toBe(true)

  vi.advanceTimersByTime(100)
  expect(runs).toBe(2)
  expect(debounced.isPending).toBe(false)
})

it("Should update reactive effects when isPending changes", () => {
  const debounced = createDebounce<[value: string]>(() => {}, 100)
  const states: boolean[] = []

  const cleanup = $effect.root(() => {
    $effect(() => {
      states.push(debounced.isPending)
    })
  })

  flushSync()
  debounced.run("a")
  flushSync()
  vi.advanceTimersByTime(100)
  flushSync()

  expect(states).toStrictEqual([false, true, false])
  cleanup()
})
