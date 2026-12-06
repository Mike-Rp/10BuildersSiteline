// Keep native dialogs modal until their exit finishes, including focus and scroll lock.
export function finishDialogMotion(dialog: HTMLDialogElement, finish: () => void) {
  if (dialog.dataset.closing) return
  dialog.dataset.closing = 'true'
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !dialog.animate) {
    delete dialog.dataset.closing
    finish()
    return
  }
  const animation = dialog.animate([{ opacity: 1, transform: 'translateY(0)' }, { opacity: 0, transform: 'translateY(6px)' }], { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', fill: 'forwards' })
  animation.finished.then(() => { finish(); animation.cancel(); delete dialog.dataset.closing }).catch(() => { delete dialog.dataset.closing })
}
