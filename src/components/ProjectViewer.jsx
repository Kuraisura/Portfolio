import useWindowMotion from './useWindowMotion';
import { motion as M } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowUpRight, Code2, Film, Images, X } from 'lucide-react';
import { tiltProps } from '../utils/tilt';
import ModuleStack from './ModuleStack';
import ProjectDetails from './ProjectDetails';
import ProjectMediaCaption from './ProjectMediaCaption';
import { findProjectMedia, moduleImage } from '../utils/projectMedia';
import { themes } from '../data/projectThemes';
import './viewer.css';

export default function ProjectViewer({ project, artwork, index, setIndex, full, expand, close, themeToggle, player, play }) {
  const [tab, setTab] = useState('screenshots');
  const [device,setDevice] = useState('original');
  const stack = useRef(null);
  const viewer = useRef(null);
  const windowMotion = useWindowMotion('.game-rail button[aria-pressed=true]');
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
  const tabs = [['screenshots','Modules',<Images size={16}/>],['details','Details',<Code2 size={16}/>]];
  if (project.showcase?.length) tabs.push(['showcase','Showcase',<Film size={16}/>]);

  function changeTab(next) {
    if (tab === next) return;
    if (tab === 'screenshots') savedImage.current = index;
    setIndex(next === 'showcase' ? 0 : savedImage.current);
    setTab(next);
    play('select');
    viewer.current.scrollTop = 0;
  }

  useEffect(() => {
    const tile = viewer.current.querySelector('.filmstrip [aria-pressed=true]');
    if (!tile) return;
    const strip = tile.parentElement;
    strip.scrollTo({left:tile.offsetLeft - (strip.clientWidth - tile.offsetWidth)/2,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }, [index,tab,full]);

  useEffect(() => {
    const node = viewer.current;
    node.scrollTop = 0;
    const focus = node.querySelector('.module-scroll') || node.querySelector('.detail-reader');
    focus?.focus({preventScroll:true});
  }, [full]);

  function back() {
    if (full) expand(false);
    else if (tab !== 'screenshots') changeTab('screenshots');
    else close();
  }

  return <M.div ref={viewer} {...windowMotion} className={'project-hub' + (full ? ' expanded-view' : '')}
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
      {tab === 'details' ? (
        <div className="detail-reader" tabIndex={0} role="region" aria-label="Project details">
          <div className="case-cover">
            <div className="case-intro">
              <span>{project.stats.platform} · {project.stats.year}</span>
              <h3>{project.subtitle}</h3>
              <p>{project.desc}</p>
              <button className="overview-image" onClick={()=>changeTab('screenshots')}>
                <Images size={18}/> Browse {project.screenshots.length} modules <ArrowUpRight size={17}/>
              </button>
            </div>
            <div className={'case-art '+(project.type==='Mobile'?'handheld':'wide')}>
              {Array.from({length:Math.min(project.type==='Mobile'?3:2,project.screenshots.length)},(_,offset)=>{
                const i=(index+offset)%project.screenshots.length;
                const src=project.screenshots[i];
                return <button key={src} {...tiltProps()} aria-label={'Open '+(findProjectMedia(project,src)?.title || 'module '+(i+1))}
                  onClick={()=>{savedImage.current=i;changeTab('screenshots');}}>
                  <img src={moduleImage(src)} decoding="async" alt=""/>
                </button>;
              })}
            </div>
          </div>
          <nav className="case-nav" aria-label="Project chapters">
            {['Overview','Features','Implementation','Technology','Scope'].map((title,i)=>
              <button key={title} onClick={()=>{
                const section=viewer.current.querySelector('[data-chapter="'+i+'"]');
                section.focus({preventScroll:true});
                section.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
              }}><span>0{i+1}</span>{title}</button>)}
          </nav>
          <ProjectDetails project={project}/>
        </div>
      ) : (
        <div className="hub-content" key={tab}>
          <div className="hub-preview">
            <ModuleStack ref={stack} device={device} setDevice={setDevice} key={tab+String(full)} project={project} assets={assets} initial={index}
              onChange={setIndex} videoPlayer={player} onExpand={full?undefined:()=>expand(true)}/>
          </div>
          {!full && <aside className="hub-info">
            <div className="hub-caption" key={assets[index]} aria-live="polite">
              <div className="module-progress" aria-hidden="true"><i style={{width:((index+1)/assets.length*100)+'%'}}/></div>
              <small>{tab==='showcase'?'Showcase':'Module'} {String(index+1).padStart(2,'0')} / {String(assets.length).padStart(2,'0')}</small>
              <ProjectMediaCaption project={project} asset={assets[index]} />
            </div>
            <div className="module-context">
              <div className="hub-kicker"><i/>{project.status}</div>
              <h3>{project.subtitle}</h3>
              <p>{project.desc}</p>
              <div className="hub-tech">{project.tech.slice(0,5).map(t=><span key={t}>{t}</span>)}</div>
              <time>{project.date}</time>
            </div>
          </aside>}
          {!full && <div className="filmstrip" aria-label="Module previews">
            {assets.map((src,i)=>{
              const item=findProjectMedia(project,src);
              return <button {...tiltProps(8)} key={src} aria-pressed={i===index} aria-label={item?.title || 'Module '+(i+1)}
                onClick={()=>{stack.current?.go(i);play('select');}}>
                <img alt="" loading="lazy" decoding="async" fetchPriority="low" src={moduleImage(item?.[device] || item?.poster || (tab==='showcase'?artwork:src),true)}/>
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
