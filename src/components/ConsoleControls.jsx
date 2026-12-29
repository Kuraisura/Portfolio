import PadGlyph from './PadGlyph';
import { useController } from '../utils/useController';
import { watchGamepads } from '../utils/watchGamepads';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { destinations } from '../data/destinations';
import './controls.css';

const selector = 'button:not(:disabled),a[href],input:not([tabindex="-1"]),textarea,select,video[controls],.module-scroll,.detail-reader';
const directions = ['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'];
const scope = () => document.querySelector('.pad-editor,.project-hub:not([inert]),.certificate-viewer:not([inert])') || document.querySelector('.console-shell');
const activeScreen = () => document.querySelector('.screen:not([inert])');
const available = element => element && !element.closest('[inert],[aria-hidden=true]') && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden';
const items = root => [...root.querySelectorAll(selector)].filter(el => available(el) && !el.closest('.module-slot,.control-hints,.certificate-stage iframe'));

function focus(el) {
  if (!el) return;
  el.focus({preventScroll:true});
  el.scrollIntoView({block:'nearest',inline:'nearest',behavior:'instant'});
}

function entry() {
  const root = scope();
  return root.querySelector('.pad-editor button,.module-scroll,.detail-reader,[aria-label="Next certificate"]:not([hidden])')
    || root.querySelector('[aria-label="Close certificate preview"]')
    || activeScreen()?.querySelector('.game-rail button[aria-pressed=true],.skill-tabs button[aria-pressed=true],.timeline-list button[aria-pressed=true],.school-fan button[aria-pressed=true],.player-stats button,.certificate-grid button,#name')
    || root.querySelector('nav [aria-current]');
}

// Prefer candidates in the same row/column before diagonal movement.
function neighbor(origin, key, candidates) {
  const x = key === 'ArrowRight' || key === 'ArrowLeft';
  const sign = ['ArrowRight','ArrowDown'].includes(key) ? 1 : -1;
  const rect = origin.getBoundingClientRect();
  let winner, best = Infinity;
  for (const element of candidates) {
    if (element === origin) continue;
    const to = element.getBoundingClientRect();
    const dx = to.left + to.width/2 - rect.left - rect.width/2;
    const dy = to.top + to.height/2 - rect.top - rect.height/2;
    const forward = sign * (x ? dx : dy);
    if (forward < 5) continue;
    const lateral = Math.abs(x ? dy : dx);
    const overlap = x ? Math.min(rect.bottom,to.bottom)-Math.max(rect.top,to.top)
      : Math.min(rect.right,to.right)-Math.max(rect.left,to.left);
    const score = forward + lateral * (overlap > 0 ? .45 : 2.6) + (overlap > 0 ? 0 : 65);
    if (score < best) {winner = element; best = score;}
  }
  return winner;
}

function PadEditor({ field, finish }) {
  const [text,setText] = useState(field.value);
  const [caps,toggle] = useState(false);
  const keys = field.id==='name' ? 'qwertyuiopasdfghjklzxcvbnm' : '1234567890qwertyuiopasdfghjkl@zxcvbnm.-_';
  const change = char => setText(value => (value + char).slice(0, field.maxLength < 0 ? Infinity : field.maxLength));
  return <div className="pad-editor" role="dialog" aria-modal="true" aria-label="Controller keyboard">
    <div>
      <h3>{field.labels[0]?.innerText}</h3>
      <output>{text || ' '}</output>
      <div className="pad-keys">{[...keys].map(ch=><button key={ch} onClick={()=>change(caps?ch.toUpperCase():ch)}>{caps?ch.toUpperCase():ch}</button>)}</div>
      <div className="pad-functions">
        <button onClick={()=>toggle(!caps)}>Shift</button>
        <button onClick={()=>change(' ')}>Space</button>
        <button onClick={()=>setText(value=>value.slice(0,-1))}>Delete</button>
        <button onClick={()=>finish(text)}>Done</button>
      </div>
    </div>
  </div>;
}

