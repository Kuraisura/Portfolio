import { watchGamepads } from '../utils/watchGamepads';
import { useCallback, useEffect, useRef, useState } from 'react';
import useSlideDrag from './useSlideDrag';
import KineticGrid from './KineticGrid';
import Wordmark from './Wordmark';
import PadGlyph from './PadGlyph';
import { useController } from '../utils/useController';
import { Volume2, VolumeX } from 'lucide-react';
import './startup.css';

export default function Startup({ play, muted, toggleMute, onFinish, reduced }) {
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
  const sound = useRef(null);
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
      if (event.target === sound.current && ['Enter',' '].includes(event.key)) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      if (!event.repeat) start();
    }
    window.addEventListener('keydown', press, true);
    const stopPolling = !leaving && watchGamepads(() => {
      if (Array.from(navigator.getGamepads()).some(pad => pad?.buttons.some(button => button.pressed))) start();
    },80);
    return () => {
      if (stopPolling) stopPolling();
      window.removeEventListener('keydown', press, true);
    };
  }, [start, leaving]);

  return <div className={'startup' + (leaving ? ' powering-on' : '')} role="dialog" aria-modal="true" aria-label="Start Kuraisler">
    <KineticGrid className="boot-grid" color="#7db0cb" accentColor="#90ffe9"/>
    <button type="button" className="boot-start" aria-label="Kuraisler. Press any button to start" onClick={start} autoFocus {...drag}
      onPointerMove={event=>{
        drag.onPointerMove(event);
        if (event.pointerType==='mouse' && !event.buttons)
          tilt(event.currentTarget,(event.clientX/window.innerWidth-.5)*80,(.5-event.clientY/window.innerHeight)*55);
      }}
      onPointerLeave={event=>tilt(event.currentTarget,0,0)}>
      <Wordmark dimensional/>
      <span className="start-symbols" data-connected={connected} aria-hidden="true">
        {['triangle','circle','cross','square'].map(shape=><span key={shape} className="keycap"><PadGlyph shape={shape}/></span>)}
      </span>
      <span className="boot-prompt">Press Any Button to Start</span>
    </button>
    <button type="button" className="boot-sound" ref={sound} onClick={toggleMute}
      aria-label={muted ? 'Enable sounds' : 'Mute sounds'} title={muted ? 'Enable sounds' : 'Mute sounds'}>
      {muted ? <VolumeX size={21}/> : <Volume2 size={21}/>}
    </button>
  </div>;
}
