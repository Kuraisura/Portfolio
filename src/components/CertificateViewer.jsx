import useIdleRotation from './useIdleRotation';
import { useMotionPreference } from '../utils/motionPreference';
import useWindowMotion from './useWindowMotion';
import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion as M } from 'motion/react';
import { ArrowUpRight, ChevronLeft, ChevronRight, FileText, Maximize, Minimize, Trophy, X, ZoomOut } from 'lucide-react';
import IssuerMark from './IssuerMark';
import useModuleZoom from './useModuleZoom';
import useSlideDrag from './useSlideDrag';

const localFile = file => '/Certificates/'+encodeURIComponent(file);
const slides = {
  enter: dir => ({ x: dir*65+'%', rotateY:-dir*28, scale:.88, opacity:0 }),
  center: {x:'0%',rotateY:0,scale:1,opacity:1},
  exit: dir => ({ x: -dir*65+'%', rotateY:dir*28, scale:.88, opacity:0 })
};

function Document({ award }) {
  const [failed,setFailed]=useState(false);
  if (failed) return <p>Preview unavailable. Open the credential below.</p>;
  if (award.imageFile) return <img alt={award.name+' certificate'} draggable={false}
    src={localFile(award.imageFile)} onError={()=>setFailed(true)}/>;
  return <iframe src={award.credentialUrl.replace(/\/view(?:\?.*)?$/, '/preview')}
    title={award.name+' certificate'} tabIndex={-1}/>;
}

export default function CertificateViewer({ award, awards, change, close, themeToggle, play }) {
  const reduce=useMotionPreference();
  const [direction,setDirection]=useState(1);
  const index=awards.findIndex(item=>item.id===award.id);
  const many=awards.length>1;
  const shell=useRef(null);
  const strip=useRef(null);
  const viewport=useRef(null);
  const [full,setFull]=useState(false);
  const [zoom,setZoom]=useState(false);
  const {layer}=useModuleZoom(viewport,setZoom,award.id);
  function go(delta,automatic=false) {
    if (!many || !delta) return;
    setZoom(false);
    setDirection(Math.sign(delta));
    change(delta);
    if (!automatic) play('select');
  }
  useIdleRotation(shell,reduce || zoom || !many,()=>go(1,true),{
    interval:6000,resetKey:award.id,visibilityTarget:viewport
  });
  const drag=useSlideDrag(
    node=>node.clientWidth,
    (node,width,dx)=>{
      if (!reduce && many) node.style.setProperty('--drag', Math.max(-width*.4,Math.min(width*.4,dx))+'px');
    },
    // The drag helper reports a navigation step opposite to finger travel.
    (node,_,step)=>{node.style.removeProperty('--drag');go(step);},
    {carousel:true}
  );
  useEffect(()=>{
    const selected=strip.current?.children[index];
    if (selected) strip.current.scrollTo({
      left:selected.offsetLeft-(strip.current.clientWidth-selected.offsetWidth)/2,
      behavior:reduce?'instant':'smooth'
    });
    for (const offset of [-1,1]) {
      const next=awards[(index+offset+awards.length)%awards.length];
      if (next.imageFile && next!==award) {
        const preload=new Image();
        preload.src=localFile(next.imageFile);
      }
    }
  },[award,awards,index,reduce]);

  const windowMotion=useWindowMotion('.credential:nth-child('+(index+1)+') .issuer-mark');
  return <M.div {...windowMotion} className="certificate-viewer" role="dialog" aria-modal="true" aria-labelledby="certificate-modal-title">
    <div ref={shell} className="award-shell" data-full={full}>
      <header className="award-header">
        <span className="award-emblem" aria-hidden="true">
          <IssuerMark issuer={award.issuer}/>
          <span className="award-medal"><Trophy size={13}/></span>
        </span>
        <div aria-live="polite">
          <small>{award.issuer}</small>
          <h2 id="certificate-modal-title">{award.name}</h2>
        </div>
        {themeToggle}
        <button aria-label={full?'Exit fullscreen':'Fullscreen'} onClick={()=>{setZoom(false);setFull(!full);}}>
          {full?<Minimize/>:<Maximize/>}
        </button>
        <button aria-label="Close certificate preview" onClick={close}><X/></button>
      </header>
      <div className="certificate-stage">
        <button hidden={!many} aria-label="Previous certificate" onClick={()=>go(-1)}><ChevronLeft/></button>
        <div ref={viewport} data-allow-pinch="true" className={zoom?'award-window zoom-stage':'award-window'} {...(zoom?{}:drag)}>
          <div ref={zoom?layer:null} className={zoom?'award-track module-zoom':'award-track'}>
            <AnimatePresence custom={direction} initial={false}>
              <M.div className="award-sheet" key={award.id} custom={direction}
                variants={slides} initial="enter" animate="center" exit="exit"
                transition={{duration:reduce?0:.38,ease:[.2,.78,.22,1]}}>
                <div className="award-document"><Document award={award}/></div>
              </M.div>
            </AnimatePresence>
          </div>
          {zoom && <button aria-label="Zoom out" onClick={()=>setZoom(false)}><ZoomOut/></button>}
        </div>
        <button hidden={!many} aria-label="Next certificate" onClick={()=>go(1)}><ChevronRight/></button>
      </div>
      <div className="award-actions">
        <span>Issued {award.issueDate}</span>
        {award.pdfFile && <a href={localFile(award.pdfFile)} target="_blank" rel="noopener noreferrer"><FileText size={16}/> PDF</a>}
        {award.credentialUrl && <a href={award.credentialUrl} target="_blank" rel="noopener noreferrer">
          {award.imageFile?'Verify':'Open original'} <ArrowUpRight size={16}/></a>}
      </div>
      <div className="award-selector">
        <output>{String(index+1).padStart(2,'0')} / {String(awards.length).padStart(2,'0')}</output>
        <div ref={strip} className="award-strip">
          {awards.map((item,i)=><button key={item.id} onClick={()=>go(i-index)}
            aria-pressed={item===award} aria-label={item.name} title={item.name}>
            <IssuerMark issuer={item.issuer}/><span>{item.name}</span>
          </button>)}
        </div>
      </div>
    </div>
  </M.div>;
}
