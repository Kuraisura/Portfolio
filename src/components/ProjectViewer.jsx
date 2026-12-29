import usePairSwipe from './usePairSwipe';
import useIdleRotation from './useIdleRotation';
import Technology from './Technology';
import usePhoneOrbit from './usePhoneOrbit';
import Hardware from './Hardware';
import { defaultDevice, captureKey } from '../utils/deviceModel';
import { motionReduced, useMotionPreference } from '../utils/motionPreference';
import useWindowMotion from './useWindowMotion';
import { motion as M } from 'motion/react';
import { lazy, Suspense, useLayoutEffect, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Code2, Film, Images, X } from 'lucide-react';
import { tiltProps } from '../utils/tilt';
import ModuleStack from './ModuleStack';
import ProjectDetails from './ProjectDetails';
import ProjectMediaCaption from './ProjectMediaCaption';
import { findProjectMedia, moduleImage } from '../utils/projectMedia';
import { themes } from '../data/projectThemes';
import './viewer.css';

// The two full HTML previews are only needed when a visitor opens Funnels.
const FunnelPage = lazy(() => import('./FunnelPage'));

export default function ProjectViewer({ project, artwork, index, setIndex, full, expand, close, themeToggle, player, play }) {
  const [tab, setTab] = useState('screenshots');
  const [device,setDevice] = useState(()=>defaultDevice(project));
  const [front,setFront] = useState(null);
  const count=Math.min(project.type==='Mobile'?3:2,project.screenshots.length);
  const phones=project.type==='Mobile' && count===3;
  const paired=project.type!=='Mobile' && count===2;
  // Keep full turns so crossing the last preview never reverses the animation.
  const turn=front ?? 0;
  const selected=count ? ((turn%count)+count)%count : 0;
  const art=useRef(null);
  const reduced=useMotionPreference();
  function rotate(direction,automatic=false) {
    setFront(previous=>(previous ?? 0)+direction);
    if (!automatic) play('select');
  }
  // Slide gestures report navigation steps, opposite to the finger's travel.
  const followSwipe=step=>rotate(-step);
  const swipe=usePhoneOrbit(step=>rotate(step));
  const pairSwipe=usePairSwipe(followSwipe);
  useIdleRotation(art,reduced || tab!=='details' || !(phones || paired),
    ()=>rotate(1,true),{interval:6000,resetKey:project.id});
  const stack = useRef(null);
  const carousel = useRef(null);
  const viewer = useRef(null);
  const windowMotion = useWindowMotion('.game-rail button[aria-pressed=true]',viewer);
  useEffect(()=>{
    const root=viewer.current;
    const header=root.querySelector('.hub-header');
    const observer=new ResizeObserver(()=>root.style.setProperty('--bar-height',header.offsetHeight+'px'));
    observer.observe(header);
    return ()=>observer.disconnect();
  },[]);
  const savedImage = useRef(index);
  const [tone,glow] = themes[project.title] || ['#8bc8ff','#524bcb'];
  const assets = tab === 'showcase' ? project.showcase : project.screenshots;
  const archive = project.captures && tab === 'showcase';
  const study = project.captures && tab === 'screenshots' && project.modules[index];
  const savedDevice = useRef(device);
  const tabs = [['screenshots',project.captures?'Cases':'Modules',<Images size={16}/>],['details','Details',<Code2 size={16}/>]];
  if (project.slug==='ghl') tabs.splice(1,0,['funnels','Funnels',null]);
  if (project.showcase?.length) tabs.push(project.captures
    ? ['showcase','Examples',<Images size={16}/>]
    : ['showcase','Showcase',<Film size={16}/>]);

  function changeTab(next, start = 0) {
    if (tab === next) return;
    if (tab === 'screenshots') savedImage.current = index;
    setFront(null);
    if (project.captures && next === 'showcase') {
      savedDevice.current = device;
      setDevice('original');
    } else if (archive) setDevice(savedDevice.current);
    setIndex(next === 'showcase' ? start : savedImage.current);
    setTab(next);
    play('select');
    viewer.current.scrollTop = 0;
  }

  useEffect(() => {
    const tile = viewer.current.querySelector('.filmstrip [aria-pressed=true]');
    if (!tile) return;
    const strip = tile.parentElement;
    strip.scrollTo({left:tile.offsetLeft - (strip.clientWidth - tile.offsetWidth)/2,
      behavior:motionReduced() ? 'instant' : 'smooth'});
  }, [index,tab,full]);

  useEffect(() => {
    const node = viewer.current;
    node.scrollTop = 0;
    const focus = node.querySelector('.module-scroll') || node.querySelector('.detail-reader');
    focus?.focus({preventScroll:true});
  }, [full]);

  const lastMode=useRef(full);
  useLayoutEffect(()=>{
    if (lastMode.current===full) return;
    lastMode.current=full;
    if(motionReduced()) return;
    const root=viewer.current;
    const layer=root.querySelector('.hub-preview');
    if(!layer) return;
    const timing={duration:360,easing:'cubic-bezier(.17,.8,.25,1)'};
    const animations=[layer.animate([
      {transform:full?'scale(.86)':'translateY(-12px) scale(1.08)',opacity:.55},
      {transform:'none',opacity:1}
    ],timing)];
    if(!full) root.querySelectorAll('.hub-toolbar,.hub-info,.filmstrip').forEach(el=>{
      animations.push(el.animate([{transform:'translateY(14px)',opacity:0},{transform:'none',opacity:1}],timing));
    });
    return ()=>animations.forEach(a=>a.cancel());
  },[full]);

  function back() {
    if (full) expand(false);
    else if (tab !== 'screenshots') changeTab('screenshots');
    else close();
  }

  return <M.div {...windowMotion} className={'project-hub' + (full ? ' expanded-view' : '')}
    style={{...windowMotion.style,'--tone':tone,'--glow':glow}} role="dialog" aria-modal="true" aria-labelledby="project-modal-title">
    <div className="hub-shell">
      <header className="hub-header">
        <button className="hub-round" data-back aria-label={full?'Exit fullscreen':'Back'} onClick={back}><ArrowLeft/></button>
        <img className="hub-icon" src={artwork} alt=""/>
        <div className="hub-title">
          <span>{project.type} · {project.stats.year}</span>
          <h2 id="project-modal-title">{project.title}</h2>
        </div>
        {themeToggle}
        <button className="hub-round" aria-label="Close project details" onClick={close}><X/></button>
      </header>
      {!full && <div className="hub-toolbar">
        <div className="hub-tabs">
          {tabs.map(([key,text,icon])=><button key={key} aria-pressed={tab===key} onClick={()=>changeTab(key)}>
            {icon}{text}
          </button>)}
        </div>
        <div className="hub-links">
          {project.website && <a href={project.website} target="_blank" rel="noopener noreferrer">Website <ArrowUpRight size={16}/></a>}
          {project.link && <a href={project.link} target="_blank" rel="noopener noreferrer">Repository <ArrowUpRight size={16}/></a>}
        </div>
      </div>}
      {tab === 'funnels' ? (
        <Suspense fallback={<p role="status">Loading funnel previews…</p>}>
          <FunnelPage initial={project.modules[index]?.demo}/>
        </Suspense>
      ) : tab === 'details' ? (
        <div className="detail-reader" tabIndex={0} role="region" aria-label="Project details">
          <div className="case-cover">
            <div className="case-intro">
              <span>{project.stats.platform} · {project.stats.year}</span>
              <h3>{project.subtitle}</h3>
              <p>{project.desc}</p>
              <button className="overview-image" onClick={()=>{
                if (paired || phones) savedImage.current=(index+selected)%project.screenshots.length;
                changeTab('screenshots');
              }}>
                <Images size={18}/> Browse {project.screenshots.length} modules <ArrowUpRight size={17}/>
              </button>
            </div>
            <div ref={art} className={'case-art '+(project.type==='Mobile'?'handheld':'wide')}
              data-orbit={phones} data-animate={phones && !motionReduced()} {...(phones ? swipe : paired && pairSwipe)}>
              {Array.from({length:count},(_,offset)=>{
                const i=(index+offset)%project.screenshots.length;
                const src=project.screenshots[i];
                const label=findProjectMedia(project,src)?.title || 'module '+(i+1);
                const active=offset===selected;
                const previousPhone=phones && (offset-selected+3)%3===2;
                return <button key={src} {...tiltProps(12)}
                  style={phones ? {'--angle':(offset-turn)*120+'deg'} :
                    paired ? {'--pair-turn':(turn+offset)*180+'deg'} : undefined}
                  data-front={active} data-swap={paired && front!==null && !motionReduced() ? (active?'in':'out'):undefined}
                  aria-label={phones ? (active?'Next preview, currently '+label:'Bring '+label+' to front') :
                    paired ? 'Swap previews, '+label+(active?' in front':' behind') : 'Open '+label}
                  onClick={()=>{
                    if (phones || paired) {
                      rotate(previousPhone ? -1 : 1);
                      return;
                    }
                    savedImage.current=i;
                    changeTab('screenshots');
                  }}>
                  <Hardware model={defaultDevice(project)}><img draggable={false} src={moduleImage(src)} decoding="async" alt=""/></Hardware>
                </button>;
              })}
            </div>
          </div>
          <nav className="case-nav" aria-label="Project chapters">
            {['Overview',...(project.contributions ? ['My Contributions'] : []),'Features','Implementation','Technology','Scope'].map((title,i)=>
              <button key={title} onClick={()=>{
                const section=viewer.current.querySelectorAll('[data-chapter]')[i];
                section.focus({preventScroll:true});
                section.scrollIntoView({block:'start',behavior:motionReduced()?'instant':'smooth'});
              }}><span aria-hidden="true">0{i+1}</span>{title}</button>)}
          </nav>
          <ProjectDetails project={project}/>
        </div>
      ) : (
        <div ref={carousel} className="hub-content" key={tab}>
          <div className="hub-preview">
            <ModuleStack carousel={carousel} artwork={artwork} ref={stack} device={device} setDevice={setDevice} key={tab+String(full)} project={project} assets={assets} initial={index}
              onChange={setIndex} videoPlayer={player} onExpand={full?undefined:()=>expand(true)}/>
          </div>
          {!full && <aside className="hub-info">
            <div className="hub-caption" key={assets[index]} aria-live="polite">
              <div className="module-progress" aria-hidden="true"><i style={{width:((index+1)/assets.length*100)+'%'}}/></div>
              <small>{archive?'Reconstructed example':tab==='showcase'?'Showcase':study?'Case study':'Module'} {String(index+1).padStart(2,'0')} / {String(assets.length).padStart(2,'0')}</small>
              {study && ['registration','inquiry'].includes(study.demo) &&
                <button className="launch-funnel" onClick={()=>changeTab('funnels')}>Explore {study.title} <ArrowUpRight size={17}/></button>}
              <ProjectMediaCaption project={project} asset={assets[index]} />
              {study && <section className="case-evidence" aria-label="Related examples">
                <small>Related examples · {study.evidence.length}</small>
                <div>{study.evidence.map(item=><button key={item.asset}
                  onClick={()=>changeTab('showcase',project.showcase.indexOf(item.asset))}>
                  <img src={item.asset} alt="" loading="lazy"/>
                  <span>{item.title}</span><ArrowUpRight size={16}/>
                </button>)}</div>
              </section>}
            </div>
            {study ? <div className="case-notes">
              <small>{study.status}</small>
              <p>{study.result}</p>
            </div> : <div className="module-context">
              <div className="hub-kicker"><i/>{project.status}</div>
              <div className="hub-tech">{project.tech.slice(0,5).map(t=><Technology key={t} name={t}/>)}</div>
              <h3>{archive?'Workflow examples':project.subtitle}</h3>
              <p>{archive?'These diagrams illustrate the workflow guides without exposing original account screens.':project.desc}</p>
              <time>{project.date}</time>
            </div>}
          </aside>}
          {!full && <div className="filmstrip" aria-label="Module previews">
            {assets.map((src,i)=>{
              const item=findProjectMedia(project,src);
              return <button {...tiltProps(8)} key={src} aria-pressed={i===index} aria-label={item?.title || 'Module '+(i+1)}
                onClick={()=>{stack.current?.go(i);play('select');}}>
                <img alt="" loading="lazy" decoding="async" fetchPriority="low" src={moduleImage(item?.[captureKey(device)] || item?.poster || (tab==='showcase'?artwork:src),true)}/>
                <span>{String(i+1).padStart(2,'0')}</span>
                <strong>{item?.title || 'Module '+(i+1)}</strong>
              </button>;
            })}
          </div>}
        </div>
      )}
    </div>
  </M.div>;
}
