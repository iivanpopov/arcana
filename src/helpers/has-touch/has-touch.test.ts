// @vitest-environment node
import { afterEach, expect, it, vi } from "vite-plus/test"

import { hasTouch } from "./has-touch.ts"

afterEach(() => {
  vi.unstubAllGlobals()
})

it("Should check the current touch capability on every call", () => {
  vi.stubGlobal("navigator", { userAgent: "Windows NT 10.0", maxTouchPoints: 10 })
  expect(hasTouch()).toBe(true)

  vi.stubGlobal("navigator", { userAgent: "iPhone", maxTouchPoints: 0 })
  expect(hasTouch()).toBe(false)
})

it("Should return false when touch information is unavailable", () => {
  expect(hasTouch()).toBe(false)
})
