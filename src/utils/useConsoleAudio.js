import { useCallback, useEffect, useRef, useState } from 'react';

const storageKey = 'kuraisler-muted';
// Frequency, start offset, decay and peak gain. All cues are synthesized locally.
const cues = {
  // Soft Dmaj9 swell, four glass tones and a descending handoff.
  startup: [
    [146.83,0,1.86,.064], [220,.04,1.68,.043], [293.66,.08,1.52,.036],
    [369.99,.13,1.42,.03], [370.8,.14,1.36,.014], [659.25,.18,1.23,.012],
  ],
  glyphs: [440,554.37,659.25,880].map((hz,i)=>[hz,i*.065,.54,.025]),
  glint: [[1108.73,0,.68,.014],[1318.51,.055,.56,.009]],
  dock: [[440,0,.42,.024],[293.66,.055,.52,.036],[146.83,.1,.48,.028]],
  hover: [[988, 0, .078, .023], [1480, .008, .064, .008]],
  navigate: [[330, 0, .21, .044], [494, .035, .24, .032], [740, .075, .28, .016]],
  select: [[554, 0, .16, .038], [831, .045, .26, .032]],
  open: [[370, 0, .26, .05], [554, .055, .32, .036], [1109, .09, .38, .019]],
  back: [[494, 0, .12, .035], [330, .04, .19, .025]],
};

const intro = [[50,'startup'],[225,'glyphs'],[720,'glint'],[1400,'dock']];


export function useConsoleAudio(screen, project) {
  const [muted, setMuted] = useState(() => {
    try { return localStorage.getItem(storageKey) === 'true'; } catch { return false; }
  });
  const [volume,setVolume]=useState(()=>{
    try {
      const saved=Number(localStorage.getItem('kuraisler-volume') ?? 100);
      return Number.isFinite(saved) ? Math.min(100,Math.max(0,saved)) : 100;
    } catch {return 100;}
  });
  const audio = useRef(null);
  const lastHover = useRef(-Infinity);
  const previous = useRef({ screen, project });

  const unlock = useCallback(() => {
    try {
      const Context = window.AudioContext || window.webkitAudioContext;
      if (!Context) return;
      if (!audio.current) {
        const context = new Context();
        const master = context.createGain();
        master.gain.value=volume/100;
        master.connect(context.destination);
        audio.current = { context, master };
      }
      const { context } = audio.current;
      if (context.state !== 'running') context.resume().catch(() => {});
      return audio.current;
    } catch { return null; }
  }, [volume]);

  useEffect(() => {
    if (muted) return;
    const prime = () => {
      unlock();
      if (audio.current?.context.state === 'running') detach();
    };
    const events = ['pointerdown', 'pointerup', 'keydown'];
    const detach = () => events.forEach(name => window.removeEventListener(name, prime, true));
    events.forEach(name => window.addEventListener(name, prime, true));
    return detach;
  }, [muted, unlock]);

  useEffect(() => () => {
    audio.current?.context.close().catch(() => {});
    audio.current = null;
  }, []);

  const play = useCallback((cue,offset=0) => {
    if (muted || document.hidden) return;
    if (cue === 'hover') {
      if (performance.now() - lastHover.current < 75) return;
      lastHover.current = performance.now();
    }
    // Skip blocked beats instead of queuing a late chord after the splash exits.
    const startup = ['glyphs','startup','glint','dock'].includes(cue);
    const system = startup ? unlock() : audio.current;
    if (system?.context.state !== 'running') return;
    const {context, master} = system;
    for (const [hz, delay, length, peak] of cues[cue]) {
      const oscillator = context.createOscillator();
      const envelope = context.createGain();
      const t = context.currentTime + delay + offset;
      oscillator.frequency.setValueAtTime(hz * .985, t);
      oscillator.frequency.exponentialRampToValueAtTime(hz, t + .025);
      envelope.gain.setValueAtTime(0, t);
      envelope.gain.linearRampToValueAtTime(peak, t + (startup ? .047 : .008));
      envelope.gain.exponentialRampToValueAtTime(.00001, t + length);
      oscillator.connect(envelope).connect(master);
      oscillator.start(t);
      oscillator.stop(t + length);
    }
  }, [muted, unlock]);

  useEffect(() => {
    const last = previous.current;
    previous.current = { screen, project };
    if (project !== last.project) play(project ? 'open' : 'back');
    else if (screen !== last.screen) play('navigate');
  }, [screen, project, play]);

  function changeVolume(value) {
    const system=unlock();
    system?.master.gain.setTargetAtTime(value/100,system.context.currentTime,.012);
    setVolume(value);
    setMuted(false);
    try {
      localStorage.setItem('kuraisler-volume',String(value));
      localStorage.setItem(storageKey,'false');
    } catch { /* session only */ }
  }

  function toggleMute() {
    if (!volume) return changeVolume(50);
    const system = muted ? unlock() : audio.current;
    if (system) system.master.gain.setTargetAtTime(muted ? volume/100 : 0, system.context.currentTime, .005);
    try { localStorage.setItem(storageKey, String(!muted)); } catch { /* session only */ }
    setMuted(!muted);
  }

  // Autoplay may leave resume() pending until a later user gesture.
  // Check the caller is still active before scheduling anything.
  async function replayIntro(allowed = () => true) {
    if (muted || !volume || document.hidden) return false;
    const system=unlock();
    if (!system) return false;
    const {context}=system;
    if (context.state !== 'running') {
      try { await context.resume(); } catch { return false; }
    }
    if (context.state !== 'running' || document.hidden || system!==audio.current ||
        (typeof allowed==='function' && !allowed())) return false;
    intro.forEach(([ms,cue])=>play(cue,ms/1000));
    return true;
  }

  return { play, replayIntro, muted, toggleMute, volume, changeVolume };
}
