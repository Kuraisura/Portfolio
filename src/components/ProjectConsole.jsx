import '@fontsource-variable/geist-mono';
import Technology from './Technology';
import usePhoneOrbit from './usePhoneOrbit';
import Wordmark from './Wordmark';
import Hardware from './Hardware';
import { defaultDevice } from '../utils/deviceModel';
import useIdleRotation from './useIdleRotation';
import { motionReduced, useMotionPreference } from '../utils/motionPreference';
import { tiltProps } from '../utils/tilt';
import VolumeControl from './VolumeControl';
import MotionToggle from './MotionToggle';
import ProjectFilter from './ProjectFilter';
import useSlideDrag from './useSlideDrag';
import { memo, useLayoutEffect, useEffect, useEffectEvent, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Gamepad2, LayoutGrid, User, Zap, Briefcase, Trophy, GraduationCap, Mail, X, FileDown, ArrowDownUp, Eye } from 'lucide-react';
import ModuleImage from './ModuleImage';
import { findProjectMedia, moduleImage } from '../utils/projectMedia';
import { motion as M } from 'motion/react';
import './console.css';

import { themes } from '../data/projectThemes';

const shortLabels = { 'work-experience':'Work', certificates:'Certs', education:'School' };
const symbols = {projects:Gamepad2,about:User,skills:Zap,'work-experience':Briefcase,certificates:Trophy,education:GraduationCap,contact:Mail};

function ProjectCount({current,total,className=''}) {
  return <span className={'project-count '+className}>
    {current!=null && <><strong>{String(current).padStart(2,'0')}</strong>{' / '}</>}
    <b>{String(total).padStart(2,'0')}</b>
  </span>;
}

export function ConsoleNav({ items, active, navigate, toggle, views, audio, started, tiltEnabled, setTiltEnabled, blocked }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return <header className="console-bar" inert={blocked}>
    <button className="console-brand" aria-label="Kuraisler" onClick={() => navigate('projects')}><Wordmark dimensional compact/></button>
    <nav aria-label="Portfolio screens" onKeyDown={event => {
      if (!['ArrowRight','ArrowLeft'].includes(event.key)) return;
      event.preventDefault();
      const tabs = [...event.currentTarget.children];
      const index = (tabs.indexOf(event.target) + (event.key==='ArrowRight'?1:-1) + tabs.length) % tabs.length;
      tabs[index].focus();
      navigate(items[index][0]);
    }}>
      {items.map(([id,item]) => {
        const Icon = symbols[id];
        return <button key={id} aria-label={item} aria-current={id === active ? 'page' : undefined} onClick={event => {
          if (!motionReduced() && window.innerWidth<=1100) {
            const icon=event.currentTarget.querySelector("svg");
            icon.getAnimations().filter(animation=>animation.id==="tab-bounce").forEach(animation=>animation.cancel());
            icon.animate([{transform:"scale(.8)"},{transform:"translateY(-4px) scale(1.18)",offset:.46},{transform:"scale(.96)",offset:.78},{transform:"scale(1)"}],{id:"tab-bounce",duration:340,easing:"ease-out"});
          }
          navigate(id);
        }}>
          {id === active && <M.span className="nav-focus" layoutId="navigation" transition={{type:'spring',stiffness:420,damping:36}} />}
          <Icon size={20}/><span className="full-label">{item}</span><span className="short-label">{shortLabels[id] || item}</span>
        </button>;
      })}
    </nav>
    <div className="console-tools">
      {views != null && <span title="Portfolio views"><Eye className="nav-art" size={15}/>{views.toLocaleString()}</span>}
      <a href="/resume/Mark_Crysler_Baddo_RESUME.pdf?v=20261219-onepage" download aria-label="Download resume" title="Download resume"><FileDown className="nav-art" size={20}/></a>
      {started && <MotionToggle enabled={tiltEnabled} setEnabled={setTiltEnabled}/>}
      <VolumeControl audio={audio}/>
      {toggle}
      <button aria-label="About Mark Crysler Baddo" onClick={() => navigate('about')}><img className="nav-art" src="/Portfolio/profile.jpg" alt="" /></button>
      <time>{now.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})}</time>
    </div>
  </header>;
}

const editions = {
  'STIRAMS Web': 'Web', 'STIRAMS WPF': 'Kiosk',
  'Chrono Desktop': 'PC', 'Chrono Android': 'Android',
};

