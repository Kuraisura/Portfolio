import './hardware.css';

export default function Hardware({model,children}) {
  if(model==='original') return children;
  return <span className="hardware" data-model={model}>
    <span className="hardware-glass">{children}</span>
  </span>;
}
