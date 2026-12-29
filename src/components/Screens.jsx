import SchoolFan from './SchoolFan';
import { lazy, Suspense } from 'react';
import SkillOrb from './SkillOrb';
import { useMotionPreference } from '../utils/motionPreference';
import useSlideDrag from './useSlideDrag';
import { useRef, useState } from 'react';
import { AnimatePresence, motion as M, useIsPresent } from 'motion/react';
import TimelineCylinder from './TimelineCylinder';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { projects } from '../data/projects';
import './screens.css';
import './destinations.css';

import { destinations } from '../data/destinations';

const WorkGallery=lazy(()=>import('./WorkGallery'));
const LabGallery=lazy(()=>import('./LabGallery'));
const glide = { duration: .18, ease: [.2,.75,.22,1] };

export function SectionHeading({ children, actions }) {
  return <header className="section-heading"><h2>{children}</h2>{actions}</header>;
}

function Screen({ id, children }) {
  const present = useIsPresent();
  const reduce = useMotionPreference();
  const name = destinations.find(([key]) => key === id)[1];
  return <M.main className="screen" data-screen={id} aria-label={name} inert={!present}
    initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
    transition={{duration:reduce ? 0 : present ? .16 : .09}}>
    {(id==='about' || id==='contact') && <SectionHeading>{name}</SectionHeading>}
    {children}
  </M.main>;
}

export function ScreenStage({ id, blocked, children }) {
  return <div className="screen-stage" inert={blocked}>
    <AnimatePresence initial={false}>
      <Screen id={id} key={id}>{children}</Screen>
    </AnimatePresence>
  </div>;
}

function TechIcon({ item }) {
  const [failed,setFailed] = useState(false);
  return failed ? <strong>{item.name.slice(0,2)}</strong> :
    <img className={item.darkBg ? 'contrast-logo' : ''} src={item.icon} alt="" onError={()=>setFailed(true)}/>;
}

function usesTechnology(project, name) {
  const names = name === 'HTML5 / CSS3' ? ['HTML','CSS'] : name==='Framer Motion' ? ['Framer Motion','Motion'] : [name];
  return project.tech.some(tag => names.some(key => tag === key || tag.startsWith(key+' ') || tag.endsWith(' '+key)));
}

export function SkillsScreen({ categories, skills, onProject }) {
  const [group,setGroup] = useState('all');
  const [listMode,setListMode]=useState(false);
  const [usedOnly,setUsedOnly] = useState(false);
  const allSkills = group==='all' ? skills : skills.filter(item => item.category === group);
  const used = allSkills.filter(item=>projects.some(p=>usesTechnology(p,item.name)));
  const groupSkills = usedOnly && used.length ? used : allSkills;
  const [selection,select] = useState('');
  const panel=useRef(null);
  function pickSkill(name,reveal=true) {
    select(name);
    if (reveal && matchMedia('(max-width:800px)').matches) requestAnimationFrame(()=>{
      panel.current?.scrollIntoView({behavior:reduce?'instant':'smooth',block:'nearest'});
    });
  }
  const current = groupSkills.find(item=>item.name===selection) || groupSkills[0];
  const matches = projects.filter(p => usesTechnology(p,current.name));
  const reduce = useMotionPreference();
  return <section id="skills" className="screen-body">
    <SectionHeading>Frameworks &amp; Technologies</SectionHeading>
    <div className="skill-tabs">
      {[{id:'all',label:'All'},...categories].map(cat=><button key={cat.id} aria-pressed={group===cat.id} onClick={()=>{setGroup(cat.id);setUsedOnly(false);}}>
        {cat.label}
      </button>)}
    </div>
    <div className="skill-summary"><span>{groupSkills.length} technologies</span>
      <button type="button" onClick={()=>setListMode(!listMode)}>{listMode?'Show globe':'Show list'}</button>
      {used.length<allSkills.length && <button disabled={!used.length} aria-pressed={usedOnly} onClick={()=>setUsedOnly(!usedOnly)}>In projects · {used.length}</button>}
    </div>
    <div className="skill-layout">
      <AnimatePresence initial={false} mode="wait">
      <M.div className="skills-view" key={group+usedOnly+listMode}
        initial={{opacity:0,scale:.96}} animate={{opacity:1,scale:1}}
        exit={{opacity:0,scale:.97,transition:{duration:reduce?0:.13}}}
        transition={{duration:reduce?0:.24,ease:glide.ease}}>
      {listMode ? <div key={group+usedOnly} className="skill-grid">
        {groupSkills.map(item=><button type="button" key={item.name}
          aria-pressed={item===current} onClick={()=>pickSkill(item.name)}>
          <span className="tech-face"><TechIcon item={item}/></span>{item.name}
        </button>)}
      </div> : <SkillOrb key={group+usedOnly} items={groupSkills} current={current} select={pickSkill} renderIcon={item=><TechIcon item={item}/>}/>}
      </M.div>
      </AnimatePresence>
      <M.article ref={panel} className="glass-panel skill-panel" key={current.name} initial={{opacity:reduce ? 1 : 0}} animate={{opacity:1}} transition={glide} aria-live="polite">
        <div className="skill-name"><div className="reactor"><span className="tech-face"><TechIcon key={current.name} item={current}/></span></div><h3>{current.name}</h3></div>
        <p>{matches.length ? 'Used in '+matches.length+(matches.length===1?' project':' projects') : 'No published projects listed for this technology.'}</p>
        <div className="project-links">
          {matches.map(p=><button key={p.id} onClick={()=>onProject(p)}>{p.title}<ArrowUpRight size={16}/></button>)}
        </div>
      </M.article>
    </div>
  </section>;
}

