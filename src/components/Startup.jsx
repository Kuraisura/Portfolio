import { useEffect, useRef, useState, useEffectEvent } from 'react';
import KineticGrid from './KineticGrid';
import PadGlyph from './PadGlyph';
import Wordmark from './Wordmark';
import './startup.css';

export default function Startup(props) {
  const [visible,setVisible]=useState(()=>!document.hidden);
  useEffect(()=>{
    let frame;
    function update(){
      cancelAnimationFrame(frame);
      if (document.hidden) setVisible(false);
      else frame=requestAnimationFrame(()=>setVisible(true));
    }
    update();
    document.addEventListener('visibilitychange',update);
    return ()=>{
      cancelAnimationFrame(frame);
      document.removeEventListener('visibilitychange',update);
    };
  },[]);
  return visible ? <Splash {...props}/> : null;
}

function Splash({ theme, onFinish, reduced, audio }) {
  const enabled=!audio.muted && audio.volume>0;
  const startAudio=useEffectEvent(allowed=>audio.replayIntro(allowed));
  useEffect(()=>{
    if(!enabled) return;
    let live=true, started=false;
    const request=()=>{
      if(!live || started) return;
      startAudio(()=>{
        if(!live || started) return false;
        started=true;
        return true;
      });
    };
    const autoplay=setTimeout(request,0);
    window.addEventListener('pointerup',request);
    window.addEventListener('keydown',request);
    return ()=>{
      live=false;
      clearTimeout(autoplay);
      window.removeEventListener('pointerup',request);
      window.removeEventListener('keydown',request);
    };
  },[enabled]);
  const splash=useRef(null);
  const logo=useRef(null);

  useEffect(()=>{
    const finish=setTimeout(()=>onFinish(true),2000);
    const dock=setTimeout(()=>{
      if (reduced) return;
      const target=document.querySelector('.console-bar .nav-wordmark')?.getBoundingClientRect();
      const from=logo.current.getBoundingClientRect();
      if (target?.width && target.height && from.width) {
        const x=target.left+target.width/2-from.left-from.width/2;
        const y=target.top+target.height/2-from.top-from.height/2;
        logo.current.style.setProperty('--dock-x',x+'px');
        logo.current.style.setProperty('--dock-y',y+'px');
        logo.current.style.setProperty('--dock-scale',target.width/from.width);
      }
      splash.current.classList.add('powering-on');
    },1400);
    return ()=>{clearTimeout(dock);clearTimeout(finish);};
  },[onFinish,reduced]);

  return <div ref={splash} className="startup" role="status" aria-label="Kuraisler">
    <div className="splash-sky">
      <KineticGrid automatic className="boot-grid" color={theme==='light'?'#385f9c':'#7db0cb'}
        accentColor={theme==='light'?'#087774':'#90ffe9'}/>
      <div className="splash-light"/>
    </div>
    <div className="splash-glyphs" aria-hidden="true">
      {['triangle','circle','cross','square'].map((shape,i)=>
        <span key={shape} style={{'--order':i}}><PadGlyph shape={shape}/></span>)}
    </div>
    <div ref={logo} className="splash-logo"><Wordmark dimensional/></div>
  </div>;
}
