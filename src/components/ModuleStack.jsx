import { animate, motion as M, useMotionValue, useTransform } from 'motion/react';
import { tiltProps } from '../utils/tilt';
import useSlideDrag from './useSlideDrag';
import { useCallback, useImperativeHandle, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Monitor, Tablet, Smartphone, Maximize2, ArrowRight, ArrowLeft, Maximize, ZoomIn, ZoomOut } from 'lucide-react';
import { findProjectMedia, moduleImage } from '../utils/projectMedia';

const wrap = (n, count) => ((n % count) + count) % count;

// Keep a small moving window around an unbounded position, including across the seam.
function CylinderFace({position,phase,active,flat,portrait,children}) {
  const distance = useTransform(phase, value => position-value);
  const transform = useTransform(distance, d => {
    if (flat) return 'translate3d('+d*100+'%,0,0)';
    const a = Math.max(-2,Math.min(2,d))*Math.PI/3;
    const x = Math.sin(a)*(portrait ? 49 : 82);
    return 'perspective(950px) translateX('+x+'%) rotateY('+(-a*.78)+'rad) scale('+
      (.81+.19*Math.cos(a))+')';
  });
  const opacity = useTransform(distance, [-2,-1,0,1,2],[0,.62,1,.62,0]);
  const zIndex = useTransform(distance,d=>100-Math.round(Math.abs(d)*30));
  return <M.div className="module-slot" aria-hidden={!active} data-front={active}
    style={{transform,opacity,zIndex}}>{children}</M.div>;
}

