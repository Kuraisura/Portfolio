import { useEffect, useState } from 'react';
import { moduleImage } from '../utils/projectMedia';

// Each capture has its own DOM image, so a pending decode can never retain
// another module's pixels. Only request a thumbnail on a slow connection.
export default function ModuleImage({asset, original=false, ...props}) {
  const [state,setState]=useState('loading');
  const [fallback,setFallback]=useState(false);
  const src=original || fallback ? asset : moduleImage(asset);
  const thumb=moduleImage(asset,true);
  useEffect(()=>{
    if(state!=='loading' || thumb===asset) return;
    const timer=setTimeout(()=>setState('waiting'),140);
    return ()=>clearTimeout(timer);
  },[state,asset,thumb]);
  return <>
    {state==='waiting' && <img className="pending-module" alt="" aria-hidden="true"
      src={thumb} draggable="false" decoding="async"/>}
    {state==='failed' ? <span>Preview unavailable</span> :
      <img {...props} src={src} onLoad={()=>setState('ready')} onError={()=>{
        if(src!==asset) setFallback(true);
        else setState('failed');
      }}/>}
  </>;
}
