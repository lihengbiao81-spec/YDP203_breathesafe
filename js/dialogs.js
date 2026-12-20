;(() => {
  function outsideTap(layer, panel, dismiss) {
    let start = null,
      ready = false
    function outside(e) {
      const r = panel.getBoundingClientRect()
      return (
        e.target === layer &&
        (e.clientX < r.left || e.clientX >= r.right || e.clientY < r.top || e.clientY >= r.bottom)
      )
    }
    layer.addEventListener(
      'pointerdown',
      (e) => {
        ready = false
        start = e.isPrimary && e.button === 0 && outside(e) ? e : null
      },
      true,
    )
    layer.addEventListener(
      'pointercancel',
      () => {
        start = null
        ready = false
      },
      true,
    )
    layer.addEventListener(
      'pointerup',
      (e) => {
        ready =
          !!start &&
          start.pointerId === e.pointerId &&
          outside(e) &&
          Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 12
        start = null
      },
      true,
    )
    layer.addEventListener('click', (e) => {
      const ok = ready
      ready = false
      if (ok && outside(e)) dismiss()
    })
  }
  document.querySelectorAll('dialog').forEach((d) =>
    outsideTap(d, d, () => {
      if (d.open) d.close()
    }),
  )
})()
