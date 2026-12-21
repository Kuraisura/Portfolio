import { useEffect, useEffectEvent } from 'react';

// Continuous globes receive a fraction of a turn. Discrete previews sleep between swaps.
export default function useIdleRotation(shell,reduce,rotate,{interval=0,resetKey,visibilityTarget=shell}={}) {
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
    function advance() {
      if (!node.closest('[inert]') && !document.querySelector('dialog[open]')) drift(1);
      schedule();
    }
    function schedule() {
      stop();
      if (visible && !document.hidden && !hovered && !pressed && !keyboard)
        timer=interval ? setTimeout(advance,interval) :
          setTimeout(()=>{frame=requestAnimationFrame(tick);},1600);
    }
    function enter(e) {
      if (e.pointerType==='mouse') {
        hovered=true;
        if (interval) stop();
      }
    }
    function leave(e) {
      if (e.pointerType==='mouse') {hovered=false;schedule();}
    }
    function down(e) {
      if (!e.isPrimary) return;
      if (e.pointerType==='touch') hovered=false;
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
    keyboard=!!node.querySelector(':focus-visible');
    observer.observe(visibilityTarget.current);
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
  },[reduce,shell,interval,resetKey,visibilityTarget]);

}
