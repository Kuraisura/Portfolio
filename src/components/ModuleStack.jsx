import { useImperativeHandle, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Maximize, ZoomIn, ZoomOut } from 'lucide-react';
import { findProjectMedia } from '../utils/projectMedia';

export default function ModuleStack({ ref, project, assets, initial, onChange, onExpand, videoPlayer }) {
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
    node.scrollTo({top: i * node.getBoundingClientRect().height, behavior: reduced || Math.abs(i - current.current) > 1 ? 'instant' : 'smooth'});
  };

  useImperativeHandle(ref, () => ({ go }));

  useLayoutEffect(() => {
    const node = viewport.current;
    const slots = [...node.firstElementChild.children];
    const paint = () => {
      if (!node.clientHeight) return;
      const stride = node.getBoundingClientRect().height;
      const step = Math.max(0, Math.min(slots.length - 1, node.scrollTop / stride));
      const next = Math.round(step);
      if (next !== current.current) {
        current.current = next;
        setIndex(next);
        onChange(next);
        setZoom(false);
      }
      slots.forEach((slot, i) => {
        const depth = Math.max(0, step - i);
        const rise = Math.max(0, i - step);
        const card = slot.firstElementChild;
        card.style.visibility = depth >= 3 || rise > 1 ? 'hidden' : 'visible';
        if (depth >= 3 || rise > 1) return;
        card.style.transform = reduced ? '' : `perspective(950px) translateY(${depth * (stride - 9)}px) rotateX(${-rise * 17}deg) scale(${1 - depth * .055})`;
        card.style.filter = reduced || step === i ? '' : `blur(${rise * 4}px) brightness(${1 - depth * .16})`;
        card.style.opacity = reduced ? 1 : Math.min(1, 3 - depth);
      });
    };
    let height = 0;
    const align = () => {
      if (height === node.clientHeight) return;
      height = node.clientHeight;
      node.scrollTop = current.current * node.getBoundingClientRect().height;
      paint();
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
      node.scrollTo({ top: target * node.getBoundingClientRect().height, behavior: reduced ? 'instant' : 'smooth' });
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
  return (
    <div className={'module-stack' + (onExpand ? '' : ' expanded-stack')}>
      <div ref={viewport} className="module-scroll" tabIndex={0} aria-label="Project modules" role="region"
        onKeyDown={e => {
          if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
          e.preventDefault();
          go(index + (e.key === 'ArrowDown' ? 1 : -1));
        }}>
        <div className="module-track">
          {assets.map((src, i) => (
            <div className="module-slot" key={src} inert={i !== index}>
              <div className="module-card">
                {video(src) ? i === index && <Video src={src} /> :
                  <button type="button" onClick={() => onExpand ? onExpand() : setZoom(true)}
                    aria-label={onExpand ? 'Expand module' : 'Zoom in'}>
                    <img src={src} alt={title(src,i)} loading={Math.abs(index-i) < 2 ? 'eager' : 'lazy'} draggable="false" />
                  </button>}
              </div>
            </div>
          ))}
        </div>
      </div>
      {zoom && <div className="module-zoom" onClick={() => setZoom(false)}>
        <img src={assets[index]} alt={title(assets[index],index)} />
        <button aria-label="Zoom out"><ZoomOut /></button>
      </div>}
      <div className="module-controls">
        <button disabled={!index} aria-label="Previous module" onClick={() => go(index-1)}><ArrowUp /></button>
        <span>{index+1} / {assets.length}</span>
        <button disabled={index === assets.length-1} aria-label="Next module" onClick={() => go(index+1)}><ArrowDown /></button>
        <select aria-label="Select module" value={index} onChange={e => go(Number(e.target.value))}>
          {assets.map((src,i) => <option value={i} key={src}>{title(src,i)}</option>)}
        </select>
        {onExpand ? <button aria-label="Fullscreen" onClick={onExpand}><Maximize /></button> :
          !video(assets[index]) && <button aria-label="Toggle zoom" onClick={() => setZoom(!zoom)}>{zoom ? <ZoomOut /> : <ZoomIn />}</button>}
      </div>
    </div>
  );
}
