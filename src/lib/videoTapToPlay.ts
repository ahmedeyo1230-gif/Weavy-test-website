// iPhones in Low Power Mode block every autoplaying video, even muted ones,
// and iOS then draws its own grey play button over it (hidden in index.css,
// so the poster frame shows instead). Playback is allowed after the visitor
// interacts, so each tap or key press retries any background video that is
// on screen but paused. Desktop and normal phones never reach the retry,
// because their videos are already playing.

function onScreen(video: HTMLVideoElement) {
  const r = video.getBoundingClientRect()
  return r.bottom > 0 && r.top < window.innerHeight && r.width > 0 && r.height > 0
}

function retryPausedBackgroundVideos() {
  document.querySelectorAll('video').forEach((video) => {
    // Background videos only: looping and muted, with no visible controls.
    if (!video.loop || video.controls || !video.paused) return
    if (!video.currentSrc && !video.getAttribute('src')) return
    if (!onScreen(video)) return
    video.muted = true
    video.play().catch(() => {})
  })
}

export function enableVideoTapToPlay() {
  if (typeof window === 'undefined') return
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const opts = { capture: true, passive: true } as const
  window.addEventListener('touchend', retryPausedBackgroundVideos, opts)
  window.addEventListener('click', retryPausedBackgroundVideos, opts)
  window.addEventListener('keydown', retryPausedBackgroundVideos, opts)
}
