import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Play, X } from 'lucide-react';
import VideoPlayer from './VideoPlayer';

const media=[
  ['computer-lab','Computer lab at STI College Santa Rosa'],
  ['lab-setup','Preparing the lab','0:35'],
  ['workstation','Workstation setup','0:30'],
  ['diagnostics','Checking Windows services','0:08'],
  ['equipment','Classroom equipment']
];

export default function LabGallery(){
  const dialog=useRef(null);
  const [index,setIndex]=useState(null);
  const [file,title,duration]=media[index] || [];
  const step=delta=>setIndex(i=>(i+delta+media.length)%media.length);
  return <div className="lab-media" onPointerDown={e=>e.stopPropagation()}>
    <div className="lab-strip" role="group" aria-label="STI lab photos and videos">
      {media.map(([id,label,time],i)=><button key={id} aria-label={label} title={label}
        onClick={()=>{setIndex(i);dialog.current.showModal();}}>
        <img alt="" loading="lazy" src={'/sti/'+id+(time?'.webp':'.jpg')}/>
        {time && <span><Play size={10} fill="currentColor"/>{time}</span>}
      </button>)}
    </div>
    <dialog className="sti-gallery" ref={dialog} aria-label="STI lab gallery" onClose={()=>setIndex(null)}
      onKeyDown={e=>{
        if(e.target.closest('media-controller'))return;
        if(e.key==='ArrowLeft')step(-1);
        if(e.key==='ArrowRight')step(1);
      }}>
      {index!==null && <>
        <header><strong>{title}</strong><button aria-label="Close gallery" onClick={()=>dialog.current.close()}><X/></button></header>
        <div className="lab-stage">{duration ?
          <VideoPlayer key={file} src={'/sti/'+file+'.mp4'} poster={'/sti/'+file+'.webp'} title={title}/> :
          <img src={'/sti/'+file+'.jpg'} alt={title}/>}</div>
        <footer><button aria-label="Previous item" onClick={()=>step(-1)}><ChevronLeft/></button>
          {index+1} / {media.length}
          <button aria-label="Next item" onClick={()=>step(1)}><ChevronRight/></button></footer>
      </>}
    </dialog>
  </div>;
}
