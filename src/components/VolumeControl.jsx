import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import ToggleIcon from './ToggleIcon';
import { Volume2, VolumeX } from 'lucide-react';

// Only the display eases. The native range, audio gain and accessible value
// change immediately, even when a drag reverses before the animation settles.
function VolumeSlider({ value, open, changeVolume, play }) {
  const track=useRef(null);
  const percent=useRef(null);
  const target=useRef(value);
  const current=useRef(value);
  const frame=useRef(null);
  useLayoutEffect(()=>{
    target.current=value;
    function paint(level) {
      current.current=level;
      track.current.style.setProperty('--level',level/100);
      percent.current.textContent=Math.round(level)+'%';
    }
    if (!open || matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cancelAnimationFrame(frame.current);
      frame.current=null;
      paint(value);
      return;
    }
    // Retarget the running frame loop instead of restarting on every input event.
    if (frame.current!==null) return;
    let last=performance.now();
    function step(now) {
      const elapsed=Math.max(0,now-last);
      last=now;
      const next=target.current+(current.current-target.current)*Math.exp(-elapsed/48);
      const done=Math.abs(target.current-next)<.15;
      paint(done ? target.current : next);
      frame.current=done ? null : requestAnimationFrame(step);
    }
    frame.current=requestAnimationFrame(step);
  },[value,open]);
  useLayoutEffect(()=>()=>cancelAnimationFrame(frame.current),[]);

  return <>
    <div className="volume-slider">
      <input type="range" aria-label="Interface volume" aria-valuetext={value+'%'} min="0" max="100" value={value}
        onChange={e=>changeVolume(Number(e.target.value))} onPointerUp={()=>play('select')} onKeyUp={()=>play('select')}/>
      <div ref={track} className="volume-track" aria-hidden="true"/>
    </div>
    <output ref={percent} aria-hidden="true"/>
  </>;
}

export default function VolumeControl({ audio, boot=false }) {
  const { volume, muted, toggleMute, changeVolume, play } = audio;
  const [open,setOpen]=useState(false);
  const root=useRef(null);
  const trigger=useRef(null);
  const iconProps={active:!muted && volume>0,onIcon:Volume2,offIcon:VolumeX};
  useEffect(()=>{
    if (!open) return;
    function dismiss(e) {
      if(!root.current?.contains(e.target)) setOpen(false);
    }
    function escape(e) {
      if(e.key!=='Escape') return;
      e.stopImmediatePropagation();
      setOpen(false);
      trigger.current?.focus();
    }
    document.addEventListener('pointerdown',dismiss,true);
    document.addEventListener('focusin',dismiss,true);
    window.addEventListener('keydown',escape,true);
    return ()=>{
      document.removeEventListener('pointerdown',dismiss,true);
      document.removeEventListener('focusin',dismiss,true);
      window.removeEventListener('keydown',escape,true);
    };
  },[open]);
  return <div className="volume-control" ref={root}>
    <button type="button" className={boot?'boot-sound':'sound-toggle'} ref={trigger}
      aria-label="Sound settings" title="Sound settings" aria-expanded={open} onClick={()=>setOpen(!open)}>
      <ToggleIcon {...iconProps} size={20}/>
    </button>
    <div className="volume-panel" inert={!open} role="group" aria-label="Interface sounds">
      <button type="button" aria-label={muted?'Enable sounds':'Mute sounds'} onClick={toggleMute}><ToggleIcon {...iconProps} size={18}/></button>
      <VolumeSlider value={muted?0:volume} open={open} changeVolume={changeVolume} play={play}/>
    </div>
  </div>;
}
