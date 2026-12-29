// @vitest-environment node
import { afterEach, expect, it, vi } from "vite-plus/test"

import { isMobile } from "./isMobile.ts"

afterEach(() => {
  vi.unstubAllGlobals()
})

it("Should return false when browser information is unavailable", () => {
  expect(isMobile()).toBe(false)
})

const USER_AGENT_CASES = [
  ["Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X)", true],
  ["Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Mobile Safari/537.36", true],
  ["Mozilla/5.0 (Linux; Android 14) Chrome/131.0 Safari/537.36", false],
  ["Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) Mobile/15E148", false],
  ["Mozilla/5.0 (Windows NT 10.0; Win64; x64)", false],
  ["", false],
] as const

USER_AGENT_CASES.forEach(([userAgent, expected]) => {
  it(`Should classify the supplied user agent "${userAgent}"`, () => {
    expect(isMobile(userAgent)).toBe(expected)
  })
})

it("Should prefer the browser's mobile hint unless a user agent was supplied", () => {
  vi.stubGlobal("navigator", { userAgent: "Mobile", userAgentData: { mobile: false } })
  expect(isMobile()).toBe(false)
  expect(isMobile("iPhone")).toBe(true)

  vi.stubGlobal("navigator", { userAgent: "", userAgentData: { mobile: true } })
  expect(isMobile()).toBe(true)
  expect(isMobile("")).toBe(false)
})

it("Should use the browser user agent independently of touch support", () => {
  vi.stubGlobal("navigator", { userAgent: "Windows NT 10.0", maxTouchPoints: 10 })
  expect(isMobile()).toBe(false)

  vi.stubGlobal("navigator", { userAgent: "iPhone", maxTouchPoints: 0 })
  expect(isMobile()).toBe(true)
})