export default function ModuleStack({ ref, project, assets, initial, device, setDevice, onChange, onExpand, videoPlayer }) {
  const Video = videoPlayer;
  const viewport = useRef(null);
  const current = useRef(initial);
  const phase = useMotionValue(initial);
  const count = assets.length;
  const [position, setPosition] = useState(initial);
  const index = wrap(position,count);
  const [zoom, setZoom] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const title = (asset, i) => findProjectMedia(project, asset)?.title || 'Preview ' + (i + 1);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const go = useCallback(requested => {
    const next = wrap(requested,count);
    const delta = wrap(next-current.current,count);
    const step = count===2 && delta ? Math.sign(requested-current.current) :
      delta>count/2 ? delta-count : delta;
    const target = current.current + step;
    current.current = target;
    setPosition(target);
    onChange(next);
    setZoom(false);
    phase.stop();
    if (reduced || count===1) phase.jump(target);
    else {
      // Direct jumps need only the last part of the rotation.
      if (Math.abs(target-phase.get())>1.95) phase.jump(target-Math.sign(step));
      animate(phase,target,{type:'spring',stiffness:295,damping:31,mass:.84,restDelta:.001});
    }
  },[count,onChange,phase,reduced,setZoom]);

  const drag = useSlideDrag(
    node => {
      phase.stop();
      return {start:phase.get(),width:node.clientWidth*(onExpand ? .56 : 1)};
    },
    (_,origin,dx) => {
      if (!reduced && count>1) phase.set(origin.start-Math.max(-1.35,Math.min(1.35,dx/origin.width)));
    },
    (_,origin,step) => {
      const coast = Math.max(-.34,Math.min(.34,phase.getVelocity()*.06));
      const travel = Math.round(Math.abs(phase.get()-origin.start+coast));
      go(current.current+step*(count>3 ? Math.max(1,travel) : 1));
    },
    {touchTaps:true}
  );

  useImperativeHandle(ref, () => ({ go }));

  useLayoutEffect(() => {
    const node = viewport.current;
    let lastWheel = -Infinity;
    let direction = 0;
    const wheel = e => {
      if (e.ctrlKey || node.dataset.dragging) return;
      const horizontal = Math.abs(e.deltaX)>Math.abs(e.deltaY);
      const delta = horizontal ? e.deltaX : e.deltaY;
      if (!delta || (!horizontal && Math.abs(delta)<4)) return;
      const step = Math.sign(delta);
      const target = current.current + step;
      if (count<2) return;
      e.preventDefault();
      const momentum = direction===step && e.timeStamp-lastWheel<(horizontal ? 130 : 85);
      lastWheel=e.timeStamp;
      if (momentum) return;
      direction=step;
      go(target);
    };
    node.addEventListener('wheel',wheel,{passive:false});
    return () => {
      phase.stop();
      node.removeEventListener('wheel',wheel);
    };
  }, [count,go,phase]);

  const video = (src) => /\.(mp4|webm|mov)(?:[?#].*)?$/i.test(src);
  const preview = src => findProjectMedia(project,src)?.[device] || src;
  const portrait = device==='phone' || (project.type==='Mobile' && device==='original' && assets===project.screenshots);
  const flat = !onExpand || count===1 || video(assets[index]);
  const offsets = count===1 ? [0] : [-2,-1,0,1,2];
  const captured = findProjectMedia(project,assets[index])?.[device];
  return (
    <div className={'module-stack' + (onExpand ? '' : ' expanded-stack')}>
      {!video(assets[index]) && <div className="device-options" role="group" aria-label="Device preview">
        {[
          ['original','Original',<Maximize2 size={15}/>],['desktop','Desktop',<Monitor size={15}/>],
          ['ipad','iPad',<Tablet size={15}/>],['phone','Phone',<Smartphone size={15}/>]
        ].map(([value,label,icon])=><button key={value} aria-pressed={device===value}
          onClick={()=>{setDevice(value);setZoom(false);}}>{icon}{label}</button>)}
        {device!=='original' && <small>{captured || (device==='desktop' && findProjectMedia(project,assets[index])?.ipad) ? 'Layout capture' : 'Original fit to frame'}</small>}
      </div>}
      <div {...drag} ref={viewport} className="module-scroll" tabIndex={0} aria-label="Project modules" role="region"
        onKeyDown={e => {
          if (!['ArrowRight','ArrowLeft'].includes(e.key)) return;
          e.preventDefault();
          go(current.current + (e.key === 'ArrowRight' ? 1 : -1));
        }}>
        <div className="module-track" data-flat={flat} data-portrait={portrait}>
          {offsets.map(delta => {
            const at = position+delta;
            const i = wrap(at,count);
            const src = assets[i];
            const active = delta===0;
            return <CylinderFace key={at} position={at} phase={phase} active={active} flat={flat} portrait={portrait}>
              <div className="module-card" data-device={video(src)?"original":device}>
                {video(src) ? active && <Video src={src}/> :
                  <button {...(active && onExpand ? tiltProps(3) : {})} type="button" tabIndex={active?0:-1}
                    onClick={() => !active ? go(at) : onExpand ? onExpand() : setZoom(true)}
                    aria-label={!active ? 'View '+title(src,i) : onExpand ? 'Expand module' : 'Zoom in'}>
                    <img src={onExpand ? moduleImage(preview(src)) : preview(src)} alt={title(src,i)}
                      decoding="async" fetchPriority={active?'high':'auto'} draggable="false"/>
                  </button>}
              </div>
            </CylinderFace>;
          })}
        </div>
      </div>
      {zoom && <div className="module-zoom" onClick={() => setZoom(false)}>
        <img src={preview(assets[index])} alt={title(assets[index],index)} />
        <button aria-label="Zoom out"><ZoomOut /></button>
      </div>}
      <div className="module-controls">
        <button disabled={count<2} aria-label="Previous module" onClick={() => go(current.current-1)}><ArrowLeft /></button>
        <span>{index+1} / {assets.length}</span>
        <button disabled={count<2} aria-label="Next module" onClick={() => go(current.current+1)}><ArrowRight /></button>
        <select aria-label="Select module" value={index} onChange={e => go(Number(e.target.value))}>
          {assets.map((src,i) => <option value={i} key={src}>{title(src,i)}</option>)}
        </select>
        {onExpand ? <button aria-label="Fullscreen" onClick={onExpand}><Maximize /></button> :
          !video(assets[index]) && <button aria-label="Toggle zoom" onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>}
      </div>
    </div>
  );
}
