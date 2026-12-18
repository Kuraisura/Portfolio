import { SiCisco, SiCoursera, SiTryhackme } from 'react-icons/si';

const marks = {
  Coursera: <SiCoursera color="#0056d2"/>,
  TryHackMe: <SiTryhackme color="#9fe34b"/>,
  'Cisco Networking Academy': <SiCisco color="#0077ad"/>,
  'STI College Santa Rosa': <img alt="" src="/organizations/sti.png"/>,
  'ServiceDesk Simulator': <img alt="" src="/organizations/servicedesk.png"/>
};

export default function IssuerMark({ issuer }) {
  return <span className="issuer-mark" data-issuer={issuer} aria-hidden="true">
    {marks[issuer] || issuer.slice(0,2)}
  </span>;
}
