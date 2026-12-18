import { useState } from 'react';
import { AnimatePresence, motion as M, useIsPresent, useReducedMotion } from 'motion/react';
import { Briefcase, GraduationCap, ArrowUpRight, Zap, ChevronRight } from 'lucide-react';
import { projects } from '../data/projects';
import './screens.css';
import './destinations.css';

import { destinations } from '../data/destinations';

const glide = { duration: .27, ease: [.2,.75,.22,1] };
const spring = { type:'spring', stiffness:410, damping:34 };
const variants = {
  start: direction => ({opacity:0,x:direction * 38,scale:.988}),
  center: {opacity:1,x:0,scale:1,transition:glide},
  end: direction => ({opacity:0,x:direction * -24,scale:.99,transition:{duration:.16}})
};

function Screen({ id, children, direction }) {
  const present = useIsPresent();
  const reduce = useReducedMotion();
  const name = destinations.find(([key]) => key === id)[1];
  return <M.main className="screen" data-screen={id} aria-label={name} inert={!present}
    custom={direction} initial="start" animate="center" exit="end"
    variants={reduce ? {start:{opacity:0},center:{opacity:1},end:{opacity:0}} : variants}
    transition={{duration:.09}}>
    {children}
  </M.main>;
}

export function ScreenStage({ id, blocked, children }) {
  const index = destinations.findIndex(([key]) => key === id);
  const [last, setLast] = useState(index);
  const [direction, setDirection] = useState(1);
  if (last !== index) {
    setDirection(Math.sign(index-last));
    setLast(index);
  }
  return <div className="screen-stage" inert={blocked}>
    <AnimatePresence initial={false} custom={direction}>
      <Screen id={id} key={id} direction={direction}>{children}</Screen>
    </AnimatePresence>
  </div>;
}

const panel = {initial:{opacity:0,y:10},animate:{opacity:1,y:0},transition:glide};

function TechIcon({ item }) {
  const [failed,setFailed] = useState(false);
  return failed ? <strong>{item.name.slice(0,2)}</strong> :
    <img className={item.darkBg ? 'contrast-logo' : ''} src={item.icon} alt="" onError={()=>setFailed(true)}/>;
}

function usesTechnology(project, name) {
  const names = name === 'HTML5 / CSS3' ? ['HTML','CSS'] : [name];
  return project.tech.some(tag => names.some(key => tag === key || tag.startsWith(key+' ') || tag.endsWith(' '+key)));
}

export function SkillsScreen({ categories, skills, onProject }) {
  const [group,setGroup] = useState(categories[0].id);
  const [usedOnly,setUsedOnly] = useState(false);
  const allSkills = skills.filter(item => item.category === group);
  const used = allSkills.filter(item=>projects.some(p=>usesTechnology(p,item.name)));
  const groupSkills = usedOnly && used.length ? used : allSkills;
  const [selection,select] = useState('');
  const current = groupSkills.find(item=>item.name===selection) || groupSkills[0];
  const matches = projects.filter(p => usesTechnology(p,current.name));
  const reduce = useReducedMotion();
  return <section id="skills" className="screen-body">
    <h2><Zap/>Frameworks &amp; Technologies</h2>
    <div className="skill-tabs">
      {categories.map(cat=><button key={cat.id} aria-pressed={group===cat.id} onClick={()=>{setGroup(cat.id);setUsedOnly(false);}}>
        {cat.id === group && <M.span layoutId="skill-pill" transition={spring}/>}{cat.label}
      </button>)}
    </div>
    <div className="skill-summary"><span>{groupSkills.length} technologies</span>
      <button disabled={!used.length} aria-pressed={usedOnly} onClick={()=>setUsedOnly(!usedOnly)}>In projects · {used.length}</button>
    </div>
    <div className="skill-layout">
      <div key={group+usedOnly} className="skill-grid">
        {groupSkills.map((item,i)=><M.button type="button" key={item.name}
          initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{...glide, delay:reduce ? 0 : i*.026}}
          whileHover={{scale:1.04}} whileTap={{scale:.96}} aria-pressed={item===current}
          onClick={()=>select(item.name)}>
          {item===current && <M.span className="focus-frame" layoutId="skill-focus" transition={spring}/>}
          <TechIcon item={item}/>{item.name}
        </M.button>)}
      </div>
      <M.article className="glass-panel skill-panel" key={current.name} {...panel} aria-live="polite">
        <div className="skill-name"><div className="reactor"><TechIcon item={current}/></div><h3>{current.name}</h3></div>
        <p>Used in {matches.length} {matches.length===1?'project':'projects'}</p>
        <div className="project-links">
          {matches.map(p=><button key={p.id} onClick={()=>onProject(p)}>{p.title}<ArrowUpRight size={16}/></button>)}
        </div>
      </M.article>
    </div>
  </section>;
}

