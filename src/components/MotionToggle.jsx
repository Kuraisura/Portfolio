import { useEffect, useRef, useState } from 'react';
import ToggleIcon from './ToggleIcon';
import { Orbit, CircleSlash } from 'lucide-react';
import { enableMotion, useMotionPreference } from '../utils/motionPreference';

let sensorPermissionRequested=false;
const iconGroups = '#projects .game-rail,#about .profile-links,#about .featured-builds,#skills .skill-layout,.journey .timeline-list,.certificate-grid,.award-header,.award-strip,.contact-layout';
const controlIcons = ':is(.hub-round,.module-controls button,.certificate-stage > button,.award-header button,.zoom-stage > button,.rail-frame > button,.preview-steps > button,.library-head > button,.launch,.category-picker button) > svg';
const targets = iconGroups + ',' + controlIcons + ',#projects .console-copy h2,.section-heading h2,.hub-title h2,.award-header h2,.device-stage .hardware,.case-art .hardware,.player-photo,.award-sheet img,.module-slot[data-front=true] .hardware';

export default function MotionToggle({ enabled, setEnabled, boot=false }) {
  const [notice,setNotice] = useState('');
  const button=useRef(null);
  const reduced = useMotionPreference();

  async function toggle(event) {
    const needsPermission=window.DeviceOrientationEvent?.requestPermission && !sensorPermissionRequested;
    if (enabled && !reduced && !needsPermission) {
      setEnabled(false);
      enableMotion(false);
      setNotice('Tilt off');
      return;
    }
    // The permission prompt can leave tilt enabled, with no icon swap to animate.
    if (needsPermission && enabled && !reduced && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
      event.currentTarget.querySelector('.toggle-icon').animate(
        [{transform:'rotate(-135deg) scale(.55)',opacity:.35},{transform:'none',opacity:1}],
        {duration:360,easing:'cubic-bezier(.4,0,.2,1)'}
      );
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
    const icon=button.current.querySelector('.toggle-icon');
    const bar=button.current.closest('.console-bar');
    // Update only the artwork. Keep the tab hit areas, labels and volume panel fixed.
    const navArt='.nav-wordmark, nav button > svg, .nav-art, .theme-icon, .sound-toggle > .toggle-icon';
    function pointIcon(h,v) {
      icon.style.transform='perspective(80px) translate3d('+h*.46+'px,'+(-v*.46)+'px,0) rotateX('+v*5+'deg) rotateY('+h*5+'deg) rotateZ('+(h-v)*5+'deg)';
    }
    let base, frame, x=0, y=0, hasSensor=false, last=0;
    let previous=[];
    const limit=n=>Math.round(Math.min(6,Math.max(-6,n))*4)/4;
    function clear(node) {
      if (node.matches(iconGroups)) node.style.removeProperty('--icon-tilt');
      else node.style.removeProperty(node.tagName==='H2' ? '--title-tilt' : 'rotate');
    }
    // Rotate only visible artwork. Inherited variables on the shell used to
    // invalidate styles for the whole page on every orientation sample.
    function render(now) {
      frame=0;
      if (now-last<32) {frame=requestAnimationFrame(render);return;}
      last=now;
      pointIcon(x,y);
      const root=document.querySelector('.project-hub:not([inert]),.certificate-viewer:not([inert])') ||
        document.querySelector('.screen:not([inert])');
      const next=Array.from(boot ? document.querySelectorAll('.startup .boot-name') : root?.querySelectorAll(targets) || []);
      if (bar && !bar.inert) next.push(...bar.querySelectorAll(navArt));
      previous.forEach(node=>{if(!next.includes(node)) clear(node);});
      const angle=Math.hypot(x,y)*(boot?2:1.6);
      for (const node of next) {
        if (!angle) clear(node);
        else if (node.matches(iconGroups)) {
          // One shared orientation per group. Only the key faces transform.
          node.style.setProperty('--icon-tilt',`rotateX(${y*1.5}deg) rotateY(${x*1.65}deg)`);
        }
        else if (node.tagName==='H2') {
          // Move the whole heading as one plane without affecting word measurements.
          node.style.setProperty('--title-tilt',
            `translate3d(${x*.55}px,${-y*.45}px,0) rotateX(${y*1.6}deg) rotateY(${x*1.5}deg)`);
        }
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
      if (boot && e.pointerType==='mouse') pointIcon(h,v);
      else if (!boot && (e.pointerType==='mouse' || !hasSensor)) apply(h,v);
    }
    function reset(){base=null;apply(0,0);pointIcon(0,0);}
    window.addEventListener('blur',reset);
    document.documentElement.addEventListener('pointerleave',reset);
    window.addEventListener('deviceorientation',tilt);
    window.addEventListener('pointermove',pointer,{passive:true});
    document.addEventListener('visibilitychange',reset);
    return ()=>{
      window.removeEventListener('blur',reset);
      document.documentElement.removeEventListener('pointerleave',reset);
      icon.style.removeProperty('transform');
      window.removeEventListener('deviceorientation',tilt);
      window.removeEventListener('pointermove',pointer);
      document.removeEventListener('visibilitychange',reset);
      cancelAnimationFrame(frame);
      previous.forEach(clear);
    };
  },[enabled,reduced,boot]);

  const needsPermission=window.DeviceOrientationEvent?.requestPermission && !sensorPermissionRequested;
  const label=needsPermission?'Allow device tilt':reduced?'Enable animations and tilt':enabled?'Disable tilt effects':'Enable tilt effects';
  return <>
    <button ref={button} className="motion-toggle" aria-pressed={enabled && !reduced} aria-label={label} title={label} onClick={toggle}>
      <ToggleIcon active={enabled && !reduced} onIcon={Orbit} offIcon={CircleSlash} size={19}/>
    </button>
    {notice && <output role="status" className="motion-note">{notice}</output>}
  </>;
}
