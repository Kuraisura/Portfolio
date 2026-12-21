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

export default function ProjectMediaCaption({ project, asset, dark = false }) {
  const media = findProjectMedia(project, asset);
  if (!media) return null;
  return (
    <div className={`project-media-caption${dark ? ' project-media-caption-dark' : ''}`} aria-live="polite">
      <h3>{media.title}</h3>
      <p>{media.description}</p>
      {media.steps && <Scenario key={media.title} steps={media.steps}/>}
    </div>
  );
}
