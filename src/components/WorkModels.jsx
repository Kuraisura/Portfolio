import { CalendarCheck, Workflow, Contact, Wifi, AudioLines, CodeXml, Database } from 'lucide-react';
import { Block } from './SchoolModel';

const navy='#13294b';
const mint='#59fbd4';

function AutomationDesk() {
  return <>
    <Block w={54} h={5} d={19} y={18} z={-8} color={navy}/>
    <Block w={62} h={46} d={7} y={-7} z={-9} color="#208478"/>
    <Block w={58} h={41} d={1} y={-7} z={-5} color={navy}><Workflow color={mint}/></Block>
    <Block w={24} h={22} d={9} x={20} y={9} z={17} color="#edfafa"><CalendarCheck color="#047364"/></Block>
    <Block w={24} h={5} d={10} x={20} y={-2} z={17} color="#ff916b"/>
    {['#399aff',mint,'#ffb453'].map((color,i)=>
      <Block key={color} w={7} h={10+i*6} d={8} x={-28+i*10} y={15-i*3} z={15} color={color}/>)}
  </>;
}

function AttendanceStation() {
  return <>
    <Block w={32} h={53} d={14} y={-6} x={-14} z={-8} color="#3469cf"/>
    <Block w={27} h={23} d={2} y={-16} x={-14} color={navy}><Wifi color={mint}/></Block>
    <Block w={19} h={3} d={2} y={2} x={-14} color={mint}/>
    <Block w={35} h={11} d={20} y={15} x={-13} z={15} color={navy}/>
    <Block w={26} h={1} d={14} y={9} x={-13} z={15} color="#85d8ff"/>
    <Block w={24} h={34} d={3} y={3} x={20} z={11} color="#fffdf1"><Contact color="#2454ac"/></Block>
    <Block w={24} h={6} d={4} y={-13} x={20} z={11} color="#ffca38"/>
    <Block w={9} h={4} d={5} y={-17} x={20} z={11} color={navy}/>
  </>;
}

function AppStudio() {
  return <>
    <Block w={53} h={36} d={4} y={-1} x={-8} z={-14} color="#9666db"/>
    <Block w={49} h={32} d={1} y={-1} x={-8} z={-11} color={navy}><CodeXml color="#debaff"/></Block>
    <Block w={54} h={4} d={35} y={18} x={-8} z={1} color="#bacddd"/>
    <Block w={45} h={1} d={16} y={16} x={-8} z={-2} color="#435577"/>
    <Block w={21} h={39} d={5} y={1} x={24} z={20} color={navy}/>
    <Block w={18} h={34} d={1} y={1} x={24} z={23} color="#753ddd"><AudioLines color={mint}/></Block>
    <Block w={19} h={45} d={19} y={-2} x={24} z={-15} color="#545ba7"><Database color="white"/></Block>
  </>;
}

export { AutomationDesk, AttendanceStation, AppStudio };
