import { useMotionPreference } from '../utils/motionPreference';
import { useState } from 'react';
import { useIsPresent } from 'motion/react';

// Preserve the launch point even after the dialog takes focus.
export default function useWindowMotion(selector) {
  const present = useIsPresent();
  const reduce = useMotionPreference();
  const [transformOrigin] = useState(() => {
    const source = document.querySelector(selector) || document.activeElement;
    const box = source?.getBoundingClientRect();
    if (!box?.width || source === document.body || box.right<0 || box.left>innerWidth ||
        box.bottom<0 || box.top>innerHeight) return '50% 95%';
    const x = (box.left+box.width/2)/innerWidth*100;
    const y = (box.top+box.height/2)/innerHeight*100;
    return x+'% '+y+'%';
  });
  const folded = {scaleX:.06,scaleY:.035,opacity:0};
  return {
    inert:!present,
    style:{transformOrigin},
    initial:reduce ? false : folded,
    animate:{scaleX:1,scaleY:1,opacity:1},
    transition:reduce ? {duration:0} : {
      duration:.4,ease:[.2,.84,.24,1],
      scaleY:{duration:.38,ease:[.13,.92,.26,1]},
      opacity:{duration:.13}
    },
    exit:{...folded,transition:reduce ? {duration:0} : {
      duration:.29,ease:[.61,.02,.9,.4],
      scaleX:{duration:.29,ease:[.44,0,.8,.55]},
      opacity:{delay:.17,duration:.12}
    }}
  };
}
