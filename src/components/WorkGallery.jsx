import { ghl } from '../data/ghl';
import { prepareProject } from '../data/projects';
import './workGallery.css';

const work=prepareProject({...ghl,workOnly:true});

export default function WorkGallery({open}) {
  return <section className="work-gallery" aria-label="GoHighLevel work samples"
    onPointerDown={event=>event.stopPropagation()}>
    <div className="work-gallery-heading">
      <strong>My contributions</strong>
      <button onClick={()=>open(work)}>View all {work.modules.length} cases ↗</button>
    </div>
    <div className="work-gallery-strip">
      {work.modules.map((item,i)=><button key={item.title} onClick={()=>open(work,i)}>
        <img src={item.asset} alt="" draggable={false}/>
        <span>{item.title}</span>
      </button>)}
    </div>
    <small>Reconstructed examples with sample data. Includes drafts and tested workflows.</small>
  </section>;
}
