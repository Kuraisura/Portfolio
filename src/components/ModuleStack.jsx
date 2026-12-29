import useIdleRotation from './useIdleRotation';
import useModuleZoom from './useModuleZoom';
import Hardware from './Hardware';
import { captureKey, devicesFor, isWeb } from '../utils/deviceModel';
import { useMotionPreference } from '../utils/motionPreference';
import { animate, motion as M, useMotionValue, useTransform } from 'motion/react';
import { tiltProps } from '../utils/tilt';
import useSlideDrag from './useSlideDrag';
import { useCallback, useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';
import { ArrowRight, ArrowLeft, Maximize, ZoomIn, ZoomOut } from 'lucide-react';
import ModuleImage from './ModuleImage';
import { findProjectMedia } from '../utils/projectMedia';

const wrap = (n, count) => ((n % count) + count) % count;

// Keep a small moving window around an unbounded position, including across the seam.
function CylinderFace({position,phase,active,flat,fullscreen,portrait,children}) {
  const distance = useTransform(phase, value => position-value);
  const transform = useTransform(distance, d => {
    if (flat) return 'translate3d('+(fullscreen ? -d : d)*100+'%,0,0)';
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

export default function ModuleStack({ ref, carousel, artwork, project, assets, initial, device, setDevice, onChange, onExpand, videoPlayer }) {
  const Video = videoPlayer;
  const viewport = useRef(null);
  const current = useRef(initial);
  const phase = useMotionValue(initial);
  const count = assets.length;
  const [position, setPosition] = useState(initial);
  const index = wrap(position,count);
  const [zoom, setZoom] = useState(false);
  const {layer:zoomLayer,onTouchTap} = useModuleZoom(viewport,setZoom);
  const reduced = useMotionPreference();
  const title = (asset, i) => findProjectMedia(project, asset)?.title || 'Preview ' + (i + 1);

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
      return {start:phase.get(),width:Math.min(420,node.clientWidth*(onExpand ? .50 : .72))};
    },
    (_,origin,dx) => {
      if (!reduced && count>1) phase.set(origin.start+(onExpand ? -1 : 1)*Math.max(-1.35,Math.min(1.35,dx/origin.width)));
    },
    (_,origin,step) => {
      const coast = Math.max(-.34,Math.min(.34,phase.getVelocity()*.06));
      const travel = Math.round(Math.abs(phase.get()-origin.start+coast));
      go(current.current+(onExpand ? step : -step)*(count>3 ? Math.max(1,travel) : 1));
    },
    {touchTaps:true,carousel:true,onTouchTap}
  );

  useImperativeHandle(ref, () => ({ go }));

  useLayoutEffect(() => {
    const node = viewport.current;
    let lastWheel = -Infinity;
    let direction = 0;
    const wheel = e => {
      if (e.ctrlKey || node.dataset.dragging) return;
      const delta=e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (!delta || (!e.shiftKey && Math.abs(delta)<=Math.abs(e.deltaY))) return;
      const step = Math.sign(delta);
      const target = current.current + step;
      if (count<2) return;
      e.preventDefault();
      const momentum = direction===step && e.timeStamp-lastWheel<130;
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
  // Keep the caption, filmstrip and device in sync through the normal navigation path.
  useIdleRotation(carousel,reduced || findProjectMedia(project,assets[index])?.demo || zoom || count<2 || video(assets[index]),()=>{
    go(current.current+1);
  },{interval:6000,resetKey:position,visibilityTarget:viewport});

  const preview = src => findProjectMedia(project,src)?.[captureKey(device)] || src;
  const portrait = captureKey(device)==='phone' || (project.type==='Mobile' && device==='original' && assets===project.screenshots);
  const flat = !onExpand || count===1 || video(assets[index]);
  const offsets = count===1 ? [0] : [-2,-1,0,1,2];
  const devices=devicesFor(project);
  const captured = findProjectMedia(project,assets[index])?.[captureKey(device)];
  return (
    <div className={'module-stack' + (onExpand ? '' : ' expanded-stack')}>
      {!video(assets[index]) && <div className="device-options" data-count={devices.length} role="group" aria-label="Device preview">
        {devices.map(([value,label])=><button key={value} aria-pressed={device===value}
          onClick={()=>{setDevice(value);setZoom(false);}}>{label}</button>)}
        <div className="model-tools">
          <small>{device==='original' ? 'Original capture' : captured ? 'Layout capture' :
            isWeb(project) && ['phone','ipad'].includes(captureKey(device)) ? 'Desktop capture fitted to frame' : 'Original fit to frame'}</small>
        </div>
      </div>}
      <div {...drag} ref={viewport} hidden={zoom} className="module-scroll" data-allow-pinch={!video(assets[index])} tabIndex={0} aria-label="Project modules" role="region"
        onKeyDown={e => {
          if (e.target.closest('media-controller') || !['ArrowRight','ArrowLeft'].includes(e.key)) return;
          e.preventDefault();
          go(current.current + (e.key === 'ArrowRight' ? 1 : -1));
        }}>
        <div className="module-track" data-flat={flat} data-portrait={portrait}>
          {offsets.map(delta => {
            const at = position+delta;
            const i = wrap(at,count);
            const src = assets[i];
            const active = delta===0;
            return <CylinderFace key={at} position={at} phase={phase} active={active} flat={flat} fullscreen={!onExpand} portrait={portrait}>
              <div className="module-card" data-device="original">
                {video(src) ? active && <Video src={src}/> :
                  <button {...(active ? tiltProps(12) : {})} type="button" tabIndex={active?0:-1}
                    onClick={event => {
                      if (!active) return go(at);
                      // Defer only real mouse clicks so a double click can zoom in place.
                      if (event.detail) {
                        if (event.detail===1) onTouchTap(event,event.currentTarget);
                        return;
                      }
                      if (onExpand) onExpand();
                      else setZoom(true);
                    }}
                    aria-label={!active ? 'View '+title(src,i) : onExpand ? 'Expand module' : 'Zoom in'}>
                    <Hardware model={device}><ModuleImage key={preview(src)} asset={preview(src)} placeholder={active ? artwork : undefined} original={!onExpand} alt={title(src,i)}
                      decoding="async" fetchPriority={active?'high':'auto'} draggable="false"/></Hardware>
                  </button>}
              </div>
            </CylinderFace>;
          })}
        </div>
      </div>
      {zoom && <div className="zoom-stage"><div ref={zoomLayer} className="module-zoom">
        <img draggable={false} src={preview(assets[index])} alt={title(assets[index],index)}
          onLoad={({currentTarget:img}) => {
            const box = img.parentElement;
            if (!box.style.getPropertyValue('--magnification')) box.scrollLeft=(box.scrollWidth-box.clientWidth)/2;
          }}/>
        </div>
        <button aria-label="Zoom out" onClick={() => setZoom(false)}><ZoomOut /></button>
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
