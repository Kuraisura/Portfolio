import { useCallback, useEffect, useRef, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import './startup.css';

const lights = Array.from({length:72}, (_,i) => ({
  left: ((i * 61.803) % 100) + '%',
  top: ((i * i * 13.13 + 23) % 100) + '%',
  animationDelay: -(i % 17) + 's',
  animationDuration: (7 + i % 9) + 's',
  width: (i % 6 === 0 ? 3 : 1.5) + 'px',
}));

function LightField() {
  return <div className="boot-field" aria-hidden="true">
    <svg viewBox="0 0 1600 900" preserveAspectRatio="none">
      <defs>
        <linearGradient id="wave-light">
          <stop stopColor="#5d76ff"/><stop offset=".32" stopColor="#c8f5ff"/>
          <stop offset=".64" stopColor="#609bff"/><stop offset="1" stopColor="#bc9bff"/>
        </linearGradient>
      </defs>
      {Array.from({length:44},(_,i) => <path key={i} opacity={.08 + .3*Math.pow(i/43,6)}
        d={`M-100 ${290+i*6} C 340 ${1040-i*9} 960 ${220+i*12} 1700 ${690-i*11}`} />)}
    </svg>
    {lights.map((style,i) => <i key={i} style={style}/>)}
  </div>;
}

export default function Startup({ play, muted, toggleMute, onFinish, reduced }) {
  const [leaving, setLeaving] = useState(false);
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
    const timer = setTimeout(() => onFinish(true), reduced ? 100 : 680);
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
    let poll;
    if (navigator.getGamepads && !leaving) {
      poll = setInterval(() => {
        if (document.hidden) return;
        try {
          if (Array.from(navigator.getGamepads()).some(pad => pad?.buttons.some(button => button.pressed))) start();
        } catch { clearInterval(poll); }
      }, 80);
    }
    return () => {
      clearInterval(poll);
      window.removeEventListener('keydown', press, true);
    };
  }, [start, leaving]);

  return <div className={'startup' + (leaving ? ' powering-on' : '')} role="dialog" aria-modal="true" aria-label="Start Kuraisler">
    <LightField/>
    <button type="button" className="boot-start" onClick={start} autoFocus>
      <span className="boot-name">Kuraisler</span>
      <span className="boot-prompt">Press Any Button to Start</span>
    </button>
    <button type="button" className="boot-sound" ref={sound} onClick={toggleMute}
      aria-label={muted ? 'Enable sounds' : 'Mute sounds'} title={muted ? 'Enable sounds' : 'Mute sounds'}>
      {muted ? <VolumeX size={21}/> : <Volume2 size={21}/>}
    </button>
  </div>;
}
