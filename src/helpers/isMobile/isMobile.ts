interface MobileNavigator {
  userAgent: string
  userAgentData?: { mobile: boolean }
}

export const isMobile = (userAgent?: string): boolean => {
  const source: MobileNavigator | undefined =
    userAgent === undefined ? globalThis.navigator : { userAgent }

  if (!source) return false
  if (source.userAgentData?.mobile !== undefined) return source.userAgentData.mobile
  if (/iPad|Tablet|Silk\//i.test(source.userAgent)) return false
  return /Mobi|iPhone|iPod|Windows Phone/i.test(source.userAgent)
}
