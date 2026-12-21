import { useEffect, useRef } from 'react';
import KineticGrid from './KineticGrid';
import Wordmark from './Wordmark';
import PadGlyph from './PadGlyph';
import './startup.css';

export default function Startup({ theme, onFinish, reduced }) {
  const splash=useRef(null);
  const logo=useRef(null);

  useEffect(()=>{
    if (reduced) {
      onFinish(true);
      return;
    }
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
