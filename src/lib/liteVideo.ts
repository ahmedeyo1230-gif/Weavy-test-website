// Visitors who turned on Data Saver, or are on a very slow (2G-class)
// connection, get the still poster frame instead of the background videos.
type NetInfo = { saveData?: boolean; effectiveType?: string }

export function prefersLiteVideo(): boolean {
  if (typeof navigator === 'undefined') return false
  const c = (navigator as Navigator & { connection?: NetInfo }).connection
  if (!c) return false
  return !!c.saveData || c.effectiveType === 'slow-2g' || c.effectiveType === '2g'
}
