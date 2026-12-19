import { useEffect, useState } from 'react';
import { Orbit } from 'lucide-react';
import { useReducedMotion } from 'motion/react';

export default function MotionToggle() {
  const [enabled,setEnabled] = useState(false);
  const [notice,setNotice] = useState('');
  const reduced = useReducedMotion();

  async function toggle() {
    if (enabled) {setEnabled(false);return;}
    try {
      const sensor = window.DeviceOrientationEvent;
      if (sensor?.requestPermission && await sensor.requestPermission() !== 'granted') {
        setNotice('Motion permission declined');
        return;
      }
      setNotice('');
      setEnabled(true);
    } catch {
      setNotice('Motion permission unavailable');
    }
  }

  useEffect(()=>{
    if (!notice) return;
    const timer=setTimeout(()=>setNotice(''),3500);
    return ()=>clearTimeout(timer);
  },[notice]);

  useEffect(()=>{
    if (!enabled || reduced) return;
    let base, frame, x=0, y=0, hasSensor=false;
    const shell=document.querySelector('.console-shell');
    const limit=n=>Math.min(5,Math.max(-5,n));
    function apply(horizontal,vertical) {
      if(document.hidden) return;
      x=limit(horizontal);
      y=limit(vertical);
      if(frame) return;
      frame=requestAnimationFrame(()=>{
        frame=0;
        shell.style.setProperty('--orbit-x',x.toFixed(1)+'deg');
        shell.style.setProperty('--orbit-y',y.toFixed(1)+'deg');
      });
    }
    function tilt({beta,gamma}) {
      if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return;
      hasSensor=true;
      const angle=(screen.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180;
      if (!base || base.angle!==angle) base={beta,gamma,angle};
      const h=(gamma-base.gamma)*.2, v=(beta-base.beta)*.2;
      apply(h*Math.cos(angle)+v*Math.sin(angle), h*Math.sin(angle)-v*Math.cos(angle));
    }
    function pointer(e) {
      if (!hasSensor) apply(8*(e.clientX/innerWidth-.5),8*(.5-e.clientY/innerHeight));
    }
    function reset(){base=null;apply(0,0);}
    window.addEventListener('deviceorientation',tilt);
    window.addEventListener('pointermove',pointer,{passive:true});
    document.addEventListener('visibilitychange',reset);
    return ()=>{
      window.removeEventListener('deviceorientation',tilt);
      window.removeEventListener('pointermove',pointer);
      document.removeEventListener('visibilitychange',reset);
      cancelAnimationFrame(frame);
      shell.style.removeProperty('--orbit-x');
      shell.style.removeProperty('--orbit-y');
    };
  },[enabled,reduced]);

  if (reduced) return null;
  const label=enabled?'Disable tilt effects':'Enable tilt effects';
  return <>
    <button className="motion-toggle" aria-pressed={enabled} aria-label={label} title={label} onClick={toggle}><Orbit size={19}/></button>
    {notice && <output role="status" className="motion-note">{notice}</output>}
  </>;
}