export default function ConsoleControls({screen,navigate,project,full,certificate,play}) {
  const connected = useController();
  const [usingPad,setPad] = useState(false);
  const pad = connected || usingPad;
  useEffect(()=>{
    const reset = () => {setPad(false);delete document.body.dataset.control;};
    window.addEventListener('gamepaddisconnected',reset);
    return () => window.removeEventListener('gamepaddisconnected',reset);
  },[]);
  const [field,setField] = useState(null);
  const lastFocus = useRef(null);
  const actions = useRef(null);
  const dialog = !!(project || certificate);
  const previousDialog = useRef(false);

  function finish(value) {
    if (value !== undefined) {
      const proto = field instanceof HTMLInputElement ? HTMLInputElement.prototype : HTMLTextAreaElement.prototype;
      Object.getOwnPropertyDescriptor(proto,'value').set.call(field,value);
      field.dispatchEvent(new Event('input',{bubbles:true}));
    }
    setField(null);
    focus(field);
  }

  useLayoutEffect(()=>{
    if (field) focus(document.querySelector('.pad-keys button'));
  },[field]);

  useLayoutEffect(()=>{
    if (dialog && !previousDialog.current) lastFocus.current = document.activeElement;
    const restore = !dialog && previousDialog.current && lastFocus.current?.matches(selector) && available(lastFocus.current) ? lastFocus.current : null;
    previousDialog.current = dialog;
    if (dialog || restore || document.body.dataset.control) {
      const frame=requestAnimationFrame(()=>{
        if (document.activeElement.closest('.console-bar nav') && !dialog) return;
        focus(restore || entry());
      });
      return ()=>cancelAnimationFrame(frame);
    }
  },[screen,dialog,full]);

  useLayoutEffect(()=>{
    actions.current = (key,controller) => {
      const root=scope();
      const el=document.activeElement;
      const edit=el.matches('input,textarea');
      const horizontal=['ArrowLeft','ArrowRight'].includes(key);
      const delta=['ArrowLeft','ArrowUp','prev'].includes(key)?-1:1;
      const get = query => root.querySelector(query);
      const move = element => { if(element && element!==el){focus(element);play('hover');} };
      const module = dir => get(dir<0?'[aria-label="Previous module"]':'[aria-label="Next module"]')?.click();
      const cert = dir => get(dir<0?'[aria-label="Previous certificate"]':'[aria-label="Next certificate"]')?.click();
      const picker = get('.category-picker[open]');
      if (key==='filter') {
        if (picker) picker.close();
        else if (!dialog && screen==='projects') get('.filter-trigger')?.click();
        return;
      }
      if (picker) {
        const options = [...picker.querySelectorAll('.category-options button')];
        const i = options.indexOf(el);
        if (key==='back') picker.close();
        else if (key==='select') (picker.contains(el) ? el : options[0]).click();
        else {
          const jump = key==='ArrowDown' || key==='ArrowUp' ? 2 : 1;
          move(options[i<0 ? 0 : (i+delta*jump+options.length)%options.length]);
        }
        return;
      }
      if (key==='back') {
        if(field) finish();
        else if(edit) { el.blur(); focus(document.querySelector('.console-bar nav [aria-current]')); }
        else if(get('.module-zoom')) get('.zoom-stage > button').click();
        else if(project) get('[data-back]').click();
        else if(certificate) (get('[aria-label="Exit fullscreen"]') || get('[aria-label="Close certificate preview"]')).click();
        else if(get('.game-grid')) get('[aria-label="Project grid"]').click();
        else if(screen!=='projects') navigate('projects');
        else move(entry());
        return;
      }
      if(key==='next'||key==='prev'){
        if(field) return;
        if (project) module(delta);
        else if (certificate) cert(delta);
        else {
          const n=destinations.findIndex(([id])=>id===screen);
          navigate(destinations[(n+delta+destinations.length)%destinations.length][0]);
          if (el.closest('.console-bar nav')) el.blur();
        }
        return;
      }
      if(key==='cycle'||key==='reverse') {
        const all=items(root);
        move(all[(all.indexOf(el)+(key==='cycle'?1:-1)+all.length)%all.length]);
        return;
      }
      const valid = root.contains(el) && available(el) && el.matches(selector);
      const current = valid ? el : entry();
      if(!current) return;
      if(key==='select'){
        if(get('.module-zoom')) {get('.zoom-stage > button').click();return;}
        if(current.matches('input,textarea')) {
          if(controller) setField(current); else current.focus();
        } else if(current.matches('.module-scroll')) {
          const video=get('.module-slot[data-front=true] video');
          if(video) video.paused ? video.play().catch(()=>{}) : video.pause();
          else get('.module-slot[data-front=true] button')?.click();
        } else if(current.matches('video')) current.paused ? current.play().catch(()=>{}) : current.pause();
        else if(current.matches('select')) {
          current.selectedIndex=(current.selectedIndex+1)%current.length;
          current.dispatchEvent(new Event('change',{bubbles:true}));
        } else current.click();
        return;
      }
      if(!directions.includes(key))return;
      if(!dialog && !field && key==='ArrowUp' && (!valid || current.closest('.library-head,.featured-builds'))) {
        move(get('.console-bar nav [aria-current]'));return;
      }
      if(horizontal && current.closest('.orb-shell')){
        const globe=current.closest('.orb-shell');
        globe.querySelector(delta<0?'.orb-controls button:first-child':'.orb-controls button:last-child').click();
        play('hover');
        return;
      }
      if(horizontal && current.closest('.journey-controls,.journey .timeline-list,.school-fan')){
        const controls=current.closest('.journey').querySelector('.journey-controls');
        const button=controls.querySelector(delta<0?'button:first-child':'button:last-child');
        button.click();
        if(current.closest('.journey-controls')) focus(button);
        play('hover');
        return;
      }
      if(!valid && !(horizontal && current.closest('.rail-frame'))) { move(current);return; }
      if(get('.module-zoom')) {
        get('.module-zoom').scrollBy(horizontal?delta*120:0,horizontal?0:delta*120);
        return;
      }
      if(horizontal && current.closest('.library-head,.module-controls,.device-options')){
        const row=items(current.closest('.library-head,.module-controls,.device-options'));
        move(row[(row.indexOf(current)+delta+row.length)%row.length]);
        return;
      }
      if(certificate && horizontal) {
        cert(delta);
        if(current.closest('.award-strip')) requestAnimationFrame(()=>focus(get('.award-strip [aria-pressed=true]')));
        return;
      }
      if(current.closest('.console-bar nav')) {
        if(horizontal){
          const list=[...current.parentElement.children];
          const next=list[(list.indexOf(current)+delta+list.length)%list.length];
          focus(next);next.click();return;
        }
        move(delta<0?get('.sound-toggle'):entry());return;
      }
      if(current.closest('.rail-frame .game-rail') && horizontal){
        const list=[...current.parentElement.children];
        const next=list[(list.indexOf(current)+delta+list.length)%list.length];
        if(next!==current){next.click();next.focus({preventScroll:true});}
        return;
      }
      if(current.closest('.filmstrip') && horizontal){
        const next=delta>0?current.nextElementSibling:current.previousElementSibling;
        if(next){focus(next);next.click();}
        return;
      }
      if(current.closest('.device-options')) {
        move(delta>0?get('.module-scroll'):get('.hub-tabs [aria-pressed=true]') || get('[data-back]'));return;
      }
      if(current.matches('.module-scroll')){
        if(horizontal){module(delta);return;}
        if(delta<0){move(get('.device-options [aria-pressed=true]') || get('.hub-tabs [aria-pressed=true]') || get('[data-back]'));return;}
        move(get('.module-controls select'));return;
      }
      if(current.matches('.detail-reader') && !horizontal){
        if(delta<0 && root.scrollTop<3) move(get('.hub-tabs [aria-pressed=true]'));
        else root.scrollBy({top:delta*root.clientHeight*.52,behavior:'instant'});
        return;
      }
      if(current.closest('.hub-tabs') && key==='ArrowDown'){move(get('.device-options [aria-pressed=true]') || entry());return;}
      if(current.closest('.module-controls') && !horizontal){
        move(delta<0?get('.module-scroll'):get('.filmstrip [aria-pressed=true]'));return;
      }
      if(current.closest('.filmstrip') && key==='ArrowUp'){move(get('.module-controls select'));return;}
      if(current.closest('.rail-frame .game-rail') && key==='ArrowDown'){move(get('.launch'));return;}
      if(current.closest('.rail-frame .game-rail') && key==='ArrowUp'){move(get('.filter-trigger'));return;}
      if(current.closest('.library-head') && key==='ArrowDown'){move(entry());return;}
      if(edit && !horizontal){
        const fields=items(activeScreen()).filter(item=>item.matches('#name,#email,#note,button[type=submit]'));
        const next=fields[fields.indexOf(current)+delta];
        if(next || delta<0){move(next || get('.console-bar nav [aria-current]'));return;}
      }
      if(current.matches('.launch') && key==='ArrowUp'){move(entry());return;}
      if(current.closest('.console-bar') && key==='ArrowDown'){move(entry());return;}
      const target=neighbor(current,key,items(root));
      if(target) move(target);
      else if(!dialog && !field && key==='ArrowUp') move(get('.console-bar nav [aria-current]'));
      else if(!horizontal) (dialog?root:activeScreen())?.scrollBy(0,delta*140);
    };
  });

  useEffect(()=>{
    const input = (action,controller=false)=>{
      document.body.dataset.control=controller?'pad':'keys';
      setPad(controller);
      actions.current(action,controller);
    };
    const keyboard = e=>{
      if(e.target.closest?.('.volume-control,.sti-gallery') || (e.key!=='Escape' && e.target.closest?.('media-controller'))) return;
      if(e.altKey||e.ctrlKey||e.metaKey||e.isComposing) return;
      if(e.key==='Tab'){
        if(document.querySelector('.pad-editor,.certificate-viewer:not([inert])')){
          e.preventDefault();
          input(e.shiftKey?'reverse':'cycle');
        } else {document.body.dataset.control='keys';setPad(false);}
        return;
      }
      if(e.target.matches('input,textarea') && e.key!=='Escape'){
        if(e.shiftKey || !['ArrowUp','ArrowDown'].includes(e.key))return;
        if(e.target.matches('textarea') && (e.key==='ArrowUp'?e.target.selectionStart>0:e.target.selectionEnd<e.target.value.length))return;
      }
      if(e.target.matches('select') && e.key===' ')return;
      const action=({Enter:'select',' ':'select',Escape:'back',Backspace:'back',PageDown:'next',PageUp:'prev'})[e.key] || (directions.includes(e.key) && e.key);
      if(!action)return;
      e.preventDefault();
      e.stopPropagation();
      if(!e.repeat || directions.includes(action)) input(action);
    };
    const pointer=()=>{delete document.body.dataset.control;setPad(false);};
    let previous='',repeatAt=0,ready=false;
    const poll=()=>{
      if(document.hidden)return;
      let pads;
      try {pads=navigator.getGamepads?.();} catch {return;}
      if(!pads)return;
      let action='';
      for(const device of pads){
        if(!device)continue;
        const pressed=i=>device.buttons[i]?.pressed;
        const [x=0,y=0,rx=0,ry=0]=device.axes;
        if(Math.abs(ry)>.35 || Math.abs(rx)>.35) {
          const root=scope();
          const scroller=root.querySelector('.module-zoom') || (root.matches('.project-hub,.pad-editor')?root:activeScreen());
          scroller?.scrollBy(rx*18,ry*18);
        }
        action=pressed(0)?'select':pressed(1)?'back':pressed(4)?'prev':pressed(5)?'next':pressed(2)?'cycle':pressed(3)?'filter':
          pressed(12)?'ArrowUp':pressed(13)?'ArrowDown':pressed(14)?'ArrowLeft':pressed(15)?'ArrowRight':
          Math.max(Math.abs(x),Math.abs(y))<.56?'':Math.abs(x)>Math.abs(y)?(x<0?'ArrowLeft':'ArrowRight'):(y<0?'ArrowUp':'ArrowDown');
        if(action)break;
      }
      if(!action)ready=true;
      const now=performance.now();
      if(ready && action && (action!==previous || (directions.includes(action) && now>=repeatAt))){
        input(action,true);
        repeatAt=now+(action===previous?145:390);
      }
      previous=action;
    };
    window.addEventListener('keydown',keyboard,true);
    window.addEventListener('pointerdown',pointer,true);
    const stopPolling=watchGamepads(poll,32);
    return ()=>{
      stopPolling();delete document.body.dataset.control;
      window.removeEventListener('keydown',keyboard,true);
      window.removeEventListener('pointerdown',pointer,true);
    };
  },[]);

  return <>
    {field && <PadEditor field={field} finish={finish}/>}
    <div className="control-hints" data-pad={pad} aria-label="Controls">
      <span><kbd>{pad?'D-pad':'← ↑ ↓ →'}</kbd> Move</span>
      <span><kbd>{pad?'L1 / R1':'PgUp / PgDn'}</kbd> {project?'Modules':certificate?'Certificates':'Screens'}</span>
      {pad && !dialog && screen==='projects' && <span className="filter-hint"><kbd><PadGlyph shape="triangle"/></kbd> Filter</span>}
      {pad && <span><kbd><PadGlyph shape="square"/></kbd> Next control</span>}
      <span><kbd>{pad?<PadGlyph shape="cross"/>:'Enter' }</kbd> Select</span>
      <button tabIndex={-1} onClick={()=>actions.current('back',pad)}><kbd>{pad?<PadGlyph shape="circle"/>:'Esc' }</kbd> Back</button>
    </div>
  </>;
}
