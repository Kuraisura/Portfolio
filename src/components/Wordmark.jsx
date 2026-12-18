import BrandMark from './BrandMark';

export default function Wordmark({ dimensional = false }) {
  const face = <><BrandMark/><span>uraisler</span></>;
  if (!dimensional) return <span className="signature" aria-hidden="true">{face}</span>;
  return <span className="boot-name" aria-hidden="true">
    <span className="word-solid">
      {Array.from({length:10},(_,i)=>
        <span className="signature word-edge" key={i} style={{'--depth':10-i}}>{face}</span>)}
      <span className="signature word-face">{face}</span>
    </span>
  </span>;
}
