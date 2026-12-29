export interface CreateDebounce<Args extends unknown[] = []> {
  /** True while the timer is active. Becomes false before the callback starts. */
  readonly isPending: boolean
  /** Schedules a call, replacing the previous timer and arguments. */
  run: (...args: Args) => void
  /** Clears the pending call and its arguments. */
  cancel: () => void
  /** Runs the pending call immediately. Does nothing when idle. */
  flush: () => void
}

export const createDebounce = <Args extends unknown[] = []>(
  callback: (...args: Args) => unknown,
  delay = 300,
): CreateDebounce<Args> => {
  let isPending = $state(false)
  let timeoutId: ReturnType<typeof setTimeout> | undefined
  let pendingArgs: Args | undefined

  const clearTimer = () => {
    clearTimeout(timeoutId)
    timeoutId = undefined
  }

  const invoke = () => {
    const args = pendingArgs
    timeoutId = undefined
    pendingArgs = undefined
    isPending = false
    if (args !== undefined) void callback(...args)
  }

  return {
    get isPending() {
      return isPending
    },
    run(...args) {
      clearTimer()
      pendingArgs = args
      isPending = true
      timeoutId = setTimeout(invoke, delay)
    },
    cancel() {
      clearTimer()
      pendingArgs = undefined
      isPending = false
    },
    flush() {
      if (!isPending) return
      clearTimer()
      invoke()
    },
  }
}
