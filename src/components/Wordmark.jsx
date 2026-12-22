import BrandMark from './BrandMark';

export default function Wordmark({ dimensional = false, compact = false }) {
  const face = <><BrandMark/><span>uraisler</span></>;
  if (!dimensional) return <span className="signature" aria-hidden="true">{face}</span>;
  const layers = compact ? 4 : 10;
  return <span className={compact ? 'nav-wordmark' : 'boot-name'} aria-hidden="true">
    <span className="word-solid">
      {Array.from({length:layers},(_,i)=>
        <span className="signature word-edge" key={i} style={{'--depth':layers-i}}>{face}</span>)}
      <span className="signature word-face">{face}</span>
      {!compact && <span className="signature word-glint">{face}</span>}
    </span>
  </span>;
}
