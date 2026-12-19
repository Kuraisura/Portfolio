import { useMotionPreference } from '../utils/motionPreference';
import { useLayoutEffect, useRef, useState } from 'react';
import { useIsPresent } from 'motion/react';

// Hold the launch point through focus changes, including touch taps on Safari.
function launchPoint(selector) {
  const source=document.querySelector(selector) || document.activeElement;
  const box=source?.getBoundingClientRect();
  if (!box?.width || source===document.body || box.right<0 || box.left>innerWidth ||
      box.bottom<0 || box.top>innerHeight) return {x:50,y:95};
  return {
    x:Math.min(98,Math.max(2,(box.left+box.width/2)/innerWidth*100)),
    y:Math.min(98,Math.max(2,(box.top+box.height/2)/innerHeight*100))
  };
}

// Inspired by BCGenieEffect's curved paths. Move the actual rows of the
// viewer instead of cloning the DOM, masking text or capturing video frames.
const rows='.hub-header,.hub-toolbar,.hub-preview,.hub-info,.filmstrip,.case-cover,.case-nav,.project-details,.award-shell > *';
const ease=[.36,0,.22,1];

export default function useWindowMotion(selector, externalRef) {
  const internalRef=useRef(null);
  const ref=externalRef || internalRef;
  const present=useIsPresent();
  const reduce=useMotionPreference();
  const [point]=useState(()=>launchPoint(selector));
  const duration=present ? .48 : .52;

  useLayoutEffect(()=>{
    if(reduce || !ref.current?.animate) return;
    const root=ref.current;
    const nearTop=point.y<50;
    const layers=[...root.querySelectorAll(rows)].filter(el=>!el.parentElement.closest(rows));
    const geometry=layers.map(el=>{
      let top=el.offsetHeight/2, left=el.offsetWidth/2;
      for(let parent=el;parent && parent!==root;parent=parent.offsetParent) {
        top+=parent.offsetTop;
        left+=parent.offsetLeft;
      }
      const fraction=Math.max(0,Math.min(1,(top-root.scrollTop)/root.clientHeight));
      return {el,distance:nearTop?fraction:1-fraction,dx:root.clientWidth*point.x/100-left};
    });
    const animations=geometry.map(({el,distance,dx})=>{
      const path=Array.from({length:31},(_,i)=>{
        const t=i/30;
        const u=Math.max(0,Math.min(1,(t-distance*.32)/.68));
        const bend=u*u*(3-2*u);
        const width=1-.78*bend;
        const x=dx*(1-width);
        const angle=(nearTop?1:-1)*Math.sin(Math.PI*bend)*18;
        return {transform:'translate3d('+x+'px,0,0) perspective(1300px) rotateX('+angle+'deg) scaleX('+width+')'};
      });
      return el.animate(present?path.reverse():path,{duration:duration*1000,easing:'cubic-bezier(.36,0,.22,1)'});
    });
    return ()=>animations.forEach(a=>a.cancel());
  },[present,reduce,ref,point,duration]);

  if(reduce) return {ref,inert:!present,style:{},initial:false,animate:{opacity:1},exit:{opacity:0,transition:{duration:0}}};
  const folded={scaleX:.13,scaleY:.045,opacity:0,borderRadius:48};
  return {
    ref,inert:!present,style:{transformOrigin:point.x+'% '+point.y+'%'},
    initial:folded,
    animate:{scaleX:1,scaleY:1,opacity:1,borderRadius:0},
    transition:{duration,ease,opacity:{duration:.15}},
    exit:{...folded,transition:{duration,ease:[.52,.02,.34,1],opacity:{delay:.18,duration:.31}}}
  };
}
