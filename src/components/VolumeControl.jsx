import { useEffect, useRef, useState } from 'react';
import ToggleIcon from './ToggleIcon';
import { Volume2, VolumeX } from 'lucide-react';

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
      <input type="range" aria-label="Interface volume" min="0" max="100" value={muted?0:volume}
        onChange={e=>changeVolume(Number(e.target.value))} onPointerUp={()=>play('select')} onKeyUp={()=>play('select')}/>
      <output>{muted?0:volume}%</output>
    </div>
  </div>;
}
