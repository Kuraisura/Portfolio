import { Cpu, Headphones, KeyRound, LockKeyhole, ShieldCheck, Snowflake, Terminal, Trophy, Wifi, Wrench } from 'lucide-react';
import SchoolModel, { Block } from './SchoolModel';

const navy='#192e50', gold='#ffbc42', ice='#d8f5ff', mint='#4ef3ca';
const finishes = {
  'cert-01':'#4285f4','cert-02':'#50c795','cert-03':'#ed575f',
  'cert-04':'#9472eb','cert-05':'#457bcc','cert-06':'#14bdb3',
  'cert-07':'#ed8846','cert-08':'#5886e0','cert-09':'#f44580',
  'cert-10':'#36b58a','cert-11':'#6556c8','cert-12':'#149cec','cert-13':'#4357be'
};

function Sculpture({id,color}) {
  switch(id) {
    case 'cert-01': // IT support workstation
      return <>
        <Block w={32} h={5} d={22} y={18} color={navy}/>
        <Block w={10} h={15} d={8} y={10} color={ice}/>
        <Block w={63} h={42} d={9} y={-10} color={color}/>
        <Block w={57} h={36} d={1} y={-10} z={5} color={navy}><Wrench color={ice}/></Block>
        {['#4285f4','#ea4335','#fbbc04','#34a853'].map((c,i)=>
          <Block key={c} w={10} h={5} d={11} x={i*11-17} y={18} z={22} color={c}/>)}
      </>;
    case 'cert-02': // Stepped shield
      return <>
        {[52,42,28,14].map((w,i)=><Block key={w} w={w} h={i?6:34} y={i?i*6-1:-15} d={13} color={color}/>)}
        <Block w={36} h={34} d={3} y={-12} z={8} color={navy}><ShieldCheck color={mint}/></Block>
      </>;
    case 'cert-03': // Advent calendar
      return <>
        <Block w={58} h={47} d={14} y={-3} color={ice}><Snowflake color="#176fc6"/></Block>
        <Block w={60} h={11} d={16} y={-22} color={color}/>
        {[-17,17].map(x=><Block key={x} x={x} w={6} h={13} d={6} y={-29} color={gold}/>)}
      </>;
    case 'cert-04': // First padlock
      return <>
        {[-14,14].map(x=><Block key={x} x={x} w={8} h={22} d={9} y={-20} color={ice}/>)}
        <Block w={36} h={8} d={9} y={-31} color={ice}/>
        <Block w={51} h={34} d={22} y={3} color={color}><KeyRound color="white"/></Block>
      </>;
    case 'cert-05':
      return [-22,-5,12].map(y=><Block key={y} w={52} h={15} d={34} y={y} color={navy}>
        <span className="rack-lights"/>
      </Block>);
    case 'cert-06': // Service headset
      return <>
        <Block w={46} h={9} d={11} y={-29} color={color}/>
        {[-1,1].map(s=><span className="book-model" key={s}>
          <Block x={s*24} w={8} h={36} d={11} y={-10} color={color}/>
          <Block x={s*23} w={14} h={24} d={26} y={7} color={navy}/>
        </span>)}
        <Block w={25} h={5} d={6} x={12} y={15} z={15} color={gold}/>
      </>;
    case 'cert-07':
      return <>
        <Block w={32} h={17} d={8} y={-17} color={navy}/>
        <Block w={60} h={38} d={28} y={1} color={color}><Wrench color="white"/></Block>
        <Block w={62} h={6} d={30} y={-11} color={gold}/>
      </>;
    case 'cert-08':
      return <>
        {[0,1,2].map(i=><Block key={i} x={i*21-21} w={20} h={13+i*13} y={14-i*6.5} d={22} color={[navy,color,mint][i]}/>)}
        <Block w={32} h={30} d={6} x={-8} y={-14} color={color}><Headphones color="white"/></Block>
      </>;
    case 'cert-09':
      return <>
        {[-14,14].map(x=><Block key={x} w={20} h={10} d={14} x={x} y={-26} color={color}/>)}
        {[62,62,48,32,16].map((w,i)=><Block key={i} w={w} h={9} d={14} y={i*9-17} color={color}/>)}
        <Block w={22} h={21} d={2} y={-7} z={8} color={color}><LockKeyhole color="white"/></Block>
      </>;
    case 'cert-10':
      return <>
        <Block w={46} h={40} d={38} color={color}/>
        <Block w={50} h={9} d={42} y={-18} color="#e35157"/>
        <Block w={9} h={44} d={43} y={-1} color={gold}/>
        {[-9,9].map(x=><Block key={x} w={15} h={10} x={x} y={-28} d={10} color={gold}/>)}
        <Block w={24} h={19} d={3} z={23} y={4} color={navy}><Terminal color={mint}/></Block>
      </>;
    case 'cert-11':
      return <>
        {[-20,-10,0,10,20].map(x=><Block key={x} x={x} w={5} h={58} d={6} y={-7} color={gold}/>)}
        <Block w={53} h={44} d={14} y={-8} color={color}/>
        <Block w={34} h={32} d={5} y={-8} z={9} color={navy}><Cpu color={ice}/></Block>
      </>;
    case 'cert-12':
      return <>
        {[-26,26].map(x=><Block key={x} w={5} h={48} d={5} y={-5} x={x} z={-14} color={navy}/>)}
        <Block w={64} h={16} d={33} y={12} color={navy}><span className="rack-lights"/></Block>
        <Block w={32} h={29} d={6} y={-11} color={color}><Wifi color="white"/></Block>
      </>;
    case 'cert-13':
      return [0,1,2].map(i=><Block key={i} x={10-i*10} y={-15+i*7} z={i*12-12} w={46} h={42} d={6} color={[mint,color,navy][i]}>
        {i===2 && <Terminal color={mint}/>}
      </Block>);
    default:
      return <Block w={40} h={46} d={12} y={-3} color={navy}><Trophy color={gold}/></Block>;
  }
}

export default function CertificateTrophy({id}) {
  const color=finishes[id] ?? gold;
  return <span className="certificate-trophy" style={{'--ink':color}} aria-hidden="true">
    <SchoolModel><Sculpture id={id} color={color}/></SchoolModel>
  </span>;
}
