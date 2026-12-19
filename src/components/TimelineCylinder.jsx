import { useMotionPreference } from '../utils/motionPreference';
import { useEffect, useRef } from 'react';
import { animate, motion as M, useMotionValue, useTransform } from 'motion/react';
import { BookOpen, GraduationCap, Library, Pencil, School } from 'lucide-react';
import BrandMark from './BrandMark';
import KineticGrid from './KineticGrid';
import useSlideDrag from './useSlideDrag';
import './cylinder.css';

const schools = [<GraduationCap/>,<Library/>,<School/>,<BookOpen/>,<Pencil/>];
const spring = {type:'spring', stiffness:235, damping:29, mass:.85};

function Face({ item, i, count, phase, selected, onSelect }) {
  const title=item.company || item.degree.split(' (')[0];
  const angle=useTransform(phase,value=>(i-value)*Math.PI*2/count);
  // Project the cylinder onto a slightly elevated camera and turn each face toward it.
  const transform=useTransform(angle,a=>{
    const depth=Math.cos(a);
    return 'translate(-50%,-50%) translate3d('+Math.sin(a)*34+'cqw,'+depth*14+'cqw,'+
      (depth-1)*19+'cqw) rotateY('+(-Math.sin(a)*32)+'deg) rotateX(-5deg)';
  });
  const opacity=useTransform(angle,a=>.75+.25*Math.cos(a));
  const zIndex=useTransform(angle,a=>Math.round(100+Math.cos(a)*90));
  return <M.button type="button" style={{transform,opacity,zIndex}} aria-pressed={selected}
    aria-label={title+', '+(item.period || item.year)} onClick={onSelect}>
    <span className={'ring-icon '+(item.mark || 'school')}>
      {item.mark==='kuraisler' ? <BrandMark/> : item.mark
        ? <img draggable="false" alt="" src={'/organizations/'+item.mark+'.png'}/> : schools[i]}
    </span>
    <strong>{title}</strong>
    <small>{item.period || item.year}</small>
  </M.button>;
}

export default function TimelineCylinder({entries,index,select,list}) {
  const count=entries.length;
  const reduce=useMotionPreference();
  const phase=useMotionValue(index);
  const destination=useRef(index);
  const gesture=useSlideDrag(
    node=>{
      phase.stop();
      return {base:phase.get(),width:node.clientWidth*.50};
    },
    (_,origin,dx)=>{
      if (!reduce) phase.set(origin.base-dx/origin.width);
    },
    (_,origin,step)=>{
      const current=phase.get();
      const velocity=Math.max(-3,Math.min(3,phase.getVelocity()));
      let target=destination.current;
      if(step){
        target=reduce ? target+step : Math.round(current+velocity*.065);
        if((target-destination.current)*step<=0) target=destination.current+step;
      }
      destination.current=target;
      if(reduce) phase.jump(target);
      else animate(phase,target,spring);
      select(((target%count)+count)%count);
    }
  );
  useEffect(()=>{
    const previous=destination.current;
    const delta=((index-previous)%count+count)%count;
    if (!delta) return;
    destination.current=previous+(delta>count/2 ? delta-count : delta);
    if(reduce) phase.jump(destination.current);
    else animate(phase,destination.current,spring);
  },[count,index,phase,reduce]);
  useEffect(()=>()=>phase.stop(),[phase]);
  return <div className="cylinder" {...gesture} role="group" aria-label="Drag or swipe to rotate the timeline">
    <KineticGrid className="ring-grid" color="#83acea" accentColor="#6fdddf"/>
    <div className="rim" aria-hidden="true"/>
    <div className="timeline-list" ref={list}>
      {entries.map((entry,i)=><Face key={entry.period || entry.year} item={entry}
        i={i} count={count} phase={phase} selected={i===index} onSelect={()=>select(i)}/>)}
    </div>
    <div className="ring-guide" aria-hidden="true">← <span>Drag to rotate</span> →</div>
  </div>;
}