export function TimelineScreen({ jobs, schools, onProject }) {
  const entries=jobs || schools;
  const [preview,setPreview]=useState(null);
  const [index,setIndex]=useState(0);
  const list=useRef(null);
  const reduce=useMotionPreference();
  const count=entries.length;
  const visible=preview ?? index;
  const select = i => {
    const next=(i+count)%count;
    setPreview(null);
    setIndex(next);
    const rail=list.current;
    const tab=rail.children[next];

    if(rail.contains(document.activeElement)) tab.focus({preventScroll:true});
  };
  const drag=useSlideDrag(
    ()=>index,
    (node,origin,dx)=>{
      if (!reduce) node.style.setProperty('--pull',Math.max(-1,Math.min(1,dx/node.clientWidth))*100+'%');
    },
    (node,origin,step)=>{node.style.removeProperty('--pull');select(origin+step);},
    {carousel:true}
  );
  const noun=jobs?'role':'school';
  return <section id={jobs?'work-experience':'education'} className="screen-body journey">
    <SectionHeading actions={
      <div className="journey-controls">
        <button aria-label={'Previous '+noun} onClick={()=>select(index-1)}><ChevronLeft/></button>
        <span aria-live="polite">{visible+1} / {count}</span>
        <button aria-label={'Next '+noun} onClick={()=>select(index+1)}><ChevronRight/></button>
      </div>
    }>{jobs ? 'Work Experience' : 'Education'}</SectionHeading>
    {schools ? <SchoolFan {...{entries,index,select,list}}/> : <TimelineCylinder preview={setPreview} entries={entries} index={index} select={select} list={list}/>}
    <div className="journey-stage" {...drag}>
      {entries.map((entry,i)=>{
        const half=Math.floor(count/2);
        const relative=((i-visible+count+half)%count)-half;
        const transform='translateX(calc('+relative*100+'% + var(--pull, 0%)))';
        return <article key={entry.period || entry.year} className="glass-panel record" inert={i!==visible}
          style={{transform,'--entry-tilt':(-Math.sign(relative)*24)+'deg',zIndex:i===visible?2:1}}>
          <small>{entry.period || entry.year}{jobs && ' · '+entry.type}</small>
          <h3>{entry.role || entry.degree}</h3>
          <h4>{entry.company || entry.school}</h4>
          {jobs ? <>
            <div className="impact">{entry.metrics.map(([number,label])=><span key={label}><b>{number}</b>{label}</span>)}</div>
            <ul>{entry.bullets.map(text=><li key={text}>{text}</li>)}</ul>
            {entry.mark==='grow' && <Suspense fallback={null}><WorkGallery open={onProject}/></Suspense>}
            {entry.mark==='sti' && <Suspense fallback={null}><LabGallery/></Suspense>}
            <div className="project-links">{projects.filter(p=>entry.builds.includes(p.title)).map(p=>
              <button key={p.id} onClick={()=>onProject(p)}>{p.title}<ArrowUpRight size={16}/></button>)}</div>
          </> : <p>{entry.desc}</p>}
        </article>;
      })}
    </div>
  </section>;
}
