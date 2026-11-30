const SESSION_KEY = 'weavy-intro-seen'

/** The intro runs on the first homepage visit of a browser session only, so
 *  returning to the homepage is instant (as the Privacy notice describes).
 *  Deep links and reduced-motion visitors go straight to the content. */
export function shouldPlayIntro(): boolean {
  if (window.location.pathname !== '/') return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    if (window.sessionStorage.getItem(SESSION_KEY)) return false
    window.sessionStorage.setItem(SESSION_KEY, '1')
  } catch {
    return false
  }
  return true
}
