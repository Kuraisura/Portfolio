import './hardware.css';

const bounds = {
  iphone:[.41,.63], android:[.4,.63], ipad:[.62,.94],
  mac:[1.24,2.05], laptop:[1.25,2.1], pc:[1.24,2.2]
};

function fitCapture(event) {
  const image=event.target;
  if (!image.naturalHeight || image.classList.contains('pending-logo')) return;
  const frame=event.currentTarget;
  const glass=frame.querySelector('.hardware-glass');
  const main=glass.querySelector('img:not([aria-hidden])');
  if(image!==main && main?.naturalWidth) return;
  const aspect=image.naturalWidth/image.naturalHeight;
  const [low,high]=bounds[frame.dataset.model];
  const fits=aspect>=low && aspect<=high;
  frame.style.setProperty('--capture-ratio',fits ? String(aspect) : 'var(--aspect)');
  frame.toggleAttribute('data-extend',!fits);
  if(!fits) glass.style.setProperty('--capture-image','url('+JSON.stringify(image.currentSrc || image.src)+')');
  else glass.style.removeProperty('--capture-image');
}

export default function Hardware({model,children}) {
  if(model==='original') return children;
  return <span key={model} className="hardware" data-model={model} onLoadCapture={fitCapture}>
    <span className="chassis" aria-hidden="true"><i/><i/><i/></span>
    {(model==='mac'||model==='laptop') && <span className="keyboard-deck" aria-hidden="true"><i/><b/><b/></span>}
    <span className="hardware-glass">{children}</span>
  </span>;
}
