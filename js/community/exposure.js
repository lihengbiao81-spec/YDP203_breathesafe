let featureVisible = true
let exposureId,
  clickedCard = false,
  vis = false,
  seenCard = false,
  watchTimer,
  observer
function exposure(reset = false) {
  clearTimeout(watchTimer)
  if (reset === true || !vis || document.hidden) seenCard = false
  if (!vis || document.hidden || seenCard || document.querySelector('dialog[open]')) return
  const id = currentStory()?.id
  watchTimer = setTimeout(() => {
    if (document.hidden || !vis || document.querySelector('dialog[open]') || id !== currentStory()?.id)
      return
    seenCard = true
    clickedCard = false
    exposureId = id && !key ? window.bsCount('slide_seen') : null
    measure(id ? 'article_impression' : 'impression', id ? 'article' : 'home')
  }, 1000)
}
if (window.IntersectionObserver) {
  observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1]
      featureVisible = entry.isIntersecting
      air.classList.toggle('offscreen', !featureVisible)
      vis = entry.intersectionRatio >= 0.5
      exposure()
      schedule()
    },
    { threshold: [0, 0.5] },
  )
  observer.observe(air)
  document.addEventListener('visibilitychange', () => {
    exposure()
    schedule()
  })
  const watch = new MutationObserver(() => {
    exposure()
    schedule()
  })
  document
    .querySelectorAll('dialog')
    .forEach((x) => watch.observe(x, { attributes: true, attributeFilter: ['open'] }))
}
