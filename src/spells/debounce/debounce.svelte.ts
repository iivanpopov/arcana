export interface CreateDebounceResult<Args extends unknown[] = []> {
  readonly isPending: boolean
  run: (...args: Args) => void
  cancel: () => void
  flush: () => void
}

export const createDebounce = <Args extends unknown[] = []>(
  callback: (...args: Args) => unknown,
  delay = 300,
): CreateDebounceResult<Args> => {
  let isPending = $state(false)
  let timeoutId: ReturnType<typeof setTimeout> | undefined
  let pendingArgs: Args | undefined

  const clearTimer = () => {
    if (timeoutId === undefined) return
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
