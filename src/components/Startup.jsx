import { watchGamepads } from '../utils/watchGamepads';
import { useCallback, useEffect, useRef, useState } from 'react';
import useSlideDrag from './useSlideDrag';
import KineticGrid from './KineticGrid';
import Wordmark from './Wordmark';
import PadGlyph from './PadGlyph';
import { useController } from '../utils/useController';
import VolumeControl from './VolumeControl';
import MotionToggle from './MotionToggle';
import './startup.css';

export default function Startup({ themeToggle, theme, play, audio, tiltEnabled, setTiltEnabled, onFinish, reduced }) {
  const connected = useController();
  const [leaving, setLeaving] = useState(false);
  const tilt = (node,x,y) => {
    if (reduced) return;
    node.style.setProperty('--pitch',Math.max(-9,Math.min(9,y*.32))+'deg');
    node.style.setProperty('--yaw',Math.max(-16,Math.min(16,x*.36))+'deg');
  };
  const drag = useSlideDrag(
    () => 0,
    (node,_,dx) => tilt(node,dx*.45,-dx*.14),
    node => tilt(node,0,0),
    {touchTaps:true}
  );
  const started = useRef(false);
  const [pressed,setPressed]=useState(null);
  const start = useCallback(() => {
    if (started.current) return;
    started.current = true;
    play('startup');
    setLeaving(true);
  }, [play]);

  useEffect(() => {
    if (!leaving) return;
    const timer = setTimeout(() => onFinish(true), reduced ? 0 : 430);
    return () => clearTimeout(timer);
  }, [leaving, onFinish, reduced]);

  useEffect(() => {
    function press(event) {
      if (event.key === 'Tab' || event.ctrlKey || event.metaKey || event.altKey ||
          ['Shift','CapsLock','Fn','ContextMenu'].includes(event.key)) return;
      if (event.target.closest?.('.boot-tools,.keycap')) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      if (!event.repeat) start();
    }
    window.addEventListener('keydown', press, true);
    const stopPolling = !leaving && watchGamepads(() => {
      for (const pad of navigator.getGamepads()) {
        const index=pad?.buttons.findIndex(button=>button.pressed) ?? -1;
        if(index<0) continue;
        setPressed(['cross','circle','square','triangle'][index]);
        start();
        break;
      }
    },80);
    return () => {
      if (stopPolling) stopPolling();
      window.removeEventListener('keydown', press, true);
    };
  }, [start, leaving]);

  return <div className={'startup' + (leaving ? ' powering-on' : '')} role="dialog" aria-modal="true" aria-label="Start Kuraisler">
    <KineticGrid className="boot-grid" color={theme==="light"?"#385f9c":"#7db0cb"} accentColor={theme==="light"?"#087774":"#90ffe9"}/>
    <button type="button" className="boot-start" aria-label="Kuraisler. Press any button to start" onClick={start} autoFocus {...drag}
      onPointerMove={event=>{
        drag.onPointerMove(event);
        if (event.pointerType==='mouse' && !event.buttons)
          tilt(event.currentTarget,(event.clientX/window.innerWidth-.5)*80,(.5-event.clientY/window.innerHeight)*55);
      }}
      onPointerLeave={event=>tilt(event.currentTarget,0,0)}>
      <Wordmark dimensional/>
      <span className="boot-prompt">Press Any Button to Start</span>
    </button>
    <div className="start-symbols" data-connected={connected}>
      {['triangle','circle','cross','square'].map(shape=>
        <button type="button" key={shape} className="keycap" data-pressed={pressed===shape}
          aria-label={'Start with '+shape} onClick={()=>{setPressed(shape);start();}}>
          <PadGlyph shape={shape}/>
        </button>)}
    </div>
    <div className="boot-tools">
      {themeToggle}
      <MotionToggle boot enabled={tiltEnabled} setEnabled={setTiltEnabled}/>
      <VolumeControl boot audio={audio}/>
    </div>
  </div>;
}
