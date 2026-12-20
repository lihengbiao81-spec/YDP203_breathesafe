let boxes = [...document.querySelectorAll('#routine input[type=checkbox]')]
function update() {
  let n = boxes.filter((b) => b.checked).length
  $('count').textContent = n + ' of 4 complete' + (n === 4 ? ' · Check again if conditions change.' : '')
  document.querySelector('progress').value = n
}
boxes.forEach(
  (b) =>
    (b.onchange = () => {
      update()
      let n = boxes.filter((x) => x.checked).length
      if (b.checked && (n === 1 || n === 4)) window.bsCount(n === 1 ? 'check' : 'checked')
    }),
)
$('reset').onclick = () => {
  boxes.forEach((b) => (b.checked = false))
  update()
}
update()
