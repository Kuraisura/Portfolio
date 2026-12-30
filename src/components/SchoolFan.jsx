import SchoolModel from './SchoolModel';
import { motion as M, useMotionValue, useTransform, animate } from 'motion/react';
import { useEffect, useRef } from 'react';
import useSlideDrag from './useSlideDrag';
import { useMotionPreference } from '../utils/motionPreference';
import './schoolFan.css';

const insignia = [
  ['BSIT', '#76fbe0'],
  ['STEM', '#b1cfff'],
  ['Grades 7-10', '#cbf78e'],
  ['Grades 4-6', '#ffd89a'],
  ['Grades 1-3', '#e3c6ff']
];

const wrap=(v,n)=>v-n*Math.floor(v/n+.5);
const spring={type:'spring',stiffness:176,damping:25};

function SchoolCard({entry,i,count,phase,index,select}) {
  const offset=useTransform(phase,v=>wrap(i-v,count));
  const transform=useTransform(offset,v=>{
    const d=Math.abs(v);
    const x=Math.sign(v)*(Math.min(1,d)*86+Math.max(0,d-1)*44);
    return 'translate(-50%,-50%) translate3d('+x+'%,'+(Math.min(d,2)*9)+'%,0) perspective(850px) rotateY('+(-v*12)+'deg) scale('+(1-.32*Math.min(d,1)-.13*Math.max(0,d-1))+')';
  });
  const opacity=useTransform(offset,[-2.5,-2,-1,0,1,2,2.5],[0,.76,.96,1,.96,.76,0]);
  const zIndex=useTransform(offset,v=>100-Math.round(35*Math.abs(v)));
  const [label,ink]=insignia[i];
  return <M.button style={{transform,opacity,zIndex,'--ink':ink}} aria-pressed={i===index}
    aria-label={entry.school+', '+entry.year} onClick={()=>select(i)}>
    <SchoolModel stage={i}/>
    <strong>{label}</strong>
    <span className="years">{entry.year}</span>
  </M.button>;
}

export default function SchoolFan({entries,index,select,list}) {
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
