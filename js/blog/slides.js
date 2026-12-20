function isIG() {
  return slide === Math.min(2, posts.length + 1)
}
function currentStory() {
  return !slide || isIG() ? null : posts[slide > 2 ? slide - 2 : slide - 1]
}
function showSlide(n) {
  slide = (n + posts.length + 2) % (posts.length + 2)
  nav.hidden = false
  air.classList.toggle('reading', !!slide)
  el('featurePause').textContent = paused ? 'Play' : 'Pause'
  card.classList.toggle('instagram', !!slide && isIG())
  card.hidden = !slide
  if (slide) {
    card.textContent = ''
    if (isIG()) {
      drawInstagram(igPost)
    } else {
      const p = currentStory()
      put(card, 'small', 'CAMPUS BLOG   /   ' + dateLabel(p))
      put(card, 'h2', p.title)
      put(
        card,
        'p',
        p.body
          .replace(/^!\[photo:[^\]]+\].*$/gm, '')
          .trim()
          .replace(/^#+ /gm, '')
          .slice(0, 240),
      )
      put(card, 'button', 'Read article →').onclick = () => {
        if (exposureId && !key && vis && seenCard && !clickedCard && !document.hidden) {
          clickedCard = true
          window.bsCount('slide_open', 0, 0, exposureId)
        }
        measure('card_open', 'article')
        readPost(p)
      }
    }
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      card.animate(
        [
          { opacity: 0, transform: 'translateY(8px)' },
          { opacity: 1, transform: 'none' },
        ],
        { duration: 340 },
      )
  }
  exposure(true)
  schedule()
}
reader.onclose = schedule
dlg.addEventListener('close', schedule)
document.addEventListener('visibilitychange', schedule)
el('featurePrev').onclick = () => showSlide(slide - 1)
el('featureNext').onclick = () => showSlide(slide + 1)
el('featurePause').onclick = () => {
  paused = !paused
  el('featurePause').textContent = paused ? 'Play' : 'Pause'
  schedule()
}
function pauseGame(e) {
  if (e.target.closest('.board,#airHint')) {
    paused = true
    el('featurePause').textContent = 'Play'
    schedule()
  }
}
air.addEventListener('pointerdown', pauseGame, true)
air.addEventListener('keydown', pauseGame, true)
