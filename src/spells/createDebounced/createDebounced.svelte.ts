import { untrack } from "svelte"

export interface CreateDebounced<Value> {
  /** Starts with the initial getter value and updates after changes pause. */
  readonly current: Value
  /** True while an update is scheduled. */
  readonly isPending: boolean
  /** Clears the timer and keeps the last committed value. */
  cancel: () => void
  /** Reads the latest getter value and commits it immediately. */
  flush: () => void
}

export const createDebounced = <Value>(
  getter: () => Value,
  delay = 300,
): CreateDebounced<Value> => {
  let current = $state(untrack(getter))
  let isPending = $state(false)
  let timeoutId: ReturnType<typeof setTimeout> | undefined
  let hasPending = false

  const clearTimer = () => {
    clearTimeout(timeoutId)
    timeoutId = undefined
  }

  const cancel = () => {
    clearTimer()
    hasPending = false
    isPending = false
  }

  const schedule = (nextValue: Value) => {
    clearTimer()
    hasPending = true
    isPending = true
    timeoutId = setTimeout(() => {
      timeoutId = undefined
      hasPending = false
      isPending = false
      current = nextValue
    }, delay)
  }

  $effect(() => {
    const nextValue = getter()
    if (
      Object.is(
        untrack(() => current),
        nextValue,
      )
    ) {
      if (hasPending) cancel()
      return
    }

    schedule(nextValue)
    return clearTimer
  })

  return {
    get current() {
      return current
    },
    get isPending() {
      return isPending
    },
    cancel,
    flush() {
      clearTimer()
      current = untrack(getter)
      hasPending = false
      isPending = false
    },
  }
}
