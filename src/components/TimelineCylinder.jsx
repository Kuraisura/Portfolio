import useIdleRotation from './useIdleRotation';
import { useMotionPreference } from '../utils/motionPreference';
import { useEffect, useRef, useState } from 'react';
import { animate, motion as M, useMotionValue, useTransform } from 'motion/react';
import { BookOpen, GraduationCap, Library, Pencil, School } from 'lucide-react';
import BrandMark from './BrandMark';
import KineticGrid from './KineticGrid';
import useSlideDrag from './useSlideDrag';
import './cylinder.css';

const schools = [<GraduationCap/>,<Library/>,<School/>,<BookOpen/>,<Pencil/>];
const spring = {type:'spring', stiffness:235, damping:29, mass:.85};

function Face({ item, i, count, phase, selected, flipped, onSelect, preview }) {
  const title=item.company || item.degree.split(' (')[0];
  const summary=item.bullets ? ({
    grow:'Automated sales, hiring and follow-ups in GoHighLevel.',
    sti:'Built RFID attendance and supported four computer labs.',
    kuraisler:'Shipped apps across five platforms, from mobile to Unity.'
  })[item.mark] : item.school;
  const angle=useTransform(phase,value=>(i-value)*Math.PI*2/count);
  // Revolve around a tilted vertical axis. Counter-rotate the labels so
  // that the rear of the carousel stays legible throughout a full turn.
  const transform=useTransform(angle,a=>
    'translate(-50%,-50%) rotateX(-23deg) rotateY('+a+'rad) translateZ(32cqw) '+
    'rotateY('+(-a-Math.sin(a)*.58)+'rad) rotateX(20deg)');
  const opacity=useTransform(angle,a=>.82+.18*Math.cos(a));
  const zIndex=useTransform(angle,a=>Math.round(100+Math.cos(a)*90));
  return <M.button type="button" style={{transform,opacity,zIndex}} aria-pressed={selected} data-flipped={flipped}
    aria-label={title+', '+(item.period || item.year)} onClick={onSelect}
    onPointerEnter={e=>{if(e.pointerType==='mouse' && !e.buttons) preview(i);}}
    onPointerLeave={()=>preview(null)}
    onFocus={e=>{if(e.target.matches(':focus-visible')) preview(i);}}
    onBlur={()=>preview(null)}>
    <span className="orbit-face">
    <span className="orbit-number">{String(i+1).padStart(2,"0")}</span>
    <span className={'ring-icon '+(item.mark || 'school')}>
      {item.mark==='kuraisler' ? <BrandMark/> : item.mark
        ? <img draggable="false" alt="" src={'/organizations/'+item.mark+'.png'}/> : schools[i]}
    </span>
    <strong>{title}</strong>
    <small>{item.period || item.year}</small>
    </span>
    <span className="orbit-reverse"><strong>{summary}</strong><small>{item.period || item.year}</small></span>
  </M.button>;
}

export default function TimelineCylinder({entries,index,select,list,preview,journey,onIdleSelect}) {
  const count=entries.length;
  const [flipped,setFlipped]=useState(null);
  const reduce=useMotionPreference();
  const phase=useMotionValue(index);
  const destination=useRef(index);
  const platter=useTransform(phase,v=>'rotateX(67deg) rotateZ('+(-v*360/count)+'deg)');

  // Only update the detail panel when the next card becomes the nearest one.
  useIdleRotation(journey,reduce,delta=>{
    if (phase.isAnimating() || count<2 || journey.current.querySelector('dialog[open]')) return;
    const next=phase.get()+delta*count;
    phase.set(next);
    const nearest=Math.round(next);
    if (nearest!==destination.current) {
      destination.current=nearest;
      setFlipped(null);
      onIdleSelect(((nearest%count)+count)%count);
    }
  });

  const gesture=useSlideDrag(
    node=>{
      setFlipped(null);
      preview(null);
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
    <M.div className="rim" style={{transform:platter}} aria-hidden="true">{entries.map((item,i)=><i key={i} style={{rotate:(i*360/count)+"deg"}}/>)}</M.div>
    <div className="timeline-list" ref={list}>
      {entries.map((entry,i)=><Face preview={preview} key={entry.period || entry.year} item={entry}
        i={i} count={count} phase={phase} selected={i===index} flipped={flipped===i && i===index}
        onSelect={()=>{
          if (i===index && !reduce) animate(phase,destination.current,spring);
          setFlipped(flipped===i && i===index ? null : i);
          select(i);
        }}/>)}
    </div>
    <div className="ring-guide" aria-hidden="true">← <span>Drag to rotate · Select for details</span> →</div>
  </div>;
}
