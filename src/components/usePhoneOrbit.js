import useSlideDrag from './useSlideDrag';
import { motionReduced } from '../utils/motionPreference';

export default function usePhoneOrbit(rotatePhones) {
  return useSlideDrag(
    node=>node.clientWidth,
    (node,width,dx)=>{
      if (!motionReduced()) node.style.setProperty('--drag-angle',Math.max(-80,Math.min(80,dx/width*220))+'deg');
    },
    (node,_,direction)=>{
      node.style.removeProperty('--drag-angle');
      if (direction) rotatePhones(direction);
    },
    {carousel:true,touchTaps:true}
  );
}
