import { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Gamepad2, LayoutGrid, User, Zap, Briefcase, Trophy, GraduationCap, Mail, X, FileDown, ArrowDownUp, SlidersHorizontal, Eye, Volume2, VolumeX } from 'lucide-react';
import { findProjectMedia } from '../utils/projectMedia';
import { motion as M } from 'motion/react';
import './console.css';

import { themes } from '../data/projectThemes';

const shortLabels = { 'work-experience':'Work', certificates:'Certs', education:'School' };
const symbols = {projects:Gamepad2,about:User,skills:Zap,'work-experience':Briefcase,certificates:Trophy,education:GraduationCap,contact:Mail};

export function ConsoleNav({ items, active, navigate, toggle, views, muted, toggleMute, blocked }) {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 10000);
    return () => clearInterval(timer);
  }, []);
  return <header className="console-bar" inert={blocked}>
    <button className="console-brand" onClick={() => navigate('projects')}><span>Kuraisler</span></button>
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
        return <button key={id} aria-label={item} aria-current={id === active ? 'page' : undefined} onClick={() => navigate(id)}>
          {id === active && <M.span className="nav-focus" layoutId="navigation" transition={{type:'spring',stiffness:420,damping:36}} />}
          <Icon size={20}/><span className="full-label">{item}</span><span className="short-label">{shortLabels[id] || item}</span>
        </button>;
      })}
    </nav>
    <div className="console-tools">
      {views != null && <span title="Portfolio views"><Eye size={15}/>{views.toLocaleString()}</span>}
      <a href="/resume/Mark_Crysler_Baddo_RESUME.pdf?v=20261104-profile" download aria-label="Download resume" title="Download resume"><FileDown size={20}/></a>
      <button className="sound-toggle" aria-label={muted ? 'Enable sounds' : 'Mute sounds'}
        title={muted ? 'Enable sounds' : 'Mute sounds'} onClick={toggleMute}>
        {muted ? <VolumeX size={20}/> : <Volume2 size={20}/>}
      </button>
      {toggle}
      <button aria-label="About Mark Crysler Baddo" onClick={() => navigate('about')}><img src="/Portfolio/profile.jpg" alt="" /></button>
      <time>{now.toLocaleTimeString([], {hour:'numeric', minute:'2-digit'})}</time>
    </div>
  </header>;
}

const editions = {
  'STIRAMS Web': 'Web', 'STIRAMS WPF': 'Kiosk',
  'Chrono Desktop': 'PC', 'Chrono Android': 'Android',
};

function AmbientLines({ project }) {
  const lines = Array.from({length: 28}, (_, i) => {
    const y = 420 + i * 5;
    const phase = project.id * .71;
    if (project.title.startsWith('Chrono')) {
      return <ellipse key={i} cx="1030" cy="450" rx={320+i*12} ry={160+i*7} transform={`rotate(${i*.75-36} 1030 450)`} />;
    }
    if (['Ryoshu','Musikk','SeismicWatch','Neural Lens','STITimer'].includes(project.title)) {
      const points = Array.from({length:181}, (_, n) => {
        const amplitude = Math.sin(n*.085+phase)**8 * (100+i*2);
        return [n*8, y+amplitude*Math.sin(n*.75+i*.07)];
      });
      return <polyline points={points.join(' ')} key={i}/>;
    }
    const height = Math.cos(phase)*160;
    return <path key={i} d={`M -80 ${y-80} C 510 ${500-i*6+height},710 ${790+i*5-height},1560 ${130+i*10}`} />;
  });
  return <svg viewBox="0 0 1440 760" preserveAspectRatio="none">{lines}</svg>;
}

