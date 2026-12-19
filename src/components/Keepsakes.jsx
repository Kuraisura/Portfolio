import { useState } from 'react';
import { Check, Send, Trophy } from 'lucide-react';
import IssuerMark from './IssuerMark';
import { tiltProps } from '../utils/tilt';
import './keepsakes.css';

export function AwardSeal({cert,open}) {
  const [failed,setFailed]=useState(false);
  return <button type="button" className="seal-button" aria-label={'Preview '+cert.name} onClick={open}>
    <span className="seal-axis" aria-hidden="true">
      <span className="seal">
        <span className="seal-face"><IssuerMark issuer={cert.issuer}/></span>
        <span className="seal-back"><Trophy size={28}/></span>
      </span>
    </span>
    {cert.imageFile && !failed && <img className="award-copy" loading="lazy" decoding="async"
      src={'/Certificates/'+encodeURIComponent(cert.imageFile)} alt="" onError={()=>setFailed(true)}/>}
  </button>;
}

export function Letter({length,status,onWrite}) {
  const sent=status==='success';
  return <button type="button" className="letter-control" data-status={status} data-writing={length>0}
    aria-label={sent?'Message sent':'Focus the contact form'} onClick={onWrite} {...tiltProps(14)}>
    <span className="letter" aria-hidden="true">
      <span className="letter-lid"/>
      <span className="stationery">
        <b>{sent?'Sent':'To Mark'}</b>
        <i style={{width:(length || 22)+'%'}}/><i/><i/>
      </span>
      <span className="pocket"/>
      <span className="postmark">{sent?<Check size={20}/>:<Send size={18}/>}</span>
    </span>
  </button>;
}
