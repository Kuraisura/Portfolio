import { useSyncExternalStore } from 'react';

function connected() {
  try { return Array.from(navigator.getGamepads?.() || []).some(Boolean); }
  catch { return false; }
}
function subscribe(update) {
  window.addEventListener('gamepadconnected',update);
  window.addEventListener('gamepaddisconnected',update);
  return () => {
    window.removeEventListener('gamepadconnected',update);
    window.removeEventListener('gamepaddisconnected',update);
  };
}

export function useController() {
  return useSyncExternalStore(subscribe,connected,()=>false);
}
