import { useState } from 'react';

const demos = {
  registration: {
    title:'Event registration', prompt:'Training format',
    paths:{
      'Small group':['Preferred session','Morning','Afternoon'],
      'Large group':['Attendance','Solo','With my team']
    },
    result:([format,choice])=>format==='Small group'
      ? choice+' session · Review available dates with a coach.'
      : choice+' · Review group registration details.'
  },
  inquiry: {
    title:'Cleaning inquiry', prompt:'Which service?',
    paths:{
      Residential:['Frequency','One time','Every two weeks'],
      Commercial:['Frequency','Weekly','Daily']
    },
    result:([service,choice])=>choice+' · '+(service==='Commercial'
      ? 'Arrange a commercial walkthrough.' : 'Prepare a home cleaning estimate.')
  },
  survey: {
    title:'Service survey', prompt:'What kind of space needs cleaning?',
    paths:{
      Home:['How many bedrooms?','1–2','3 or more'],
      Office:['How large is the office?','Under 2,000 sq ft','2,000+ sq ft']
    },
    result:([space,answer])=>space==='Home'
      ? answer+' bedrooms · '+(answer==='1–2'?'Offer a standard quote.':'Ask about extra rooms before quoting.')
      : answer+' · '+(answer==='Under 2,000 sq ft'?'Request a floor plan.':'Schedule an on-site assessment.')
  }
};

export default function FunnelDemo({type}) {
  const [answers,setAnswers]=useState([]);
  const demo=demos[type];
  const [prompt,...choices]=answers.length
    ? demo.paths[answers[0]] : [demo.prompt,...Object.keys(demo.paths)];
  const done=answers.length===2;
  return <div className="funnel-demo" data-demo={type}>
    <small>Sample · {done?'Preview':String(answers.length+1)+' / 2'}</small>
    <h4>{demo.title}</h4>
    {answers.length>0 && <div className="demo-trail">{answers.join(' / ')}</div>}
    {done ? <output>{demo.result(answers)}</output> :
      <fieldset>
        <legend>{prompt}</legend>
        {choices.map(choice=><button type="button" key={choice}
          onClick={()=>setAnswers([...answers,choice])}>{choice} <span aria-hidden="true">→</span></button>)}
      </fieldset>}
    {answers.length>0 && <button type="button" className="demo-reset"
      onClick={()=>setAnswers([])}>Start over</button>}
    <div className="demo-note">Preview only. Nothing is saved or sent.</div>
  </div>;
}
