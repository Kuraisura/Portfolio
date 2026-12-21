import { useEffect, useState } from 'react';
import './player.css';

export default function VideoPlayer({src,poster,title='Project video',preload='metadata',onReady}) {
  const [ready,setReady]=useState(false);
  useEffect(()=>{
    let active=true;
    import('media-chrome').then(()=>{if(active)setReady(true);}).catch(()=>setReady(false));
    return ()=>{active=false;};
  },[]);
  return <media-controller className="portfolio-player view-only-player" onContextMenu={e=>e.preventDefault()}>
    <video slot="media" controls={!ready} playsInline src={src} poster={poster} aria-label={title}
      preload={preload} onCanPlay={onReady} controlsList="nodownload" />
    {ready && <>
      <media-loading-indicator slot="centered-chrome"/>
      <media-play-button slot="centered-chrome" className="player-start"/>
      <media-control-bar>
        <media-play-button/>
        <media-time-display/>
        <media-time-range/>
        <media-duration-display/>
        <media-mute-button/>
        <media-volume-range/>
        <media-playback-rate-button/>
        <media-fullscreen-button/>
      </media-control-bar>
    </>}
  </media-controller>;
}
