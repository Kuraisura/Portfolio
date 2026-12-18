import { createElement, useRef } from 'react';
import { Check, ChevronDown, SlidersHorizontal, X, Grid2X2, Star, Smartphone, Globe, Cpu, PanelsTopLeft, Gamepad2, Monitor } from 'lucide-react';

const choices = [
  ['all','All',Grid2X2], ['featured','Featured',Star],
  ['Mobile','Mobile',Smartphone], ['Websites','Websites',Globe],
  ['IoT','IoT',Cpu], ['Windows Forms','Windows Forms',PanelsTopLeft],
  ['Game','Game',Gamepad2], ['Desktop','Desktop',Monitor]
];

export default function ProjectFilter({ value, onChange }) {
  const dialog = useRef(null);
  const selected = choices.find(([id])=>id===value);
  function open() {
    dialog.current.showModal();
    dialog.current.querySelector('[aria-pressed=true]').focus();
  }
  return <>
    <button className="filter-trigger" aria-label="Project category" aria-haspopup="dialog"
      title={selected[1]} onClick={open}>
      <SlidersHorizontal size={16}/><span>{selected[1]}</span><ChevronDown size={14}/>
    </button>
    <dialog ref={dialog} className="category-picker" aria-labelledby="category-title"
      onClick={e=>{if(e.target===e.currentTarget) dialog.current.close();}}>
      <div>
        <header><h2 id="category-title">Project category</h2>
          <button aria-label="Close filters" onClick={()=>dialog.current.close()}><X size={18}/></button>
        </header>
        <div className="category-options">
          {choices.map(([id,label,Icon])=>
            <button key={id} aria-pressed={value===id} onClick={()=>{
              dialog.current.close();
              if (id!==value) onChange(id);
            }}>
              {createElement(Icon,{size:20})}<span>{label}</span>{value===id && <Check size={16}/>}
            </button>)}
        </div>
      </div>
    </dialog>
  </>;
}
