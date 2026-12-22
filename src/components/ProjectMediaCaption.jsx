import FunnelDemo from './FunnelDemo';
import { useState } from 'react';
import { findProjectMedia } from '../utils/projectMedia';

function Scenario({ steps }) {
  const [index,setIndex] = useState(0);
  return <div className="scenario">
    <div role="group" aria-label="Explore scenarios">
      {steps.map(([name],i)=><button type="button" key={name} aria-pressed={i===index}
        onClick={()=>setIndex(i)}>{name}</button>)}
    </div>
    <p aria-live="polite">{steps[index][3]}</p>
  </div>;
}

function Workflow({flow,linear}) {
  const [branch,select]=useState(0);
  return <details className="case-explore case-route">
    <summary>Trace the workflow</summary>
    <ol>{flow.slice(0,linear?6:4).map(step=><li key={step}>{step}</li>)}</ol>
    {!linear && <>
      <div className="route-options" role="group" aria-label={flow[3]}>
        {['Yes','No'].map((answer,i)=><button type="button" key={answer}
          aria-pressed={branch===i} onClick={()=>select(i)}>{answer}</button>)}
      </div>
      <output>{flow[4+branch]}</output>
    </>}
    <small>Reconstructed from workflow notes</small>
  </details>;
}

export default function ProjectMediaCaption({ project, asset, dark = false }) {
  const media = findProjectMedia(project, asset);
  if (!media) return null;
  return (
    <div className={`project-media-caption${dark ? ' project-media-caption-dark' : ''}`} aria-live="polite">
      <h3>{media.title}</h3>
      {media.question && <h4 className="case-question">{media.question}</h4>}
      <p>{media.description}</p>
      {media.demo && <FunnelDemo key={media.demo} type={media.demo}/>}
      {media.flow && <Workflow key={media.title} flow={media.flow} linear={media.linear}/>}
      {media.steps && <details className="case-explore">
        <summary>Explore {media.steps.length} scenarios</summary>
        <Scenario key={media.title} steps={media.steps}/>
      </details>}
    </div>
  );
}