const AmbientLines = memo(function AmbientLines({ project }) {
  const compact = matchMedia('(any-pointer:coarse)').matches;
  const lines = Array.from({length: compact ? 10 : 28}, (_, line) => {
    const i = compact ? line*3 : line;
    const y = 420 + i * 5;
    const phase = project.id * .71;
    if (project.title.startsWith('Chrono')) {
      return <ellipse key={i} cx="1030" cy="450" rx={320+i*12} ry={160+i*7} transform={`rotate(${i*.75-36} 1030 450)`} />;
    }
    if (['Ryoshu','Musikk','SeismicWatch','Neural Lens','STITimer'].includes(project.title)) {
      const points = Array.from({length:181}, (_, n) => {
        const amplitude = Math.sin(n*.085+phase)**8 * (100+i*2);
        return [n*8, Math.round(y+amplitude*Math.sin(n*.75+i*.07))];
      });
      return <polyline points={points.join(' ')} key={i}/>;
    }
    const height = Math.cos(phase)*160;
    return <path key={i} d={`M -80 ${y-80} C 510 ${500-i*6+height},710 ${790+i*5-height},1560 ${130+i*10}`} />;
  });
  return <svg viewBox="0 0 1440 760" preserveAspectRatio="none">{lines}</svg>;
});

// Measure whole words with the loaded display face, including its letter spacing.
function ProjectTitle({title}) {
  const heading=useRef(null);
  useLayoutEffect(()=>{
    const node=heading.current;
    let lastWidth;
    function fit() {
      node.style.removeProperty('font-size');
      const widest=Math.max(...Array.from(node.children,word=>word.offsetWidth));
      if (widest>node.clientWidth-4 && node.clientWidth>4) {
        const size=parseFloat(getComputedStyle(node).fontSize);
        node.style.fontSize=Math.floor(size*(node.clientWidth-4)/widest)+'px';
      }
    }
    const observer=new ResizeObserver(([entry])=>{
      if (lastWidth!==entry.contentRect.width) {
        lastWidth=entry.contentRect.width;
        fit();
      }
    });
    observer.observe(node);
    fit();
    document.fonts.addEventListener('loadingdone',fit);
    return ()=>{
      observer.disconnect();
      document.fonts.removeEventListener('loadingdone',fit);
    };
  },[title]);
  return <h2 ref={heading} className={title.length>18?'long-title':''}>
    {title.split(' ').flatMap((word,i)=>[i?' ':'',<span key={i}>{word}</span>])}
  </h2>;
}

