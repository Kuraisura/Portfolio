import { useLayoutEffect, useRef } from 'react';
import { flushSync } from 'react-dom';

// Listen on the stable parent. The first two fingers still target the carousel
// after the zoom layer opens, even when one finger lifts and the other pans.
export default function useModuleZoom(viewport, setZoom) {
  const layer = useRef(null);
  useLayoutEffect(() => {
    const stage = viewport.current.parentElement;
    let gesture;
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
      if (!gesture && !e.target.closest('.module-scroll,.module-zoom')) return;
      if (!layer.current) {
        if (e.touches.length!==2 || viewport.current.querySelector('video')) return;
        e.preventDefault();
        const height = viewport.current.clientHeight;
        flushSync(()=>setZoom(true));
        if (!stage.classList.contains('expanded-stack')) {
          layer.current.parentElement.style.flexBasis=height+'px';
        }
        layer.current.style.setProperty('--magnification','1');
      }
      e.preventDefault();
      const box = layer.current;
      gesture = {...point(e.touches), left:box.scrollLeft, top:box.scrollTop,
        scale:Number(box.style.getPropertyValue('--magnification')) || 1.8};
    }
    function move(e) {
      const box = layer.current;
      if (!gesture || !box) return;
      e.preventDefault();
      const {x,y,distance} = point(e.touches);
      const scale = Math.min(6,Math.max(1,gesture.scale*distance/gesture.distance));
      if (e.touches.length>1) box.style.setProperty('--magnification',String(scale));
      const ratio = scale/gesture.scale;
      // The contained image can be much narrower than the tablet viewport.
      // Keep its letterbox margins outside the pan range, or center it if it fits.
      const img = box.querySelector('img');
      const width = box.clientWidth, height = box.clientHeight;
      const fit = Math.min(width/img.naturalWidth,height/img.naturalHeight);
      const limit = (value,size,pixels) => {
        const max = size*(scale-1);
        const margin = Number.isFinite(fit) ? Math.min(max/2,(size-pixels*fit)*scale/2) : 0;
        return Math.max(margin,Math.min(max-margin,value));
      };
      box.scrollLeft = limit((gesture.left+gesture.x)*ratio-x,width,img.naturalWidth);
      box.scrollTop = limit((gesture.top+gesture.y)*ratio-y,height,img.naturalHeight);
    }
    function end(e) {
      if (!gesture) return;
      if (e.touches.length && layer.current) start(e);
      else gesture=null;
    }
    const events = {touchstart:start,touchmove:move,touchend:end,touchcancel:end};
    for (const [type,fn] of Object.entries(events)) stage.addEventListener(type,fn,{passive:false});
    return () => {
      for (const [type,fn] of Object.entries(events)) stage.removeEventListener(type,fn);
    };
  },[viewport,setZoom]);
  return layer;
}
