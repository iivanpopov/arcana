import { defineSpell } from "../../internal/define-spell.ts"

class Debounce<TArgs extends unknown[] = []> {
  private readonly callback: (...args: TArgs) => unknown
  private readonly delay: number
  private timeoutId: ReturnType<typeof setTimeout> | undefined
  private pendingArgs: TArgs | undefined
  private _isPending = $state(false)

  constructor(callback: (...args: TArgs) => unknown, delay = 300) {
    this.callback = callback
    this.delay = delay
  }

  get isPending(): boolean {
    return this._isPending
  }

  run = (...args: TArgs): void => {
    this.clearTimer()
    this.pendingArgs = args
    this._isPending = true
    this.timeoutId = setTimeout(() => {
      this.invoke()
    }, this.delay)
  }

  cancel = (): void => {
    this.clearTimer()
    this.pendingArgs = undefined
    this._isPending = false
  }

  flush = (): void => {
    if (!this._isPending) return
    this.clearTimer()
    this.invoke()
  }

  private clearTimer() {
    if (this.timeoutId === undefined) return
    clearTimeout(this.timeoutId)
    this.timeoutId = undefined
  }

  private invoke() {
    const args = this.pendingArgs
    this.timeoutId = undefined
    this.pendingArgs = undefined
    this._isPending = false
    if (args !== undefined) {
      void this.callback(...args)
    }
  }
}

export type { Debounce as CreateDebounceResult }

export const createDebounce = /* @__PURE__ */ defineSpell(Debounce)
