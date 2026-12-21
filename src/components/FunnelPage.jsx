import { useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import nextPage from '../data/funnels/next.html?raw';
import d5Page from '../data/funnels/d5.html?raw';
import formCss from './funnelForm.css?raw';

const paths = {
  Commercial:['How large is the facility?', 'Under 2,000 sq ft', '2,000+ sq ft'],
  Residential:['How many bedrooms?', '1–2 bedrooms', '3 or more bedrooms'],
  Hospitality:['How many rooms per turnover?', 'Up to 10 rooms', 'More than 10 rooms']
};

function PreviewForm({event, dates, initial}) {
  const [selected, choose] = useState(initial ? [initial] : []);
  const [answer, answerWith] = useState('');
  const [done, finish] = useState(false);
  const [first] = selected;
  const ready = event ? selected.length===2 : first && answer;
  const options = event ? dates : Object.keys(paths);
  function pick(value) {
    if (!event) {
      choose([value]);
      answerWith('');
    } else choose(selected.includes(value) ? selected.filter(x=>x!==value) : [...selected,value]);
  }
  const followUp = first && !event && (answer===paths[first][2]
    ? 'Schedule a walkthrough to confirm the scope.'
    : 'Review the service details for an initial quote.');
  return <div className="sample" data-event={event}>
    <style>{formCss}</style>
    <strong>PORTFOLIO DEMO</strong>
    <h3>{event?'Event registration':'Tell us about your space'}</h3>
    <p>Try the form with sample answers. Nothing is sent or saved.</p>
    {done ? <output aria-live="polite">
      <b>{event?'Registration preview':'Inquiry preview'}</b>
      <p>{selected.join(' + ')} {event?'· 2027':'· '+answer}</p>
      {event?'The next step would be coach review. No seats have been reserved.':followUp}
    </output> : <>
      <fieldset><legend>{event?'Select two dates · '+selected.length+' of 2':'Which service do you need?'}</legend>
        {options.map(value=><button type="button" key={value} aria-pressed={selected.includes(value)}
          disabled={event && ready && !selected.includes(value)} onClick={()=>pick(value)}>{value}</button>)}
      </fieldset>
      {!event && first && <fieldset><legend>{paths[first][0]}</legend>
        {paths[first].slice(1).map(value=><button type="button" key={value} aria-pressed={value===answer}
          onClick={()=>answerWith(value)}>{value}</button>)}
      </fieldset>}
      <button type="button" className="review" disabled={!ready} onClick={()=>finish(true)}>Preview {event?'registration':'inquiry'} →</button>
    </>}
    <button type="button" onClick={()=>{choose([]);answerWith('');finish(false);}}>Start over</button>
  </div>;
}

export default function FunnelPage({initial}) {
  const [event, setEvent]=useState(initial!=='inquiry');
  const [phone,setPhone]=useState(false);
  const [mount,setMount]=useState(null);
  const [choice,setChoice]=useState({id:0});
  const frame=useRef(null);

  function jump(value) {
    if (value) setChoice(last=>({value,id:last.id+1}));
    const doc=frame.current.contentDocument;
    doc.getElementById('demo-root')?.scrollIntoView({block:'start',behavior:'instant'});
  }
  function load({currentTarget}) {
    const doc=currentTarget.contentDocument;
    const dates=Array.from(doc.querySelectorAll('[data-session]'),el=>el.dataset.session);
    setMount({node:doc.getElementById('demo-root'),dates});
    doc.addEventListener('click',e=>{
      const link=e.target.closest('a');
      if (!link) return;
      e.preventDefault();
      if(link.hash==='#nlx-registration'||link.hash==='#d5-inquiry') jump(link.dataset.session||link.dataset.service);
      else doc.getElementById(link.hash.slice(1))?.scrollIntoView();
    });
  }
  function change(value) {
    if(event===value) return;
    setMount(null);
    setChoice({id:0});
    setEvent(value);
  }
  return <section className="funnel-browser" aria-label="Interactive funnel previews">
    <div className="funnel-tools">
      <button aria-pressed={event} onClick={()=>change(true)}>Next Level</button>
      <button aria-pressed={!event} onClick={()=>change(false)}>D5 Cleaning Solutions</button>
      <button aria-pressed={phone} className="phone-width" onClick={()=>setPhone(!phone)}>Phone width</button>
      <button onClick={()=>jump()}>{event?'Try registration':'Try survey'} ↓</button>
      <button onClick={()=>frame.current.contentWindow.scrollTo(0,0)}>Top ↑</button>
    </div>
    <iframe key={String(event)} ref={frame} title={event?'Next Level 2027 event page':'D5 Cleaning Solutions service page'}
      sandbox="allow-same-origin" data-phone={phone} srcDoc={event?nextPage:d5Page} onLoad={load}/>
    {mount?.node && createPortal(<PreviewForm key={choice.id} event={event} dates={mount.dates} initial={choice.value}/>,mount.node)}
  </section>;
}
