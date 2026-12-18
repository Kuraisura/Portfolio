/** Poll only when a controller is present and the page is visible. */
export function watchGamepads(poll, interval) {
  if (!navigator.getGamepads) return () => {};
  let timer;
  function sync() {
    clearInterval(timer);
    if (document.hidden) return;
    try {
      if (Array.from(navigator.getGamepads()).some(Boolean)) {
        timer = setInterval(poll, interval);
        poll();
      }
    } catch { /* Gamepad API may be unavailable inside a restricted frame. */ }
  }
  window.addEventListener('gamepadconnected', sync);
  window.addEventListener('gamepaddisconnected', sync);
  document.addEventListener('visibilitychange', sync);
  sync();
  return () => {
    clearInterval(timer);
    window.removeEventListener('gamepadconnected', sync);
    window.removeEventListener('gamepaddisconnected', sync);
    document.removeEventListener('visibilitychange', sync);
  };
}
