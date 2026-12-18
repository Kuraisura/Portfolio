import { useImperativeHandle, useEffect, useLayoutEffect, useRef, useState } from 'react';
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

  const go = (i) => {
    const node = viewport.current;
    setZoom(false);
    node.scrollTo({left: i * node.clientWidth, behavior: reduced || Math.abs(i - current.current) > 1 ? 'instant' : 'smooth'});
  };

  useImperativeHandle(ref, () => ({ go }));

  useLayoutEffect(() => {
    const node = viewport.current;
    const slots = node.firstElementChild.children;
    let width = 0;
    const paint = () => {
      if (!width || width !== node.clientWidth) return;
      const next = Math.max(0,Math.min(slots.length-1,Math.round(node.scrollLeft/width)));
      if (next === current.current) return;
      current.current = next;
      setIndex(next);
      onChange(next);
      setZoom(false);
    };
    const align = () => {
      if (width === node.clientWidth) return;
      width = node.clientWidth;
      node.scrollLeft = current.current * width;
    };
    align();
    // A conventional wheel notch is often too short to reach the next snap point.
    let lastWheel = -Infinity;
    const wheel = e => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 45 || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const target = current.current + Math.sign(e.deltaY);
      if (target < 0 || target >= slots.length) return;
      e.preventDefault();
      if (e.timeStamp - lastWheel < 340) return;
      lastWheel = e.timeStamp;
      node.scrollTo({ left: target * node.clientWidth, behavior: reduced ? 'instant' : 'smooth' });
    };
    node.addEventListener('wheel', wheel, { passive: false });
    const observer = new ResizeObserver(align);
    observer.observe(node);
    node.addEventListener('scroll', paint, { passive: true });
    return () => {
      node.removeEventListener('scroll', paint);
      node.removeEventListener('wheel', wheel);
      observer.disconnect();
    };
  }, [onChange, reduced]);

  const video = (src) => /\.(mp4|webm|mov)(?:[?#].*)?$/i.test(src);
  const preview = src => findProjectMedia(project,src)?.[device] || src;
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
      <div ref={viewport} className="module-scroll" tabIndex={0} aria-label="Project modules" role="region"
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
                  <button type="button" onClick={() => onExpand ? onExpand() : setZoom(true)}
                    aria-label={onExpand ? 'Expand module' : 'Zoom in'}>
                    <img src={preview(src)} alt={title(src,i)} loading={Math.abs(index-i) < 2 ? 'eager' : 'lazy'} draggable="false" />
                  </button>}
              </div>
            </div>
          ))}
        </div>
      </div>
      {zoom && <div className="module-zoom" onClick={() => setZoom(false)}>
        <img src={preview(assets[index])} alt={title(assets[index],index)} />
        <button aria-label="Zoom out"><ZoomOut /></button>
      </div>}
      <div className="module-controls">
        <button disabled={!index} aria-label="Previous module" onClick={() => go(index-1)}><ArrowLeft /></button>
        <span>{index+1} / {assets.length}</span>
        <button disabled={index === assets.length-1} aria-label="Next module" onClick={() => go(index+1)}><ArrowRight /></button>
        <select aria-label="Select module" value={index} onChange={e => go(Number(e.target.value))}>
          {assets.map((src,i) => <option value={i} key={src}>{title(src,i)}</option>)}
        </select>
        {onExpand ? <button aria-label="Fullscreen" onClick={onExpand}><Maximize /></button> :
          !video(assets[index]) && <button aria-label="Toggle zoom" onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>}
      </div>
    </div>
  );
}
