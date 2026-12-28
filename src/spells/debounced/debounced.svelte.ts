import { untrack } from "svelte"

import { defineSpell } from "../../internal/define-spell.ts"

class Debounced<TValue> {
  private readonly getter: () => TValue
  private readonly delay: number
  private _current = $state<TValue>() as TValue
  private _isPending = $state(false)
  private timeoutId: ReturnType<typeof setTimeout> | undefined
  private hasPending = false

  constructor(getter: () => TValue, delay = 300) {
    this.getter = getter
    this.delay = delay
    this._current = untrack(getter)

    $effect(() => {
      const nextValue = this.getter()
      if (
        Object.is(
          untrack(() => this._current),
          nextValue,
        )
      ) {
        if (this.hasPending) this.cancel()
        return
      }

      this.schedule(nextValue)
      return () => {
        this.clearTimer()
      }
    })
  }

  get current(): TValue {
    return this._current
  }

  get isPending(): boolean {
    return this._isPending
  }

  cancel = (): void => {
    this.clearTimer()
    this.hasPending = false
    this._isPending = false
  }

  flush = (): void => {
    this.clearTimer()
    this._current = untrack(this.getter)
    this.hasPending = false
    this._isPending = false
  }

  private schedule(nextValue: TValue) {
    this.clearTimer()
    this.hasPending = true
    this._isPending = true
    this.timeoutId = setTimeout(() => {
      this.timeoutId = undefined
      this.hasPending = false
      this._isPending = false
      this._current = nextValue
    }, this.delay)
  }

  private clearTimer() {
    if (this.timeoutId === undefined) return
    clearTimeout(this.timeoutId)
    this.timeoutId = undefined
  }
}

export type { Debounced as CreateDebouncedResult }

export const createDebounced = /* @__PURE__ */ defineSpell(Debounced)
