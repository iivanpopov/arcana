import { untrack } from "svelte"

export interface CreateDebouncedResult<Value> {
  readonly current: Value
  readonly isPending: boolean
  cancel: () => void
  flush: () => void
}

export const createDebounced = <Value>(
  getter: () => Value,
  delay = 300,
): CreateDebouncedResult<Value> => {
  let current = $state(untrack(getter))
  let isPending = $state(false)
  let timeoutId: ReturnType<typeof setTimeout> | undefined
  let hasPending = false

  const clearTimer = () => {
    if (timeoutId === undefined) return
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
