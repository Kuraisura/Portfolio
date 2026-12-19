import { createElement, useState } from 'react';
import { ArrowUpRight, Github, Linkedin, Facebook, Youtube } from 'lucide-react';
import { SiTiktok, SiTryhackme, SiSteam, SiRoblox, SiDiscord } from 'react-icons/si';
import { tiltProps } from '../utils/tilt';

const profiles = [
  ['GitHub',Github,'https://github.com/Kuraisura'],
  ['LinkedIn',Linkedin,'https://www.linkedin.com/in/mark-crysler-baddo-b14999364/'],
  ['Facebook',Facebook,'https://www.facebook.com/cryslerr/'],
  ['YouTube',Youtube,'https://www.youtube.com/@RyoshuYT'],
  ['TryHackMe',SiTryhackme,'https://tryhackme.com/p/kuraisler.dev'],
  ['TikTok',SiTiktok,'https://www.tiktok.com/@cryslerhb_'],
  ['Steam',SiSteam,'https://steamcommunity.com/id/ryoshuyt_/'],
  ['Roblox',SiRoblox,'https://www.roblox.com/users/77960730/profile'],
  ['Discord',SiDiscord,'https://discord.com/users/963375563001720852']
];

function ProfileLink({ profile }) {
  const [label,Icon,href] = profile;
  return <a {...tiltProps(8)} href={href} target="_blank" rel="noopener noreferrer" className="social-tile" data-platform={label}>
    <span>{createElement(Icon,{size:20,'aria-hidden':true})}</span>{label}<ArrowUpRight className="social-launch" size={15}/>
  </a>;
}

export default function ProfileDeck() {
  const [group,setGroup]=useState('All');
  const visible = group==='All' ? profiles : group==='Gaming' ? profiles.slice(6) : profiles.slice(0,6);
  return <aside className="player-card">
    <div className="player-photo tilt-surface" {...tiltProps(7)}>
      <img src="/Portfolio/profile.jpg" alt="Mark Crysler Baddo"/>
    </div>
    <nav className="profile-links" aria-label="Social profiles">
      <div className="profile-filters">
        {['All','Social','Gaming'].map(name=><button key={name} aria-pressed={group===name} onClick={()=>setGroup(name)}>{name}</button>)}
      </div>
      <div className="social-deck" key={group}>
        {visible.map(profile=><ProfileLink key={profile[0]} profile={profile}/>)}
      </div>
    </nav>
  </aside>;
}
