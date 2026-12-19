import { useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';

// Listen on the stable parent. The first two fingers still target the carousel
// after the zoom layer opens, even when one finger lifts and the other pans.
export default function useModuleZoom(viewport, setZoom, contentKey) {
  const layer = useRef(null);
  const tapHandler = useRef(null);
  useLayoutEffect(() => {
    const surface = viewport.current;
    const certificate = surface.classList.contains('award-window');
    const stage = certificate ? surface : surface.parentElement;
    let gesture, pending, tap, animation;
    function clearTap() {
      clearTimeout(pending?.timer);
      pending=null;
    }
    function open() {
      const height = viewport.current.clientHeight;
      flushSync(()=>setZoom(true));
      const box = layer.current;
      if (!certificate && !stage.classList.contains('expanded-stack')) box.parentElement.style.flexBasis=height+'px';
      box.style.setProperty('--magnification','1');
      return box;
    }
    function toggle(x,y) {
      const closing = !!layer.current;
      const box = layer.current || open();
      const rect = box.getBoundingClientRect();
      const scale = closing ? Number(box.style.getPropertyValue('--magnification')) || 1.8 : 2.5;
      if (!closing) {
        box.style.setProperty('--magnification',String(scale));
        position(box,scale,(x-rect.left)*(scale-1),(y-rect.top)*(scale-1));
      }
      const frames = [
        {transform:'translate('+box.scrollLeft+'px,'+box.scrollTop+'px) scale('+1/scale+')',transformOrigin:'0 0'},
        {transform:'none',transformOrigin:'0 0'}
      ];
      const content = box.querySelector('.award-sheet:last-child .award-document') || box.querySelector('img');
      animation = content.animate(closing ? frames.reverse() : frames,{
        duration:matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 260,
        easing:'cubic-bezier(.22,.8,.25,1)'
      });
      animation.onfinish=()=>{
        if (closing && layer.current===box) setZoom(false);
        animation=null;
      };
    }
    function registerTap(x,y,button) {
      const double = pending && pending.button===button && Math.hypot(x-pending.x,y-pending.y)<38;
      clearTap();
      if (double) toggle(x,y);
      else if (button) {
        pending={x,y,button,timer:setTimeout(()=>{
          pending=null;
          if (!layer.current && button.isConnected && button.closest('[data-front=true]')) button.click();
        },290)};
      } else pending={x,y,timer:setTimeout(clearTap,290)};
    }
    tapHandler.current=(event,button)=>{
      if (!button.closest('[data-front=true]') || button.closest('video')) return false;
      registerTap(event.clientX,event.clientY,button);
      return true;
    };
    const point = touches => {
      const [a,b=a] = touches;
      const rect = layer.current.getBoundingClientRect();
      return {
        x:(a.clientX+b.clientX)/2-rect.left,
        y:(a.clientY+b.clientY)/2-rect.top,
        distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))
      };
    };
    function start(e) {
      lastTouch=e.timeStamp;
      if (!gesture && (!surface.contains(e.target) && !layer.current?.contains(e.target) || e.target.closest('.zoom-stage > button'))) return;
      animation?.cancel();
      tap=null;
      if (e.touches.length>1) clearTap();
      if (!layer.current) {
        if (certificate && e.touches.length===1) {
          tap={x:e.touches[0].clientX,y:e.touches[0].clientY,time:e.timeStamp};
          return;
        }
        if (e.touches.length!==2 || surface.querySelector('video')) return;
        open();
      } else if (!gesture && e.touches.length===1) {
        tap={x:e.touches[0].clientX,y:e.touches[0].clientY,time:e.timeStamp};
      }
      e.preventDefault();
      const box = layer.current;
      gesture = {...point(e.touches), left:box.scrollLeft, top:box.scrollTop,
        scale:Number(box.style.getPropertyValue('--magnification')) || 1.8};
    }
    function move(e) {
      if (e.touches.length && (tap || pending)) {
        const {x,y}=tap || pending;
        if (Math.hypot(e.touches[0].clientX-x,e.touches[0].clientY-y)>12) {
          tap=null;
          clearTap();
        }
      }
      const box = layer.current;
      if (!gesture || !box) return;
      e.preventDefault();
      const {x,y,distance} = point(e.touches);
      const scale = Math.min(6,Math.max(1,gesture.scale*distance/gesture.distance));
      if (e.touches.length>1) box.style.setProperty('--magnification',String(scale));
      const ratio = scale/gesture.scale;
      position(box,scale,(gesture.left+gesture.x)*ratio-x,(gesture.top+gesture.y)*ratio-y);
    }
    function position(box,scale,left,top) {
      // The contained image can be much narrower than the tablet viewport.
      // Keep its letterbox margins outside the pan range, or center it if it fits.
      const img = box.querySelector('img');
      const width = box.clientWidth, height = box.clientHeight;
      const fit = img ? Math.min(width/img.naturalWidth,height/img.naturalHeight) : Infinity;
      const limit = (value,size,pixels) => {
        const max = size*(scale-1);
        const margin = Number.isFinite(fit) ? Math.min(max/2,(size-pixels*fit)*scale/2) : 0;
        return Math.max(margin,Math.min(max-margin,value));
      };
      box.scrollLeft = limit(left,width,img?.naturalWidth);
      box.scrollTop = limit(top,height,img?.naturalHeight);
    }
    function end(e) {
      if (gesture && e.touches.length && layer.current) {
        start(e);
        return;
      }
      const scale=Number(layer.current?.style.getPropertyValue('--magnification')) || 1.8;
      if (gesture && scale<=1.01) setZoom(false);
      else if (tap && e.type==='touchend' && e.timeStamp-tap.time<300) registerTap(tap.x,tap.y);
      gesture=null;
      tap=null;
    }
    let pan, lastTouch=-Infinity;
    function overPreview(e) {
      if (layer.current) return layer.current.contains(e.target);
      return surface.contains(e.target) && surface.dataset.allowPinch==='true' &&
        !e.target.closest('[data-front=false],video,.zoom-stage > button');
    }
    function wheel(e) {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !overPreview(e) ||
          Math.abs(e.deltaY)<=Math.abs(e.deltaX)) return;
      if (!layer.current && e.deltaY>0) return;
      e.preventDefault();
      if (pan || gesture) return;
      clearTap();
      animation?.cancel();
      const box=layer.current || open();
      const previous=Number(box.style.getPropertyValue('--magnification')) || 1.8;
      const delta=e.deltaY*(e.deltaMode===1 ? 16 : e.deltaMode===2 ? box.clientHeight : 1);
      const scale=Math.min(6,previous*Math.exp(-delta*.0025));
      if (scale<=1.001) {
        setZoom(false);
        return;
      }
      const rect=box.getBoundingClientRect();
      const x=e.clientX-rect.left, y=e.clientY-rect.top;
      const left=(box.scrollLeft+x)*scale/previous-x;
      const top=(box.scrollTop+y)*scale/previous-y;
      box.style.setProperty('--magnification',String(scale));
      position(box,scale,left,top);
    }
    function doubleClick(e) {
      // Browsers may synthesize a mouse double click after the touch handler zoomed.
      if (e.sourceCapabilities?.firesTouchEvents || e.timeStamp-lastTouch<600) return;
      if (e.button!==0 || !overPreview(e)) return;
      e.preventDefault();
      clearTap();
      animation?.cancel();
      toggle(e.clientX,e.clientY);
    }
    function grab(e) {
      const box=layer.current;
      if (e.pointerType!=='mouse' || e.button!==0 || !box?.contains(e.target)) return;
      animation?.cancel();
      box.setPointerCapture(e.pointerId);
      box.dataset.panning='true';
      pan={id:e.pointerId,box,x:e.clientX+box.scrollLeft,y:e.clientY+box.scrollTop};
    }
    function drag(e) {
      if (!pan || pan.id!==e.pointerId || layer.current!==pan.box) return;
      const scale=Number(pan.box.style.getPropertyValue('--magnification')) || 1.8;
      position(pan.box,scale,pan.x-e.clientX,pan.y-e.clientY);
    }
    function release(e) {
      if (!pan || pan.id!==e.pointerId) return;
      delete pan.box.dataset.panning;
      pan=null;
    }
    const events = {
      touchstart:start,touchmove:move,touchend:end,touchcancel:end,
      wheel,dblclick:doubleClick,pointerdown:grab,pointermove:drag,
      pointerup:release,pointercancel:release,lostpointercapture:release
    };
    for (const [type,fn] of Object.entries(events)) stage.addEventListener(type,fn,{passive:false});
    return () => {
      clearTap();
      animation?.cancel();
      for (const [type,fn] of Object.entries(events)) stage.removeEventListener(type,fn);
    };
  },[viewport,setZoom,contentKey]);
  return {layer,onTouchTap:(event,button)=>tapHandler.current?.(event,button)};
}
