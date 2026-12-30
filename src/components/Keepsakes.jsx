import CertificateTrophy from './CertificateTrophy';
import { Check, Send } from 'lucide-react';
import IssuerMark from './IssuerMark';
import { tiltProps } from '../utils/tilt';
import './keepsakes.css';

export function AwardSeal({cert,open}) {
  return <button type="button" className="seal-button" aria-label={'Preview '+cert.name} onClick={open}>
    <CertificateTrophy id={cert.id}/>
    <IssuerMark issuer={cert.issuer}/>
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
