import { useEffect, useRef, useState, useEffectEvent } from 'react';
import KineticGrid from './KineticGrid';
import Wordmark from './Wordmark';
import PadGlyph from './PadGlyph';
import './startup.css';

export default function Startup(props) {
  const [visible,setVisible]=useState(false);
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
  return visible ? <Splash {...props}/> : <div className="startup" aria-hidden="true"/>;
}

function Splash({ theme, onFinish, reduced, play }) {
  const sound=useEffectEvent(cue=>play(cue));
  const splash=useRef(null);
  const logo=useRef(null);

  useEffect(()=>{
    if (reduced) {
      const finish=setTimeout(()=>onFinish(true),950);
      return ()=>clearTimeout(finish);
    }
    const tones=[
      [125,'glyphs'],[780,'startup'],[1380,'glint'],[1930,'dock']
    ].map(([ms,cue])=>setTimeout(()=>sound(cue),ms));
    // Measure after the wordmark has settled and the navigation font has loaded.
    const dock=setTimeout(()=>{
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
    },1900);
    const finish=setTimeout(()=>onFinish(true),2650);
    return ()=>{tones.forEach(clearTimeout);clearTimeout(dock);clearTimeout(finish);};
  },[onFinish,reduced]);

  return <div ref={splash} className="startup" role="status" aria-label="Kuraisler">
    <div className="splash-sky">
      <KineticGrid automatic className="boot-grid" color={theme==='light'?'#385f9c':'#7db0cb'}
        accentColor={theme==='light'?'#087774':'#90ffe9'}/>
      <div className="splash-light"/>
    </div>
    {!reduced && <div className="splash-glyphs" aria-hidden="true">
      {['triangle','circle','cross','square'].map((shape,i)=>
        <span key={shape} style={{'--order':i}}><PadGlyph shape={shape}/></span>)}
    </div>}
    <div ref={logo} className="splash-logo"><Wordmark dimensional/></div>
  </div>;
}
