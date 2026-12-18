// Keep the hit target stationary and tilt only the image it contains.
export function tiltProps(strength = 5) {
  function reset(e) {
    const node = e.currentTarget;
    node.style.removeProperty('--tilt-x');
    node.style.removeProperty('--tilt-y');
  }
  return {
    onPointerMove(e) {
      if (e.pointerType !== 'mouse' || e.buttons || !matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) return;
      const node = e.currentTarget;
      const box = node.getBoundingClientRect();
      node.style.setProperty('--tilt-x', (1-2*(e.clientY-box.top)/box.height)*strength+'deg');
      node.style.setProperty('--tilt-y', (2*(e.clientX-box.left)/box.width-1)*strength+'deg');
    },
    onPointerLeave: reset, onPointerDown: reset, onPointerCancel: reset
  };
}
