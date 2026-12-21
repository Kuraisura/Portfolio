import { useEffect, useEffectEvent, useLayoutEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMotionPreference } from '../utils/motionPreference';
import useSlideDrag from './useSlideDrag';
import './skillOrb.css';

const turn=2*Math.PI;
const clamp=(n,max)=>Math.max(-max,Math.min(max,n));

// Project the navigation lines with the same pitch and yaw as the buttons.
function drawGlobe(canvas,yaw,pitch,radius) {
  const ctx=canvas.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0,0,864,720);
  ctx.save();
  ctx.translate(432,360);
  ctx.scale(8.64,8.64);
  const cos=Math.cos(pitch),sin=Math.sin(pitch);
  function line(latitude,longitude,accent) {
    ctx.beginPath();
    for(let i=0;i<=72;i++) {
      const angle=i*turn/72;
      const lat=latitude ?? angle;
      const lon=(longitude ?? angle)+yaw;
      const x=Math.sin(lon)*Math.cos(lat);
      const y=Math.sin(lat),z=Math.cos(lon)*Math.cos(lat);
      ctx.lineTo(radius*x+Math.tanh(x*6)*2,radius*.84*(y*cos-z*sin));
    }
    ctx.strokeStyle=accent?'#64edff':'#81bdec66';
    ctx.lineWidth=accent ? .32 : .16;
    ctx.stroke();
  }
  for(let i=0;i<6;i++) line(null,i*turn/12,false);
  for(let i=-3;i<=3;i++) line(i*.4,null,i===0);
  ctx.restore();
}

// Latitude bands keep the legends upright and leave space between the poles.
function positions(count) {
  const bands=count===33 ? [5,7,9,7,5] : count>16 ? [Math.round(count*.28),count-2*Math.round(count*.28),Math.round(count*.28)]
    : count>6 ? [Math.floor(count/2),Math.ceil(count/2)] : [count];
  const points=bands.flatMap((size,row)=>Array.from({length:size},(_,i)=>({
    lon:turn*(i+(row%2)*.5)/size,
    lat:(row-(bands.length-1)/2)*(bands.length===5 ? .54 : .77)
  })));
  points.sort((a,b)=>Math.cos(b.lat)*Math.cos(b.lon)-Math.cos(a.lat)*Math.cos(a.lon));
  return points;
}

