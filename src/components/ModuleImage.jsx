import { useState } from 'react';
import { moduleImage } from '../utils/projectMedia';

// Each capture has its own DOM image, so a pending decode can never retain
// another module's pixels. Paint a matching preview during the full decode.
export default function ModuleImage({asset, placeholder, original=false, ...props}) {
  const [state,setState]=useState('loading');
  const [fallback,setFallback]=useState(false);
  const src=original || fallback ? asset : moduleImage(asset);
  const thumb=moduleImage(asset,true);
  return <>
    {state==='loading' && placeholder && <img className="pending-logo" alt="" aria-hidden="true" draggable="false" src={placeholder}/>}
    {state==='loading' && thumb!==src && <img className="pending-module" alt="" aria-hidden="true"
      src={thumb} onLoad={e=>e.currentTarget.classList.add('ready')} draggable="false" decoding="async"/>}
    {state==='failed' ? <span>Preview unavailable</span> :
      <img {...props} src={src} onLoad={()=>setState('ready')} onError={()=>{
        if(src!==asset) setFallback(true);
        else setState('failed');
      }}/>}
  </>;
}
