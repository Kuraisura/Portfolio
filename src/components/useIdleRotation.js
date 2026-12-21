import { useEffect, useEffectEvent } from 'react';

// Deliver a fraction of a turn per frame without rerendering either carousel.
export default function useIdleRotation(shell,reduce,rotate) {
  const drift=useEffectEvent(rotate);
  useEffect(()=>{
    if (reduce) return;
    const node=shell.current;
    let visible=false, hovered=false, pressed=false, keyboard=false;
    let frame=0, timer=0, last=0, speed=0;

    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      last=speed=0;
    }
    function tick(now) {
      if (node.closest('[inert]')) {
        schedule();
        return;
      }
      const dt=last ? Math.min(now-last,50) : 0;
      last=now;
      // Time-based acceleration keeps a full turn near one minute at any refresh rate.
      speed+=((hovered?0:1)-speed)*(1-Math.exp(-dt/(hovered?65:380)));
      if (hovered && speed<.01) return stop();
      if (dt) drift(dt*speed/60000);
      frame=requestAnimationFrame(tick);
    }
    function schedule() {
      stop();
      if (visible && !document.hidden && !hovered && !pressed && !keyboard)
        timer=setTimeout(()=>{frame=requestAnimationFrame(tick);},1600);
    }
    function enter(e) {
      if (e.pointerType==='mouse') hovered=true;
    }
    function leave(e) {
      if (e.pointerType==='mouse') {hovered=false;schedule();}
    }
    function down(e) {
      if (!e.isPrimary) return;
      pressed=true;
      stop();
    }
    function release(e) {
      if (!pressed || !e.isPrimary) return;
      pressed=false;
      schedule();
    }
    function focus(e) {
      keyboard=e.target.matches(':focus-visible');
      schedule();
    }
    function blur() {keyboard=false;schedule();}
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      schedule();
    });
    hovered=matchMedia('(hover:hover)').matches && node.matches(':hover');
    observer.observe(node);
    const listeners=[
      [node,'pointerenter',enter],[node,'pointerleave',leave],[node,'pointerdown',down],
      [window,'pointerup',release],[window,'pointercancel',release],
      [node,'focusin',focus],[node,'focusout',blur],[node,'click',schedule],
      [document,'visibilitychange',schedule]
    ];
    listeners.forEach(([target,type,fn])=>target.addEventListener(type,fn));
    return ()=>{
      stop();
      observer.disconnect();
      listeners.forEach(([target,type,fn])=>target.removeEventListener(type,fn));
    };
  },[reduce,shell]);

}