const categories = ['All','Featured','Mobile','Websites','IoT','Windows Forms','Game','Desktop'];
export default function ProjectConsole({ play, projects, artwork, open, filter, setFilter, order, setOrder, id, setId }) {
  const [moduleIndex, setModule] = useState(null);
  const [grid, setGrid] = useState(false);
  const rail = useRef(null);
  const index = Math.max(0, projects.findIndex(p => p.id === id));
  const project = projects[index];
  const [accent, glow, start] = themes[project.title] || ['#67a9ff','#4956e2',0];
  const assets = project.screenshots;
  const position = moduleIndex?.project === project.id ? moduleIndex.index : start;
  const preview = index => {
    play('select');
    setModule({ project: project.id, index });
  };
  const hover = e => { if (e.pointerType === 'mouse') play('hover'); };
  const wrap = i => (i + assets.length) % assets.length;
  const label = i => findProjectMedia(project,assets[i])?.title || 'Module '+(i+1);
  function choose(p) {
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
      const x = list.children[Math.max(0, index - 1)].offsetLeft - 10;
      list.scrollTo({left: x, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
    };
    adjust();
    window.addEventListener('resize', adjust);
    return () => window.removeEventListener('resize', adjust);
  }, [index, filter, grid, order]);
  function step(delta) { choose(projects[(index + delta + projects.length) % projects.length]); }
  return <section id="projects" className="console-home" data-title={project.title} style={{'--tone':accent,'--glow':glow}}>
    <div key={project.id} className="console-sky" aria-hidden="true">
      <AmbientLines project={project} />
    </div>
    <div className="library-head">
      <h1>Projects <span>{projects.length}</span></h1>
      <label><SlidersHorizontal size={15}/><select aria-label="Project category" value={filter} onChange={e => {play('select');setFilter(e.target.value);setId(null);setModule(null);}}>
        {categories.map(c => <option key={c} value={['All','Featured'].includes(c)?c.toLowerCase():c}>{c}</option>)}
      </select></label>
      {filter !== 'featured' && <button onClick={() => setOrder(order === 'newest' ? 'oldest':'newest')}><ArrowDownUp size={15}/>{order === 'newest' ? 'Newest':'Oldest'}</button>}
      <button aria-label="Project grid" aria-pressed={grid} onClick={() => setGrid(!grid)}>{grid ? <X size={18}/> : <LayoutGrid size={18}/>}</button>
    </div>
    <div className={grid ? 'game-grid' : 'rail-frame'}>
      {!grid && <button aria-label="Previous project" disabled={projects.length===1} onClick={() => step(-1)}><ChevronLeft/></button>}
      <div ref={rail} className="game-rail" onKeyDown={e=>{
        if (['ArrowLeft','ArrowRight'].includes(e.key)) {
          e.preventDefault();
          const i=(Array.from(rail.current.children).indexOf(e.target)+(e.key==='ArrowLeft'?-1:1)+projects.length)%projects.length;
          if(!grid) choose(projects[i]);
          rail.current.children[i].focus({preventScroll:!grid});
        }
      }}>
        {projects.map((p,i) => <button key={p.id} aria-label={p.title} title={p.title} onPointerEnter={hover}
          aria-pressed={index===i} onClick={() => !grid && index===i ? open(project,position) : choose(p)}>
          <img src={artwork(p)} alt="" />
          {editions[p.title] && <small>{editions[p.title]}</small>}
          {grid && <span>{p.title}</span>}
        </button>)}
      </div>
      {!grid && <button aria-label="Next project" disabled={projects.length===1} onClick={() => step(1)}><ChevronRight/></button>}
    </div>
    {!grid && <div key={project.id} className="console-feature">
      <div className="console-copy">
        <div className="console-meta"><b>{project.type}</b> {project.stats.year} <i/> {project.status}</div>
        <h2 className={project.title.length>18?'long-title':''}>{project.title}</h2>
        <h3>{project.subtitle}</h3>
        <p>{project.desc}</p>
        <button className="launch" onPointerEnter={hover} onClick={()=>open(project,position)}>View project <ArrowRight size={20}/></button>
      </div>
      <div className="console-preview">
        <div className={project.type==='Mobile'?'device-stage phones':'device-stage monitor'}>
          {(project.type==='Mobile'?[-1,0,1]:[0]).map(delta=>{
            const i=project.title === 'Hearth' && !position && delta
              ? (delta === -1 ? 1 : 8) : wrap(position+delta);
            return <button key={i} onPointerEnter={hover} className={'device slot'+delta} aria-label={delta?'Preview '+label(i):'Open '+label(i)}
              onClick={()=>delta?preview(i):open(project,i)}>
              <img alt={label(i)} src={assets[i]} draggable="false" />
            </button>;
          })}
        </div>
        <div className="preview-steps">
          <button aria-label="Previous preview" onClick={()=>preview(wrap(position-1))}><ChevronLeft size={18}/></button>
          <button onClick={()=>open(project,position)}><span>{position+1} / {assets.length}</span> {label(position)}</button>
          <button aria-label="Next preview" onClick={()=>preview(wrap(position+1))}><ChevronRight size={18}/></button>
        </div>
      </div>
    </div>}
  </section>;
}
