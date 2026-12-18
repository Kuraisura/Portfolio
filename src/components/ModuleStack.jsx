import { tiltProps } from '../utils/tilt';
import useSlideDrag from './useSlideDrag';
import { useCallback, useImperativeHandle, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Monitor, Tablet, Smartphone, Maximize2, ArrowRight, ArrowLeft, Maximize, ZoomIn, ZoomOut } from 'lucide-react';
import { findProjectMedia } from '../utils/projectMedia';

export default function ModuleStack({ ref, project, assets, initial, device, setDevice, onChange, onExpand, videoPlayer }) {
  const Video = videoPlayer;
  const viewport = useRef(null);
  const current = useRef(initial);
  const [index, setIndex] = useState(initial);
  const [zoom, setZoom] = useState(false);
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const title = (asset, i) => findProjectMedia(project, asset)?.title || 'Preview ' + (i + 1);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const frame = useRef(0);
  const lastMove = useRef(-Infinity);
  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
  }, []);

  // Commit input immediately. Scroll events from an interrupted slide must
  // never overwrite the next selection or consume the next arrow press.
  const go = useCallback(requested => {
    const node = viewport.current;
    const next = Math.max(0,Math.min(assets.length-1,requested));
    stop();
    current.current = next;
    setIndex(next);
    onChange(next);
    setZoom(false);
    const from = node.scrollLeft;
    const to = next * node.clientWidth;
    const start = performance.now();
    const fast = start-lastMove.current < 170;
    lastMove.current = start;
    const distance = Math.abs(to-from);
    const duration = reduced || distance<1 || distance>node.clientWidth*2.1 ? 0 : fast ? 140 : 245;
    const slide = now => {
      const t = duration ? Math.max(0,Math.min(1,(now-start)/duration)) : 1;
      node.scrollLeft = to + (from-to)*(1-t)**3;
      frame.current = t < 1 ? requestAnimationFrame(slide) : 0;
    };
    slide(start);
  },[assets.length,onChange,reduced,stop]);

  const drag = useSlideDrag(
    node => {stop();return {index:current.current,left:node.scrollLeft};},
    (node,origin,dx) => {node.scrollLeft = origin.left-Math.max(-node.clientWidth,Math.min(node.clientWidth,dx));},
    (_,origin,step) => go(origin.index+step),
    {touchTaps:true}
  );

  useImperativeHandle(ref, () => ({ go }));

  useLayoutEffect(() => {
    const node = viewport.current;
    let width = 0;
    const align = () => {
      if (width === node.clientWidth) return;
      stop();
      width = node.clientWidth;
      node.scrollLeft = current.current * width;
    };
    align();
    let lastWheel = -Infinity;
    let direction = 0;
    const wheel = e => {
      if (e.ctrlKey || node.dataset.dragging) return;
      const horizontal = Math.abs(e.deltaX)>Math.abs(e.deltaY);
      const delta = horizontal ? e.deltaX : e.deltaY;
      if (!delta || (!horizontal && Math.abs(delta)<4)) return;
      const step = Math.sign(delta);
      const target = current.current + step;
      if (target<0 || target>=assets.length) return;
      e.preventDefault();
      const momentum = direction===step && e.timeStamp-lastWheel<(horizontal ? 130 : 85);
      lastWheel=e.timeStamp;
      if (momentum) return;
      direction=step;
      go(target);
    };
    node.addEventListener('wheel',wheel,{passive:false});
    const observer = new ResizeObserver(align);
    observer.observe(node);

    return () => {
      stop();
      node.removeEventListener('wheel', wheel);
      observer.disconnect();
    };
  }, [assets.length,go,stop]);

  const video = (src) => /\.(mp4|webm|mov)(?:[?#].*)?$/i.test(src);
  const preview = src => findProjectMedia(project,src)?.[device] || src;
  const showNeighbors = onExpand && project.type==='Mobile' && device==='original' && assets===project.screenshots;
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
          go(index + (e.key === 'ArrowRight' ? 1 : -1));
        }}>
        <div className="module-track">
          {assets.map((src, i) => (
            <div className="module-slot" key={src} inert={i !== index}>
              <div className="module-card" data-device={video(src)?"original":device}>
                {video(src) ? i === index && <Video src={src} /> :
                  <button {...(onExpand ? tiltProps(3) : {})} type="button" onClick={() => onExpand ? onExpand() : setZoom(true)}
                    aria-label={onExpand ? 'Expand module' : 'Zoom in'}>
                    <img src={preview(src)} alt={title(src,i)} loading={Math.abs(index-i) < 2 ? 'eager' : 'lazy'} draggable="false" />
                  </button>}
              </div>
              {showNeighbors && Math.abs(index-i)<=1 && [-1,1].map(delta=>{
                const adjacent=assets[i+delta];
                if (!adjacent || video(adjacent)) return null;
                return <button key={delta} type="button" {...tiltProps(6)}
                  className={'module-neighbor '+(delta<0?'before':'after')}
                  aria-label={'View '+title(adjacent,i+delta)} onClick={()=>go(i+delta)}>
                  <img src={adjacent} alt="" draggable="false" decoding="async" loading="lazy"/>
                </button>;
              })}
            </div>
          ))}
        </div>
      </div>
      {zoom && <div className="module-zoom" onClick={() => setZoom(false)}>
        <img src={preview(assets[index])} alt={title(assets[index],index)} />
        <button aria-label="Zoom out"><ZoomOut /></button>
      </div>}
      <div className="module-controls">
        <button disabled={!index} aria-label="Previous module" onClick={() => go(current.current-1)}><ArrowLeft /></button>
        <span>{index+1} / {assets.length}</span>
        <button disabled={index === assets.length-1} aria-label="Next module" onClick={() => go(current.current+1)}><ArrowRight /></button>
        <select aria-label="Select module" value={index} onChange={e => go(Number(e.target.value))}>
          {assets.map((src,i) => <option value={i} key={src}>{title(src,i)}</option>)}
        </select>
        {onExpand ? <button aria-label="Fullscreen" onClick={onExpand}><Maximize /></button> :
          !video(assets[index]) && <button aria-label="Toggle zoom" onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>}
      </div>
    </div>
  );
}