export default function ProjectConsole({ tiltEnabled, play, projects, artwork, open, filter, setFilter, order, setOrder, id, setId }) {
  const [moduleIndex, setModule] = useState(null);
  const [grid, setGrid] = useState(false);
  const rail = useRef(null);
  // Avoid animating the offscreen part of the project library during a swipe.
  useEffect(()=>{
    const row=rail.current;
    if (!tiltEnabled || !('IntersectionObserver' in window)) return;
    const observer=new IntersectionObserver(entries=>{
      for (const entry of entries) entry.target.toggleAttribute('data-off-rail',!entry.isIntersecting);
    },grid
      ? {root:row.closest('.screen'),rootMargin:'90px 0px'}
      : {root:row,rootMargin:'0px 90px'});
    for (const tile of row.children) observer.observe(tile);
    return ()=>observer.disconnect();
  },[grid,tiltEnabled,filter,order]);

  const index = Math.max(0, projects.findIndex(p => p.id === id));
  const project = projects[index];
  const [accent, glow, start] = themes[project.title] || ['#67a9ff','#4956e2',0];
  const assets = project.screenshots;
  const position = moduleIndex?.project === project.id ? moduleIndex.index : start;
  // Warm only adjacent captures after selection settles, never during a fast scrub.
  useEffect(()=>{
    if (grid || navigator.connection?.saveData) return;
    const timer=setTimeout(()=>{
      const adjacent = [-1,1].map(step=>assets[(position+step+assets.length)%assets.length]);
      for (const step of [-1,1]) {
        const neighbor=projects[(index+step+projects.length)%projects.length];
        const first=themes[neighbor.title]?.[2] ?? 0;
        adjacent.push(neighbor.screenshots[first]);
      }
      for (const src of new Set(adjacent)) {
        if(!src || src===assets[position]) continue;
        const image=new Image();
        image.fetchPriority='low';
        image.src=moduleImage(src);
      }
    },180);
    return ()=>clearTimeout(timer);
  },[assets,position,grid,index,projects]);
  const phones=project.type==='Mobile';
  const model=defaultDevice(project);
  const paired=!phones && assets.length>1;
  const selection=moduleIndex?.project===project.id ? moduleIndex : null;
  const turn=selection?.turn ?? 0;
  const direction = useRef(1);
  const preview = (index,delta,automatic=false) => {
    direction.current=delta;
    if (!automatic) play('select');
    setModule({ project: project.id, index, turn:turn+delta, previous:position });
  };
  const hover = e => { if (e.pointerType === 'mouse') play('hover'); };
  const wrap = i => (i + assets.length) % assets.length;
  const label = i => findProjectMedia(project,assets[i])?.title || 'Module '+(i+1);
  function choose(p,delta=Math.sign(projects.indexOf(p)-index)) {
    direction.current=delta;
    play('select');
    setId(p.id);
    setModule(null);
    setGrid(false);
  }
  useEffect(() => {
    if (grid) return;
    const list = rail.current;
    const tile = list.children[index];
    if (!tile) return;
    const adjust = () => {
      const left = tile.offsetLeft-12;
      const right = tile.offsetLeft+tile.offsetWidth+12-list.clientWidth;
      const x = Math.max(right,Math.min(left,list.scrollLeft));
      list.scrollTo({left:x,behavior: Math.abs(x-list.scrollLeft)>list.clientWidth || motionReduced() ? 'instant' : 'smooth'});
    };
    adjust();
    window.addEventListener('resize', adjust);
    return () => window.removeEventListener('resize', adjust);
  }, [index, filter, grid, order]);
  function step(delta) { choose(projects[(index + delta + projects.length) % projects.length],delta); }
  const wheelStep = useEffectEvent(delta => step(delta));
  const feature = useRef(null);
  const previewArea=useRef(null);
  const reduced=useMotionPreference();
  useIdleRotation(previewArea,reduced || grid || assets.length<2,()=>{
    preview(wrap(position+1),1,true);
  },{interval:6000,resetKey:project.id});
  // Keep buttons mounted so focus and pointer capture survive every change.
  useLayoutEffect(()=>{
    const root=feature.current;
    if (!root || motionReduced()) return;
    const animation=root.querySelector('.device-stage').animate([
      {transform:'translateX('+direction.current*6+'%)',opacity:.84},
      {transform:'translateX(0)',opacity:1}
    ],{duration:290,easing:'cubic-bezier(.16,.78,.25,1)'});
    return ()=>animation.cancel();
  },[project.id,grid]);
  useLayoutEffect(()=>{
    if (!feature.current || motionReduced()) return;
    const animation=feature.current.querySelector('.console-copy').animate([
      {transform:'translateX('+direction.current*26+'px)',opacity:.4},
      {transform:'translateX(0)',opacity:1}
    ],{duration:240,easing:'ease-out'});
    return ()=>animation.cancel();
  },[project.id,grid]);
  const phoneSwipe=usePhoneOrbit(delta=>preview(wrap(position+delta),delta));
  const pairSwipe=useSlideDrag(
    node=>node.clientWidth,
    (node,width,dx)=>{
      if (!motionReduced()) node.style.translate=Math.max(-6,Math.min(6,dx/width*22))+'%';
    },
    (node,_,delta)=>{
      node.style.translate='';
      if (delta) preview(wrap(position+delta),delta);
    },
    {touchTaps:true,carousel:true}
  );
  const swipe = useSlideDrag(
    node => node.clientWidth,
    (node,width,dx) => {
      if (!motionReduced())
        node.style.translate = Math.max(-width*.12,Math.min(width*.12,dx*.45))+'px';
    },
    (node,_,delta) => {
      node.style.translate = '';
      if (delta) step(delta);
    },
    {touchTaps:true,carousel:true}
  );
  const scrub = useSlideDrag(
    node => node.scrollLeft,
    (node,left,dx) => {node.scrollLeft = left-dx;},
    () => {}
  );
  // One horizontal trackpad gesture selects one project. Leave vertical pans alone.
  useEffect(() => {
    const node = feature.current;
    if (!node) return;
    let last = -Infinity;
    let total = 0;
    let fired = false;
    function wheel(e) {
      const dx = e.shiftKey && !e.deltaX ? e.deltaY : e.deltaX;
      if (e.ctrlKey || !dx || (!e.shiftKey && Math.abs(dx)<=Math.abs(e.deltaY))) return;
      e.preventDefault();
      if (e.timeStamp-last>140 || Math.sign(dx)!==Math.sign(total)) {
        total = 0;
        fired = false;
      }
      last = e.timeStamp;
      total += dx*(e.deltaMode ? 24 : 1);
      if (!fired && Math.abs(total)>=24) {
        fired = true;
        wheelStep(Math.sign(total));
      }
    }
    node.addEventListener('wheel',wheel,{passive:false});
    return () => node.removeEventListener('wheel',wheel);
  },[grid]);
  return <section id="projects" className="console-home" data-title={project.title} style={{'--tone':accent,'--glow':glow}}>
    <div className="console-sky" aria-hidden="true">
      <AmbientLines project={project} />
    </div>
    <div className="library-head">
      <h1>Projects <ProjectCount className="library-count" current={grid?null:index+1} total={projects.length}/></h1>
      <ProjectFilter value={filter} onChange={value=>{
        play('select');setFilter(value);setId(null);setModule(null);
      }}/>
      <button className="library-order" disabled={filter==='featured'} title={filter==='featured' ? 'Featured projects use a fixed order' : 'Change project order'} onClick={() => setOrder(order === 'newest' ? 'oldest':'newest')}><ArrowDownUp size={15}/>{order === 'newest' ? 'Newest':'Oldest'}</button>
      <button aria-label="Project grid" aria-pressed={grid} onClick={() => setGrid(!grid)}>{grid ? <X size={18}/> : <LayoutGrid size={18}/>}</button>
    </div>
    <div className={grid ? 'game-grid' : 'rail-frame'}>
      {!grid && <button aria-label="Previous project" disabled={projects.length===1} onClick={() => step(-1)}><ChevronLeft/></button>}
      <div ref={rail} className="game-rail" data-motion={tiltEnabled} {...(!grid && scrub)}
        onPointerDown={e=>{if (!grid && e.pointerType==='mouse') scrub.onPointerDown(e);}} onKeyDown={e=>{
        if (['ArrowLeft','ArrowRight'].includes(e.key)) {
          e.preventDefault();
          const i=(Array.from(rail.current.children).indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)+projects.length)%projects.length;
          if(!grid) choose(projects[i]);
          rail.current.children[i].focus({preventScroll:!grid});
        }
      }}>
        {projects.map((p,i) => <button {...tiltProps(7)} key={p.id} aria-label={p.title} title={p.title} onPointerEnter={hover}
          aria-pressed={index===i} onClick={() => !grid && index===i ? open(project,position) : choose(p)}>
          <span className="project-key">
            <img draggable="false" decoding="async" src={artwork(p)} alt="" />
            <small className="project-year">{p.stats.year}</small>
            {editions[p.title] && <small>{editions[p.title]}</small>}
          </span>
          {grid && <span>{p.title}</span>}
        </button>)}
      </div>
      {!grid && <button aria-label="Next project" disabled={projects.length===1} onClick={() => step(1)}><ChevronRight/></button>}
    </div>
    {!grid && <div ref={feature} className="console-feature" {...swipe}
      onPointerDown={e=>{if (!e.target.closest('[data-orbit=true]')) swipe.onPointerDown(e);}}>
      <div className="console-copy">
        <div className="console-meta"><b>{project.type}</b> {project.stats.year} <i/> {project.status}</div>
        <ProjectTitle title={project.title}/>
        <h3>{project.subtitle}</h3>
        <p>{project.desc}</p>
        <div className="build-stack">{project.tech.slice(0,3).map(name=><Technology key={name} name={name}/>)}</div>
        <button className="launch" onPointerEnter={hover} onClick={()=>open(project,position)}>View project <ArrowRight size={20}/></button>
      </div>
      <div ref={previewArea} className="console-preview">
        <div key={project.id} className={phones?'device-stage phones':paired?'device-stage paired':'device-stage monitor'}
          data-orbit={phones || paired} data-animate={phones && !motionReduced()} {...(phones ? phoneSwipe : paired && pairSwipe)}>
          {(phones?[-1,0,1]:paired?[0,1]:[0]).map(slot=>{
            // Keep the nodes stationary in the DOM and recycle the screen passing behind.
            const delta=phones ? ((slot-turn+1)%3+3)%3-1 : paired ? (slot+Math.abs(turn))%2 : 0;
            const rear=selection?.previous ?? wrap(position+1);
            const i=paired && delta ? rear : wrap(position+delta);
            const step=delta || 1;
            return <button {...tiltProps(12)} key={slot} onPointerEnter={hover} className={'device slot'+delta}
              style={phones ? {'--angle':(slot-turn)*120+'deg','--lean':delta*6+'deg'} : undefined}
              data-swap={paired && selection && !motionReduced() ? (delta?'out':'in') : undefined}
              data-front={delta===0} aria-label={paired ? 'Swap previews, '+label(i)+(delta?' behind':' in front') : phones ? (delta?'Preview '+label(i):'Next preview, currently '+label(i)) : 'Open '+label(i)}
              onClick={()=>{
                if (paired) preview(rear,rear===wrap(position+1)?1:-1);
                else if (phones) preview(wrap(position+step),step);
                else open(project,i);
              }}>
              <Hardware model={model}><ModuleImage key={assets[i]} decoding="async" fetchPriority={delta ? "auto" : "high"} alt={label(i)} asset={assets[i]} placeholder={artwork(project)} draggable="false" /></Hardware>
            </button>;
          })}
        </div>
        <div className="preview-steps">
          <button aria-label="Previous preview" onClick={()=>preview(wrap(position-1),-1)}><ChevronLeft size={18}/></button>
          <button onClick={()=>open(project,position)}><ProjectCount current={position+1} total={assets.length}/> {label(position)}</button>
          <button aria-label="Next preview" onClick={()=>preview(wrap(position+1),1)}><ChevronRight size={18}/></button>
        </div>
      </div>
    </div>}
  </section>;
}
