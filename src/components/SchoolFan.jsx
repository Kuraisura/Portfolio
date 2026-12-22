import { Binary, Atom, Sprout, BookOpen, PencilRuler } from 'lucide-react';
import { motion as M, useMotionValue, useTransform, animate } from 'motion/react';
import { useEffect, useRef } from 'react';
import useIdleRotation from './useIdleRotation';
import useSlideDrag from './useSlideDrag';
import { useMotionPreference } from '../utils/motionPreference';
import './schoolFan.css';

const insignia = [
  [Binary, 'BSIT', '#76fbe0', '#075c63'],
  [Atom, 'STEM', '#b1cfff', '#264aa1'],
  [Sprout, 'Grades 7-10', '#cbf78e', '#356239'],
  [BookOpen, 'Grades 4-6', '#ffd89a', '#8b492c'],
  [PencilRuler, 'Grades 1-3', '#e3c6ff', '#5a388f']
];

const wrap=(v,n)=>v-n*Math.floor(v/n+.5);
const spring={type:'spring',stiffness:176,damping:25};

function SchoolCard({entry,i,count,phase,index,select}) {
  const offset=useTransform(phase,v=>wrap(i-v,count));
  const transform=useTransform(offset,v=>{
    const d=Math.abs(v);
    const x=Math.sign(v)*(Math.min(1,d)*92+Math.max(0,d-1)*32);
    return 'translate(-50%,-50%) translate3d('+x+'%,'+(Math.min(d,2)*9)+'%,0) rotate('+v*13+'deg) scale('+(1-.32*Math.min(d,1)-.13*Math.max(0,d-1))+')';
  });
  const opacity=useTransform(offset,[-2.5,-2,-1,0,1,2,2.5],[0,.76,.96,1,.96,.76,0]);
  const zIndex=useTransform(offset,v=>100-Math.round(35*Math.abs(v)));
  const [Symbol,label,ink,tone]=insignia[i];
  return <M.button style={{transform,opacity,zIndex,'--ink':ink,'--tone':tone}} aria-pressed={i===index}
    aria-label={entry.school+', '+entry.year} onClick={()=>select(i)}>
    <span className="seal"><Symbol strokeWidth={1.45}/></span>
    <strong>{label}</strong>
    <span className="years">{entry.year}</span>
  </M.button>;
}

export default function SchoolFan({entries,index,select,list,journey}) {
  const reduce=useMotionPreference();
  const phase=useMotionValue(index);
  const count=entries.length;
  const target=useRef(index);
  const move=next=>{
    target.current=next;
    if(reduce) phase.jump(next);
    else animate(phase,next,spring);
  };
  useEffect(()=>{
    const next=target.current+wrap(index-target.current,count);
    if(next===target.current) return;
    target.current=next;
    if(reduce) phase.jump(next);
    else animate(phase,next,spring);
  },[index,count,reduce,phase]);
  useIdleRotation(journey,reduce,()=>select(index+1),{interval:8500,resetKey:index});
  const drag=useSlideDrag(
    ()=>{phase.stop();return phase.get();},
    (node,start,dx)=>{if(!reduce) phase.set(start-Math.max(-1,Math.min(1,dx/(node.clientWidth*.32))));},
    (_,start,step)=>{
      const next=target.current+step;
      move(next);
      select(((next%count)+count)%count);
    },{carousel:true}
  );
  return <div className="school-gallery">
    <div className="school-fan" ref={list} {...drag} role="group" aria-label="Education timeline">
      {entries.map((entry,i)=><SchoolCard key={entry.year} {...{entry,i,count,phase,index,select}}/>)}
    </div>
  </div>;
}
