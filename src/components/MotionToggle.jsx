import { useEffect, useState } from 'react';
import { Orbit, CircleSlash } from 'lucide-react';
import { enableMotion, useMotionPreference } from '../utils/motionPreference';

let sensorPermissionRequested=false;
const targets = '.device-stage .hardware,.case-art .hardware,.module-slot[data-front=true] .hardware';

export default function MotionToggle({ enabled, setEnabled }) {
  const [notice,setNotice] = useState('');
  const reduced = useMotionPreference();
  const Icon = enabled && !reduced ? Orbit : CircleSlash;

  async function toggle() {
    const needsPermission=window.DeviceOrientationEvent?.requestPermission && !sensorPermissionRequested;
    if (enabled && !reduced && !needsPermission) {
      setEnabled(false);
      enableMotion(false);
      setNotice('Tilt off');
      return;
    }
    enableMotion(true);
    try {
      sensorPermissionRequested=true;
      const sensor = window.DeviceOrientationEvent;
      if (sensor?.requestPermission && await sensor.requestPermission() !== 'granted') {
        setNotice('Motion permission declined. Using touch instead.');
      } else setNotice('Motion on. Tilt your device to try it.');
    } catch {
      setNotice('Motion sensor unavailable. Using touch instead.');
    }
    setEnabled(true);
  }

  useEffect(()=>{
    if (!notice) return;
    const timer=setTimeout(()=>setNotice(''),3200);
    return ()=>clearTimeout(timer);
  },[notice]);

  useEffect(()=>{
    if (!enabled || reduced) return;
    let base, frame, x=0, y=0, hasSensor=false, last=0;
    let previous=[];
    const limit=n=>Math.round(Math.min(6,Math.max(-6,n))*4)/4;
    function clear(node) {node.style.removeProperty('rotate');}
    function render(now) {
      frame=0;
      if (now-last<32) {frame=requestAnimationFrame(render);return;}
      last=now;
      const root=document.querySelector('.project-hub:not([inert]),.certificate-viewer:not([inert])') ||
        document.querySelector('.screen:not([inert])');
      const next=Array.from(root?.querySelectorAll(targets) || []);
      previous.forEach(node=>{if(!next.includes(node)) clear(node);});
      const angle=Math.hypot(x,y)*1.6;
      for (const node of next) {
        if (!angle) clear(node);
        else node.style.rotate=y+' '+x+' 0 '+angle+'deg';
      }
      previous=next;
    }
    function apply(horizontal,vertical) {
      if(document.hidden) return;
      const a=limit(horizontal), b=limit(vertical);
      if (x===a && y===b) return;
      x=a;y=b;
      if(!frame) frame=requestAnimationFrame(render);
    }
    function tilt({beta,gamma}) {
      if (!Number.isFinite(beta) || !Number.isFinite(gamma)) return;
      hasSensor=true;
      const angle=(screen.orientation?.angle ?? window.orientation ?? 0)*Math.PI/180;
      if (!base || base.angle!==angle) base={beta,gamma,angle};
      const h=(gamma-base.gamma)*.32, v=(beta-base.beta)*.32;
      apply(h*Math.cos(angle)+v*Math.sin(angle),h*Math.sin(angle)-v*Math.cos(angle));
    }
    function pointer(e) {
      const h=10*(e.clientX/innerWidth-.5), v=10*(.5-e.clientY/innerHeight);
      if (e.pointerType==='mouse' || !hasSensor) apply(h,v);
    }
    function reset(){base=null;apply(0,0);}
    window.addEventListener('blur',reset);
    document.documentElement.addEventListener('pointerleave',reset);
    window.addEventListener('deviceorientation',tilt);
    window.addEventListener('pointermove',pointer,{passive:true});
    document.addEventListener('visibilitychange',reset);
    return ()=>{
      window.removeEventListener('blur',reset);
      document.documentElement.removeEventListener('pointerleave',reset);
      window.removeEventListener('deviceorientation',tilt);
      window.removeEventListener('pointermove',pointer);
      document.removeEventListener('visibilitychange',reset);
      cancelAnimationFrame(frame);
      previous.forEach(clear);
    };
  },[enabled,reduced]);

  const needsPermission=window.DeviceOrientationEvent?.requestPermission && !sensorPermissionRequested;
  const label=needsPermission?'Allow device tilt':reduced?'Enable animations and tilt':enabled?'Disable tilt effects':'Enable tilt effects';
  return <>
    <button className="motion-toggle" aria-pressed={enabled && !reduced} aria-label={label} title={label} onClick={toggle}>
      <Icon aria-hidden="true" size={19}/>
    </button>
    {notice && <output role="status" className="motion-note">{notice}</output>}
  </>;
}
