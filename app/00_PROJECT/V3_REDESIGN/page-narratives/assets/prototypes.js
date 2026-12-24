(() => {
  'use strict'

  // Shared prototype index: Escape closes without introducing a modal.
  const menu = document.querySelector('.prototype-menu')
  if (menu) {
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false
        menu.querySelector('summary')?.focus()
      }
    })
  }

  // HOME: retain the existing three-state lens and ordinary semantic controls.
  const lensButtons = [...document.querySelectorAll('[data-lens]')]
  const lensPaths = [...document.querySelectorAll('[data-lens-path]')]
  lensButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const selected = button.getAttribute('aria-pressed') === 'true' ? null : button.dataset.lens
      lensButtons.forEach((item) => item.setAttribute('aria-pressed', String(item.dataset.lens === selected)))
      lensPaths.forEach((path) => {
        const active = !selected || path.dataset.lensPath === selected
        path.style.opacity = active ? '1' : '0.13'
      })
      const status = document.querySelector('#lens-status')
      if (status) status.textContent = selected ? `当前滤镜：${button.textContent.trim().replace(/\s+/g, ' ')}` : '完整切片'
    })
  })
})()
