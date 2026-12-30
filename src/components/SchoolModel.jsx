import { CodeXml, Atom, Compass, BookOpen, Star } from 'lucide-react';

// Coordinates are in hundredths of the model width. Only the three
// camera-facing surfaces are needed for the limited carousel angles.
export function Block({x=0,y=0,z=0,w,h,d,color,children}) {
  return <span className="model-block" style={{
    width:w+'em',height:h+'em',color,
    transform:'translate3d('+(x-w/2)+'em,'+(y-h/2)+'em,'+z+'em)',
    '--depth':d+'em'
  }}>
    <span className="model-front">{children}</span>
    <span className="model-top"/>
    <span className="model-side"/>
  </span>;
}

const cream='#fff3cf', gold='#ffb447', navy='#203357';
const covers=['#119da6','#4973dc','#20a880','#de6947','#884bc6'];
function Scene({stage}) {
  const cover=covers[stage];
  if(stage===0) return <>
    <Block w={35} h={4} d={18} y={19} color={navy}/>
    <Block w={11} h={18} d={6} y={11} color="#90aec4"/>
    <Block w={67} h={44} d={7} y={-11} color="#b7d9e2"/>
    <Block w={63} h={38} d={1} y={-12} z={4} color="#102d48"><CodeXml color="#72ffde"/></Block>
    <Block w={45} h={3} d={14} y={20} z={23} color="#def9ff"><span className="space-key"/></Block>
    <Block w={8} h={4} d={11} x={31} y={19} z={22} color={cover}/>
  </>;
  if(stage===1) return <>
    <Block w={43} h={5} d={32} y={18} color={navy}/>
    <Block w={8} h={30} d={8} y={2} color="#bcd7ff"/>
    <Block w={53} h={48} d={10} y={-10} color={cover}><Atom color="white"/></Block>
    <Block w={14} h={23} d={14} x={26} y={10} z={18} color="#5be8eb"/>
    <Block w={17} h={4} d={17} x={26} y={-2} z={18} color={cream}/>
  </>;
  if(stage===4) return <>
    {['#f65e73',gold,'#46dcd6'].map((c,i)=><Block key={c} x={i*13-13} w={9} h={42+i*7} d={9} y={-8-i*3.5} color={c}/>)}
    <Block w={46} h={36} d={33} y={3} color={cover}><Star color={cream} fill={gold}/></Block>
    <Block w={49} h={5} d={36} y={-15} color="#c193ff"/>
  </>;
  const Icon=stage===2?Compass:BookOpen;
  return <>
    {[navy,gold,cover].map((c,i)=><span key={c} className="book-model" style={{transform:'rotateY('+[5,-10,0][i]+'deg)'}}>
      <Block w={59} h={12} d={40} y={15-i*13} color={c}/>
      <Block w={54} h={8} d={1} y={15-i*13} x={2} z={20} color={cream}/>
    </span>)}
    <Block w={29} h={28} d={5} y={-5} x={16} z={23} color={cover}><Icon color="white"/></Block>
  </>;
}

export default function SchoolModel({stage,children}) {
  return <span aria-hidden="true" className="school-model">
    <Block w={80} h={8} d={67} y={27} color={navy}/>
    <Block w={80} h={3} d={67} y={22} color="var(--ink)"/>
    {children ?? <Scene stage={stage}/>}
  </span>;
}
