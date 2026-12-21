import { useRef } from 'react';

// A tap can replace the element under the finger before the browser sends
// its compatibility click. Consume that one click, never the next gesture.
function guardCompatibilityClick() {
  const clear = () => {
    clearTimeout(timer);
    window.removeEventListener('click', guard, true);
    window.removeEventListener('pointerdown', clear, true);
  };
  const guard = event => {
    if (!event.isTrusted || !event.detail) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    clear();
  };
  const timer = setTimeout(clear, 500);
  window.addEventListener('click', guard, true);
  window.addEventListener('pointerdown', clear, true);
}

// Delay capture until movement establishes intent so taps and vertical page pans still work.
export default function useSlideDrag(start, move, finish, { touchTaps = false, onTouchTap, carousel = false, twoAxes = false } = {}) {
  const gesture = useRef(null);
  const blockClick = useRef(false);
  function end(event) {
    // Touch starts with implicit capture on the image or text under the finger.
    if (event.type === 'lostpointercapture' && event.target !== event.currentTarget) return;
    const drag = gesture.current;
    if (!drag || drag.id !== event.pointerId) return;
    gesture.current = null;
    if (!drag.active) {
      // Mobile browsers can drop the compatibility click after a horizontal pan.
      // Activate a stationary tap once, leaving keyboard and mouse clicks native.
      if (touchTaps && event.type==='pointerup' && event.pointerType==='touch' &&
          Math.hypot(event.clientX-drag.x,event.clientY-drag.y)<7 &&
          event.timeStamp-drag.time<550 && drag.button && drag.button===event.target.closest('button')) {
        guardCompatibilityClick();
        if (!onTouchTap?.(event,drag.button)) drag.button.click();
      }
      return;
    }
    const node = event.currentTarget;
    delete node.dataset.dragging;
    const dx = event.clientX - drag.x;
    const threshold = carousel ? Math.min(36,node.clientWidth*.09) : Math.min(68,node.clientWidth*.16);
    const flick = event.timeStamp - drag.time < 260 && Math.abs(dx)>(carousel ? 14 : 24);
    const advance = event.type === 'pointerup' && (flick || Math.abs(dx)>threshold);
    finish(node,drag.origin,advance ? -Math.sign(dx) : 0);
  }
  return {
    onPointerDown(e) {
      if (!e.isPrimary && e.pointerType==='touch' && gesture.current && e.currentTarget.dataset.allowPinch==='true') {
        const drag = gesture.current;
        gesture.current=null;
        blockClick.current=true;
        delete e.currentTarget.dataset.dragging;
        if (drag.active) finish(e.currentTarget,drag.origin,0);
        return;
      }
      if (!e.isPrimary || e.button !== 0 || e.target.closest('video,media-controller')) return;
      blockClick.current=false;
      gesture.current={button:e.target.closest('button'),x:e.clientX,y:e.clientY,id:e.pointerId,time:e.timeStamp};
    },
    onPointerMove(e) {
      const drag=gesture.current;
      if (!drag || drag.id !== e.pointerId) return;
      const node=e.currentTarget;
      const dx=e.clientX-drag.x;
      if (!drag.active) {
        if (!e.buttons && e.pointerType==='mouse') { gesture.current=null; return; }
        const dy=e.clientY-drag.y;
        if (Math.max(Math.abs(dx),Math.abs(dy))<7) return;
        if (!twoAxes && Math.abs(dy)>Math.abs(dx)) {
          // Allow a little vertical drift before committing to a page scroll.
          if (carousel && Math.abs(dy)<16) return;
          gesture.current=null;
          return;
        }
        drag.active=true;
        blockClick.current=true;
        node.setPointerCapture(e.pointerId);
        node.dataset.dragging='true';
        drag.origin=start(node);
      }
      move(node,drag.origin,dx,e.clientY-drag.y);
    },
    onPointerUp:end,onPointerCancel:end,onLostPointerCapture:end,
    onClickCapture(e) {
      if (blockClick.current && e.detail) {e.stopPropagation();e.preventDefault();}
      blockClick.current=false;
    }
  };
}
