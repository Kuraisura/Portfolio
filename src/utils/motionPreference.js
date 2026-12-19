import { useSyncExternalStore } from 'react';

const media = window.matchMedia('(prefers-reduced-motion: reduce)');
const subscribers = new Set();
let optedIn = false;

export const motionReduced = () => media.matches && !optedIn;

export function enableMotion(value) {
  optedIn = value;
  document.documentElement.toggleAttribute('data-motion-on',value);
  subscribers.forEach(update=>update());
}

// A system preference change always takes priority over an earlier opt-in.
media.addEventListener('change',()=>enableMotion(false));

function subscribe(update) {
  subscribers.add(update);
  return () => subscribers.delete(update);
}

export function useMotionPreference() {
  return useSyncExternalStore(subscribe,motionReduced);
}
