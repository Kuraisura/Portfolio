import useSlideDrag from './useSlideDrag';
import { motionReduced } from '../utils/motionPreference';

export default function usePairSwipe(advance) {
  return useSlideDrag(
    node=>node.clientWidth,
    (node,width,dx)=>{
      if (!motionReduced()) node.style.translate=Math.max(-6,Math.min(6,dx/width*22))+'%';
    },
    (node,_,delta)=>{
      node.style.translate='';
      if (delta) advance(delta);
    },
    {touchTaps:true,carousel:true}
  );
}
