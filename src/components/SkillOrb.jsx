import { createBrain } from '../utils/brain';
import { useLayoutEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMotionPreference } from '../utils/motionPreference';
import useSlideDrag from './useSlideDrag';
import './skillOrb.css';

const turn=2*Math.PI;
const clamp=(n,max)=>Math.max(-max,Math.min(max,n));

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
  const root=useRef(null);
  const canvas=useRef(null);
  const brain=useRef(null);
  const rotation=useRef({yaw:0,pitch:0,frame:0});
  const reduce=useMotionPreference();
  const points=positions(items.length);
  const radius=items.length>16?39:items.length>6?32:25;

  function paint(yaw,pitch) {
    const state=rotation.current;
    state.yaw=yaw;
    state.pitch=pitch;
    brain.current?.draw(yaw,pitch);
    const nodes=root.current.children;
    points.forEach(({lon,lat},i)=>{
      const a=lon+yaw;
      const x=Math.sin(a)*Math.cos(lat);
      const y=Math.sin(lat);
      const z=Math.cos(a)*Math.cos(lat);
      const height=y*Math.cos(pitch)-z*Math.sin(pitch);
      const depth=z*Math.cos(pitch)+y*Math.sin(pitch);
      const node=nodes[i];
      const scale=.76+.28*depth;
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
      if(t<1) state.frame=requestAnimationFrame(tick);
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
    brain.current=createBrain(canvas.current);
    const pt=points[items.indexOf(current)];
    paint(-pt.lon,pt.lat);
    return ()=>{cancelAnimationFrame(state.frame);brain.current?.dispose();};
    // The category and filter form the component key. Subsequent picks animate.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[]);
  const gesture=useSlideDrag(
    node=>{
      const state=rotation.current;
      cancelAnimationFrame(state.frame);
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
  return <div className="orb-shell">
    <div className="orb-space" {...gesture} role="group" aria-label="Technology keycaps. Drag a key in any direction to rotate">
      <canvas ref={canvas} width="660" height="550" className="brain-mesh" aria-hidden="true"/>
      <div className="orb-core" aria-hidden="true">
        {[0,1].map(side=><i key={side}>
          <svg viewBox="0 0 100 180" fill="none" stroke="currentColor" strokeWidth=".65">
            <path d="M91 4C45 1 61 39 36 42S4 81 26 85S44 119 19 126M98 103C46 117 95 153 65 166M80 12Q104 52 75 66T71 92M13 65Q59 100 48 56T88 40M13 98Q69 105 42 142M52 92Q59 135 74 124"/>
            {[[36,42],[26,85],[75,66],[48,56],[52,92],[74,124],[42,142],[88,40]].map(([x,y])=><circle key={x} cx={x} cy={y} r="1.4" fill="currentColor"/>)}
          </svg>
        </i>)}
      </div>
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
      <span>Drag a key to rotate</span>
      <button type="button" onClick={()=>advance(1)} aria-label="Next technology"><ChevronRight size={18}/></button>
    </div>
  </div>;
}