function Campus({schools}) {
  const [index,select] = useState(0);
  const item=schools[index];
  return <section className="screen-body" id="education">
    <h2><GraduationCap/>Education</h2>
    <div className="campus" style={{'--sun':(80-index*12)+'%','--sky':(234+index*19)}}>
      <svg viewBox="0 0 1000 340" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#54539a" d="M0 240L145 100 260 209 455 135 580 200 760 81 855 156 1000 72V340H0Z"/>
        <path fill="#30356e" d="M0 190L165 247 343 168 523 268 695 150 824 212 923 143 1000 182V340H0Z"/>
        <path fill="#141e4a" d="M0 270Q270 180 540 288T1000 206V340H0Z"/>
        <g fill="#111936"><path d="M688 289V208H877V289ZM674 204L782 159 891 204ZM775 169V123H780V169ZM780 123L815 133 780 144Z"/>
        {[0,1,2,3,4,5].map(i=><rect key={i} x={706+i*28} y="221" width="11" height="31" fill="#ffc99d"/>)}</g>
      </svg>
      <article key={index} aria-live="polite"><small>{item.year}</small><h3>{item.degree}</h3><h4>{item.school}</h4><p>{item.desc}</p></article>
    </div>
    <div className="timeline-list school-path">{schools.map((school,i)=>
      <button key={school.year} aria-pressed={i===index} onClick={()=>select(i)}>
        <span>{school.year}<small>{school.degree.split(' (')[0]}</small></span>
      </button>)}</div>
  </section>;
}

export function TimelineScreen({ jobs, schools, onProject }) {
  if(schools) return <Campus schools={schools}/>;
  return <Career jobs={jobs} onProject={onProject}/>;
}

function Career({jobs,onProject}) {
  const [index,select] = useState(0);
  const entries = jobs;
  const entry = entries[index];
  return <section id="work-experience" className="screen-body">
    <h2><Briefcase/>Work Experience</h2>
    <div className="timeline-layout">
      <div className="timeline-list">
        {entries.map((item,i)=><M.button key={i} aria-pressed={index===i} onClick={event=>{
            select(i);
            event.currentTarget.scrollIntoView({behavior:'auto', block:'nearest',inline:'center'});
          }}
          initial={{opacity:0,x:-12}} animate={{opacity:1,x:0}} transition={{...glide,delay:.035*i}}
          whileTap={{scale:.98}}>
          {index===i && <M.span className="focus-frame" layoutId="job-focus" transition={spring}/>}
          <span><small>{item.period}</small>{item.company}</span><ChevronRight size={18}/>
        </M.button>)}
      </div>
      <M.article key={index} {...panel} className="glass-panel record" aria-live="polite">
        <small>{entry.period} · {entry.type}</small>
        <h3>{entry.role}</h3>
        <h4>{entry.company}</h4>
        <div className="impact">{entry.metrics.map(([number,label])=><span key={label}><b>{number}</b>{label}</span>)}</div>
        <ul>{entry.bullets.map(text=><li key={text}>{text}</li>)}</ul>
        <div className="project-links">{projects.filter(p=>entry.builds.includes(p.title)).map(p=>
          <button key={p.id} onClick={()=>onProject(p)}>{p.title}<ArrowUpRight size={16}/></button>)}</div>
      </M.article>
    </div>
  </section>;
}