export default function SkillOrb({items,current,select,renderIcon}) {
  const shell=useRef(null);
  const root=useRef(null);
  const canvas=useRef(null);
  const rotation=useRef({yaw:0,pitch:0,frame:0});
  const reduce=useMotionPreference();
  const points=positions(items.length);
  const radius=39;

  function paint(yaw,pitch) {
    const state=rotation.current;
    state.yaw=yaw;
    state.pitch=pitch;
    drawGlobe(canvas.current,yaw,pitch,radius);
    const nodes=root.current.children;
    points.forEach(({lon,lat},i)=>{
      const a=lon+yaw;
      const x=Math.sin(a)*Math.cos(lat);
      const y=Math.sin(lat);
      const z=Math.cos(a)*Math.cos(lat);
      const height=y*Math.cos(pitch)-z*Math.sin(pitch);
      const depth=z*Math.cos(pitch)+y*Math.sin(pitch);
      const node=nodes[i];
      const scale=.74+.26*depth;
      const px=radius*x+Math.tanh(x*6)*2;
      const py=radius*.84*height;
      node.style.transform='translate(-50%,-50%) translate3d('+px+'cqw,'+py+'cqw,0) perspective(420px) rotateY('+x*43+'deg) rotateX('+(-height*38)+'deg) scale('+scale+')';
      node.style.zIndex=Math.round(110+depth*100);
      node.style.opacity=Math.min(1,Math.max(0,.42+depth*3.4));
      node.style.pointerEvents=depth<-.09?'none':'auto';
    });
  }
  function spin(yaw,pitch) {
    const state=rotation.current;
    cancelAnimationFrame(state.frame);
    const start=performance.now(), from=state.yaw, base=state.pitch;
    const dy=Math.atan2(Math.sin(yaw-from),Math.cos(yaw-from));
    function tick(now) {
      const t=reduce?1:Math.min(1,Math.max(0,(now-start)/480));
      const k=1-(1-t)**3;
      paint(from+dy*k,base+(pitch-base)*k);
      state.frame=t<1 ? requestAnimationFrame(tick) : 0;
    }
    tick(start);
  }
  function focusItem(i) {
    spin(-points[i].lon,points[i].lat);
  }
  function choose(i) {
    select(items[i].name);
    focusItem(i);
  }
  useLayoutEffect(()=>{
    const state=rotation.current;
    const pt=points[items.indexOf(current)];
    paint(-pt.lon,pt.lat);
    return ()=>{cancelAnimationFrame(state.frame);};
    // The category and filter form the component key. Subsequent picks animate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  const drift=useEffectEvent(delta=>{
    const state=rotation.current;
    if (!state.frame) paint(state.yaw+delta,state.pitch);
  });

  useEffect(()=>{
    if (reduce) return;
    const node=shell.current;
    let visible=false, hovered=false, pressed=false, keyboard=false;
    let frame=0, timer=0, last=0, speed=0;

    function stop() {
      clearTimeout(timer);
      cancelAnimationFrame(frame);
      last=speed=0;
    }
    function tick(now) {
      if (node.closest('[inert]')) {
        schedule();
        return;
      }
      const dt=last ? Math.min(now-last,50) : 0;
      last=now;
      // Time-based acceleration keeps a full turn near one minute at any refresh rate.
      speed+=((hovered?0:1)-speed)*(1-Math.exp(-dt/(hovered?65:380)));
      if (hovered && speed<.01) return stop();
      if (dt) drift(turn*dt*speed/60000);
      frame=requestAnimationFrame(tick);
    }
    function schedule() {
      stop();
      if (visible && !document.hidden && !hovered && !pressed && !keyboard)
        timer=setTimeout(()=>{frame=requestAnimationFrame(tick);},1600);
    }
    function enter(e) {
      if (e.pointerType==='mouse') hovered=true;
    }
    function leave(e) {
      if (e.pointerType==='mouse') {hovered=false;schedule();}
    }
    function down(e) {
      if (!e.isPrimary) return;
      pressed=true;
      stop();
    }
    function release(e) {
      if (!pressed || !e.isPrimary) return;
      pressed=false;
      schedule();
    }
    function focus(e) {
      keyboard=e.target.matches(':focus-visible');
      schedule();
    }
    function blur() {keyboard=false;schedule();}
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      schedule();
    });
    observer.observe(node);
    const listeners=[
      [node,'pointerenter',enter],[node,'pointerleave',leave],[node,'pointerdown',down],
      [window,'pointerup',release],[window,'pointercancel',release],
      [node,'focusin',focus],[node,'focusout',blur],[node,'click',schedule],
      [document,'visibilitychange',schedule]
    ];
    listeners.forEach(([target,type,fn])=>target.addEventListener(type,fn));
    return ()=>{
      stop();
      observer.disconnect();
      listeners.forEach(([target,type,fn])=>target.removeEventListener(type,fn));
    };
  },[reduce]);

  const gesture=useSlideDrag(
    node=>{
      const state=rotation.current;
      cancelAnimationFrame(state.frame);
      state.frame=0;
      return {...state,width:node.clientWidth};
    },
    (_,origin,dx,dy)=>paint(origin.yaw+dx/origin.width*4,clamp(origin.pitch-dy/origin.width*4,1.57)),
    (_,origin,step)=>{
      const {yaw,pitch}=rotation.current;
      if(!reduce && (step || pitch!==origin.pitch)) spin(yaw+clamp((yaw-origin.yaw)*.24,.58),clamp(pitch+(pitch-origin.pitch)*.22,1.57));
    },
    {twoAxes:true}
  );
  const advance=step=>choose((items.indexOf(current)+step+items.length)%items.length);
  return <div ref={shell} className="orb-shell">
    <div className="orb-space" {...gesture} role="group" aria-label="Technology globe. Drag an icon in any direction to rotate">
      <div className="orbit-dial" aria-hidden="true"/>
      <canvas ref={canvas} width="864" height="720" className="orbit-lines" aria-hidden="true"/>
      <div className="orb-keys" ref={root}>
        {items.map((item,i)=><button key={item.name} type="button" title={item.name} aria-label={item.name}
          aria-pressed={item===current} onClick={()=>choose(i)}
          onFocus={e=>{if(e.target.matches(':focus-visible')) focusItem(i);}}>
          <span className="tech-face">{renderIcon(item)}</span>
        </button>)}
      </div>
    </div>
    <div className="orb-controls">
      <button type="button" onClick={()=>advance(-1)} aria-label="Previous technology"><ChevronLeft size={18}/></button>
      <span>Drag to rotate</span>
      <button type="button" onClick={()=>advance(1)} aria-label="Next technology"><ChevronRight size={18}/></button>
    </div>
  </div>;
}
