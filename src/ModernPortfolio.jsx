import React, { useState, useEffect } from 'react';
import { projects } from './data/projects';
import ProjectViewer from './components/ProjectViewer';
import ConsoleControls from './components/ConsoleControls';
import ProjectConsole, { ConsoleNav } from './components/ProjectConsole';
import Startup from './components/Startup';
import { useConsoleAudio } from './utils/useConsoleAudio';
import ReactPlayer from 'react-player';
import { SiTiktok, SiTryhackme } from 'react-icons/si';
import { destinations, resolveScreen } from './data/destinations';
import { ScreenStage, SkillsScreen, TimelineScreen } from './components/Screens';
import { createClient } from '@supabase/supabase-js';
import { Filter } from 'bad-words';
import { MotionConfig, useReducedMotion } from 'motion/react';
import { 
  ArrowUpRight, 
  Github, 
  Linkedin, 
  Facebook,
  Youtube,
  Mail, 
  CheckCircle2, 
  X,
  Trophy,
  Send,
  AlertCircle,
  Phone,
  Sun,
  Moon,
  ChevronLeft,
  ChevronRight,
  Eye,
} from 'lucide-react';

const supabase = createClient(
  import.meta.env.VITE_SUPABASE_URL || 'https://ovyhqiyiinbbobbwafnf.supabase.co',
  import.meta.env.VITE_SUPABASE_ANON || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im92eWhxaXlpaW5iYm9iYndhZm5mIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODkwNzkzNDEsImV4cCI6MjEwNDY1NTM0MX0.QMf2RYeEaEivw1VJvhpHFMRW0uUvCVu9wc1eFRo2rHg'
);

const badWordsFilter = new Filter();
function ViewOnlyVideo({ src, onReady }) {
  const playerRef = React.useRef(null);
  const securePlayer = () => {
    const player = playerRef.current;
    player?.setAttribute?.('controlsList', 'nodownload noplaybackrate');
    player?.setAttribute?.('disablePictureInPicture', '');
    player?.setAttribute?.('disableRemotePlayback', '');
    onReady?.();
  };

  return (
    <div className="view-only-player" onContextMenu={(event) => event.preventDefault()}>
      <ReactPlayer
        ref={playerRef}
        src={src}
        controls
        playsInline
        preload="metadata"
        disablePictureInPicture
        disableRemotePlayback
        onReady={securePlayer}
        onLoadStart={securePlayer}
        width="100%"
        height="100%"
      />
    </div>
  );
}
badWordsFilter.addWords(
  'putangina', 'putcha', 'puta', 'gago', 'gagu', 'tanga', 'boboca', 'bobo',
  'leche', 'leching', 'peste', 'punyeta', 'damuho', 'hayop', 'haynako',
  'animal', 'animalsuka', 'suka', 'tortang', 'kupal', 'kupalmo', 'ulol',
  'ululer', 'ogag', 'ttp', 'bwiset', 'pucha', 'yawa', 'damo',
  'coño', 'pendejo', 'cabrón', 'mierda', 'joder', 'carajo', 'chinga',
  'estúpido', 'imbecil', 'idiota', 'basura', 'maldito', 'maldita',
  'hijo de puta', 'hijueputa', 'marica', 'maricon', 'maricón',
  'gringo', 'naco', 'fresa', 'mamon', 'mamón', 'cabron', 'pendeja',
  'fuck', 'shit', 'ass', 'bitch', 'damn', 'hell', 'crap', 'dick',
  'bastard', 'dumbass', 'motherfucker', 'sonofabitch', 'asshole',
  'dumbass', 'jackass', 'douchebag', 'dickhead', 'piss', 'cock',
  'pussy', 'tits', 'whore', 'slut', 'nigger', 'nigga', 'faggot',
  'retard', 'retarded', 'stupid', 'idiot', 'moron', 'dunce',
  'puto', 'puta', 'maricon', 'joto', 'pinche', 'cabron', 'pendejo',
  'estupido', 'idiota', 'maldito', 'maldita', 'concha', 'forro',
  'boludo', 'boluda', 'pelotudo', 'pelotuda', 'garca', 'hijo de mil',
  'malparido', 'gonorrea', 'hptas', 'hp', 'cts', 'mrfk',
  'weon', 'weona', 'hueon', 'huevón', 'wea', 'csm', 'ctm',
  'stfu', 'gtfo', 'wtf', 'af', 'lmao', 'smh'
);

const PROJECT_THUMBNAILS = Object.freeze({
  'Chrono Android': '/Portfolio/OfficialThumbnails/optimized/ChronoAndroid.webp',
  'Chrono Desktop': '/Portfolio/OfficialThumbnails/optimized/ChronoDesktop.webp',
  JournalEase: '/Portfolio/OfficialThumbnails/optimized/JournalEase.webp',
  Musikk: '/Portfolio/OfficialThumbnails/optimized/Musikk.webp',
  'Neural Lens': '/Portfolio/OfficialThumbnails/optimized/NeuralLens.webp',
  'Pet Haven': '/Portfolio/OfficialThumbnails/optimized/PetHaven.webp',
  Raiko: '/Portfolio/OfficialThumbnails/optimized/Raiko.webp',
  'RN Ready': '/Portfolio/OfficialThumbnails/optimized/RNReady.webp',
  SeismicWatch: '/Portfolio/OfficialThumbnails/optimized/SeismicWatch.webp',
  'Silid 1201': '/Portfolio/OfficialThumbnails/optimized/Silid1201.webp',
  'St. Benedict Hospital Management System': '/Portfolio/OfficialThumbnails/optimized/StBenedict.webp',
  'STIRAMS Web': '/Portfolio/OfficialThumbnails/optimized/STIRAMSWeb.webp',
  'STIRAMS WPF': '/Portfolio/OfficialThumbnails/optimized/STIRAMSWPF.webp',
  STITimer: '/Portfolio/OfficialThumbnails/optimized/STITimer.webp',
  Wiz: '/Portfolio/OfficialThumbnails/optimized/Wiz.webp',
  'YT Converter': '/Portfolio/OfficialThumbnails/optimized/YTConverter.webp'
});

const getProjectArtwork = (project) => project.logo || PROJECT_THUMBNAILS[project.title] || project.screenshots?.[0] || project.image;

// Stable slug used by shareable deep links: https://kuraisler.xyz/projects/wiz
const projectSlug = (title) => String(title || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

// Canonical URL for a project view (optionally the fullscreen gallery).
const projectSharePath = (project, fullscreen = false) =>
  `/projects/${projectSlug(project?.title)}${fullscreen ? '/fullscreen' : ''}`;

// /projects/wiz · /projects/wiz/fullscreen · legacy #projects/wiz aliases.
const PROJECT_PATH_ROUTE = /^\/projects(?:\/([^/?#]+))?(\/fullscreen)?\/?$/;
const PROJECT_HASH_ROUTE = /^projects(?:\/([^/?#]+))?(\/fullscreen)?$/;

const readProjectRoute = () => {
  const pathMatch = PROJECT_PATH_ROUTE.exec(window.location.pathname);
  if (pathMatch) {
    return { slug: pathMatch[1] ? decodeURIComponent(pathMatch[1]).toLowerCase() : null, fullscreen: Boolean(pathMatch[2]) };
  }
  const hashMatch = PROJECT_HASH_ROUTE.exec(window.location.hash.slice(1));
  if (hashMatch) {
    return { slug: hashMatch[1] ? decodeURIComponent(hashMatch[1]).toLowerCase() : null, fullscreen: Boolean(hashMatch[2]) };
  }
  return null;
};

const absoluteSiteUrl = (path) => {
  if (!path) return undefined;
  if (/^https?:\/\//i.test(path)) return path;
  return `${window.location.origin}${path.startsWith('/') ? '' : '/'}${path}`;
};
const readCurrentView = () => {
  const route = readProjectRoute();
  const project = route?.slug && projects.find(p => projectSlug(p.title) === route.slug);
  return {
    section: route ? 'projects' : resolveScreen(window.location.hash.slice(1)),
    project: project || null,
    fullscreen: Boolean(project && route.fullscreen)
  };
};

const ModernPortfolio = () => {
  const [initialView] = useState(readCurrentView);
  const getInitialTheme = () => {
    let savedTheme = null;
    try { savedTheme = window.localStorage.getItem('portfolio-theme'); } catch { /* storage can be blocked on mobile */ }
    if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme;
    return 'dark';
  };
  const [activeTab, setActiveTab] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'
  const [theme, setTheme] = useState(getInitialTheme);
  const [consoleId, setConsoleId] = useState(initialView.project?.id ?? null);
  const [selectedProject, setSelectedProject] = useState(initialView.project);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [fullscreenMode, setFullscreenMode] = useState(initialView.fullscreen);
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const certSwipeX = React.useRef(0);

  const certificates = React.useMemo(() => [
    {
      id: "cert-01",
      name: "Google IT Support Professional Certificate",
      issuer: "Coursera",
      issueDate: "2026",
      expirationDate: "None",
      credentialId: "BS1RNYXX33UX",
      credentialUrl: "https://www.coursera.org/account/accomplishments/professional-cert/BS1RNYXX33UX",
      imageFile: "Coursera BS1RNYXX33UX.png",
      pdfFile: "Coursera BS1RNYXX33UX.pdf"
    },
    {
      id: "cert-02",
      name: "Cyber Security 101 Certificate",
      issuer: "TryHackMe",
      issueDate: "December 2025",
      expirationDate: "December 2028",
      credentialId: "THM-J9VDC478VD",
      credentialUrl: "https://tryhackme.com/certificate/THM-J9VDC478VD",
      imageFile: "THM-J9VDC478VD.png",
      pdfFile: "THM-J9VDC478VD.pdf"
    },
    {
      id: "cert-03",
      name: "Advent of Cyber 2025",
      issuer: "TryHackMe",
      issueDate: "December 2025",
      expirationDate: "December 2028",
      credentialId: "THM-LILQEVPEOT",
      credentialUrl: "https://tryhackme-certificates.s3-eu-west-1.amazonaws.com/THM-LILQEVPEOT.pdf",
      imageFile: "THM-LILQEVPEOT.png",
      pdfFile: "THM-LILQEVPEOT.pdf"
    },
    {
      id: "cert-04",
      name: "Pre Security Certificate",
      issuer: "TryHackMe",
      issueDate: "December 2025",
      expirationDate: "December 2028",
      credentialId: "THM-WG2PKAMX71",
      credentialUrl: "https://tryhackme.com/certificate/THM-WG2PKAMX71",
      imageFile: "THM-WG2PKAMX71.png",
      pdfFile: "THM-WG2PKAMX71.pdf"
    },
    {
      id: "cert-05",
      name: "Systems Administration",
      issuer: "STI College Santa Rosa",
      issueDate: "June 24, 2023",
      expirationDate: "None",
      credentialId: "None",
      credentialUrl: "https://drive.google.com/file/d/1jfXa_wZpDPzYskv8wagWrz9LXVu91knK/view?usp=sharing"
    },
    {
      id: "cert-06",
      name: "First Line Support Certificate",
      issuer: "ServiceDesk Simulator",
      issueDate: "2026",
      expirationDate: "None",
      credentialId: "n378vfbYsjbrlp6WPes7PkOvJ6z1",
      credentialUrl: "https://servicedesk-simulator.com/verify/n378vfbYsjbrlp6WPes7PkOvJ6z1/first_line_support",
      imageFile: "first-line-support-certificate.png"
    },
    {
      id: "cert-07",
      name: "Help Desk Technician Certificate",
      issuer: "ServiceDesk Simulator",
      issueDate: "2026",
      expirationDate: "None",
      credentialId: "n378vfbYsjbrlp6WPes7PkOvJ6z1",
      credentialUrl: "https://servicedesk-simulator.com/verify/n378vfbYsjbrlp6WPes7PkOvJ6z1/help_desk_technician",
      imageFile: "help-desk-technician-certificate.png"
    },
    {
      id: "cert-08",
      name: "IT Support Foundations Certificate",
      issuer: "ServiceDesk Simulator",
      issueDate: "2026",
      expirationDate: "None",
      credentialId: "n378vfbYsjbrlp6WPes7PkOvJ6z1",
      credentialUrl: "https://servicedesk-simulator.com/verify/n378vfbYsjbrlp6WPes7PkOvJ6z1/it_support_foundations",
      imageFile: "it-support-foundations-certificate.png"
    },
    {
      id: "cert-09",
      name: "Love at First Breach",
      issuer: "TryHackMe",
      issueDate: "2026",
      expirationDate: "2029",
      credentialId: "THM-3CKQ2SIEX3",
      credentialUrl: "https://tryhackme-certificates.s3-eu-west-1.amazonaws.com/THM-3CKQ2SIEX3.pdf",
      imageFile: "THM-3CKQ2SIEX3.png",
      pdfFile: "THM-3CKQ2SIEX3.pdf"
    },
    {
      id: "cert-10",
      name: "Hacker Holidays Participation",
      issuer: "TryHackMe",
      issueDate: "2026",
      expirationDate: "2029",
      credentialId: "THM-MCQ79KBFWB",
      credentialUrl: "https://tryhackme-certificates.s3-eu-west-1.amazonaws.com/THM-MCQ79KBFWB.pdf",
      imageFile: "THM-MCQ79KBFWB.png",
      pdfFile: "THM-MCQ79KBFWB.pdf"
    },
    {
      id: "cert-11",
      name: "Computer Hardware Basics",
      issuer: "Cisco Networking Academy",
      issueDate: "September 21, 2026",
      expirationDate: "None",
      credentialId: "25e654ca-689d-4176-9d3e-c4cdfe665e8",
      credentialUrl: "",
      imageFile: "ComputerHardwareBasics.png",
      pdfFile: "Computer_Hardware_Basics_certificate_kuraisler-dev-gmail-com_25e654ca-689d-4176-9d3e-c4cdfe665e8.pdf"
    },
    {
      id: "cert-12",
      name: "Networking Basics",
      issuer: "Cisco Networking Academy",
      issueDate: "September 29, 2026",
      expirationDate: "None",
      credentialId: "e10b255b-9480-4439-bb7d-e57b0246c0bb",
      credentialUrl: "",
      imageFile: "NetworkingBasics.png",
      pdfFile: "Networking_Basics_certificate_kuraisler-dev-gmail-com_e10b255b-9480-4439-bb7d-e57b0246c0bb.pdf"
    },
    {
      id: "cert-13",
      name: "Operating Systems Basics",
      issuer: "Cisco Networking Academy",
      issueDate: "September 29, 2026",
      expirationDate: "None",
      credentialId: "6857240f-dcd2-4427-b18e-5ebec4ae750b",
      credentialUrl: "",
      imageFile: "OperatingSystemsBasics.png",
      pdfFile: "Operating_Systems_Basics_certificate_kuraisler-dev-gmail-com_6857240f-dcd2-4427-b18e-5ebec4ae750b.pdf"
    }
  ], []);
  const [issuer,setIssuer] = useState('');
  const awards = React.useMemo(()=>certificates.filter(cert=>!issuer || cert.issuer===issuer),[issuer,certificates]);
  const goCertificate = React.useCallback((dir) => {
    setSelectedCertificate((cur) => {
      if (!cur) return cur;
      const idx = awards.findIndex(c => c.id === cur.id);
      return awards[(idx + dir + awards.length) % awards.length];
    });
  }, [awards]);
  const [showDevtoolsEasterEgg, setShowDevtoolsEasterEgg] = useState(false);
  const [activeSection, setActiveSection] = useState(initialView.section);
  const { play, muted, toggleMute } = useConsoleAudio(activeSection, selectedProject);
  const [draft, setDraft] = useState({});
  const reducedMotion = useReducedMotion();
  const [certPage,setCertPage] = useState(0);
  const [viewCount, setViewCount] = useState(null);


  const [formErrors, setFormErrors] = useState({});
  const [formStatus, setFormStatus] = useState('idle'); // idle, submitting, success
  const [formError, setFormError] = useState(''); // server / network failure banner
  const [selfEmailWarning, setSelfEmailWarning] = useState(null);
  const [nameGibberish, setNameGibberish] = useState(false);
  const [emailGibberish, setEmailGibberish] = useState(false);
  const [noteGibberish, setNoteGibberish] = useState(false);
  const SELF_EMAIL_WARNINGS = {
    'kuraisler.dev@gmail.com': { text: 'What do you think your doing buckaroo?' },
    'kuraisler@gmail.com': { text: "That's my email too, can you stop already", big: true }
  };
  const DEVICE_RATE_WINDOW_MS = 60 * 60 * 1000;
  const looksGibberish = (value, consonantRun = 4) => {
    const t = String(value || '').trim().toLowerCase();
    if (t.length < 6) return false;
    if (/([a-z])\1{5,}/.test(t)) return true;
    const repeatedUnit = (s) => /^(.{1,5}?)\1{2,}$/.test(s);
    if (repeatedUnit(t.replace(/\s+/g, ''))) return true;
    if (new Set(t.replace(/\s+/g, '')).size <= 2) return true;
    const localPart = t.split('@')[0];
    if (localPart !== t && repeatedUnit(localPart)) return true;
    if (/\s/.test(t)) return false;
    if (/q[bdfghjklmnpqrstvwxz]/.test(t)) return true;
    return new RegExp(`[bcdfghjklmnpqrstvwxz]{${consonantRun},}`).test(t);
  };
  const nameRef = React.useRef(null);
  const emailRef = React.useRef(null);
  const noteRef = React.useRef(null);
  const honeypotRef = React.useRef(null);
  const [started, setStarted] = useState(false);
  const selectedProjectRef = React.useRef(null);
  selectedProjectRef.current = selectedProject;


  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.body.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    themeColor?.setAttribute('content', theme === 'dark' ? '#0b1220' : '#f7f8fa');
    try { window.localStorage.setItem('portfolio-theme', theme); } catch { /* storage may be blocked */ }
  }, [theme]);

  useEffect(() => {
    const syncTheme = (event) => {
      if (event.key !== 'portfolio-theme') return;
      setTheme(event.newValue === 'dark' ? 'dark' : 'light');
    };
    window.addEventListener('storage', syncTheme);
    return () => window.removeEventListener('storage', syncTheme);
  }, []);

  const toggleTheme = () => {
    const root = document.documentElement;
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    root.classList.add('theme-changing');
    setTheme(nextTheme);
    try { window.localStorage.setItem('portfolio-theme', nextTheme); } catch { /* keep theme usable without storage */ }
    window.setTimeout(() => root.classList.remove('theme-changing'), reducedMotion ? 0 : 180);
  };

  useEffect(() => {
    // Browsers expose no dependable "DevTools opened" event. This lightweight
    // resize heuristic catches docked tools on desktop without debugger traps,
    // polling loops, blocked shortcuts, or performance penalties.
    if (window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 900) return undefined;
    let hideTimer = null;
    const detectDockedDevtools = () => {
      const widthGap = Math.max(0, window.outerWidth - window.innerWidth);
      const heightGap = Math.max(0, window.outerHeight - window.innerHeight);
      let alreadyShown = false;
      try { alreadyShown = window.sessionStorage.getItem('devtools-easter-egg') === 'shown'; } catch { /* optional storage */ }
      if (!alreadyShown && (widthGap > 220 || heightGap > 220)) {
        try { window.sessionStorage.setItem('devtools-easter-egg', 'shown'); } catch { /* optional storage */ }
        setShowDevtoolsEasterEgg(true);
        console.info('KURAI CTF: Reconnaissance noticed. The public portfolio contains clues, never production secrets.');
        hideTimer = window.setTimeout(() => setShowDevtoolsEasterEgg(false), 6500);
      }
    };
    const initialCheck = window.setTimeout(detectDockedDevtools, 400);
    window.addEventListener('resize', detectDockedDevtools, { passive: true });
    return () => {
      window.clearTimeout(initialCheck);
      if (hideTimer) window.clearTimeout(hideTimer);
      window.removeEventListener('resize', detectDockedDevtools);
    };
  }, []);

  const navigate = id => {
    if (id === activeSection) return;
    window.history.pushState(null, '', '/#' + id);
    setActiveSection(id);
  };

  useEffect(() => {
    const readScreen = () => {
      const { section, project, fullscreen } = readCurrentView();
      setSelectedCertificate(null);
      setActiveSection(section);
      if (project && project !== selectedProjectRef.current) {
        setMediaIndex(0);
        setConsoleId(project.id);
      }
      setSelectedProject(project);
      setFullscreenMode(fullscreen);
    };
    window.addEventListener('popstate', readScreen);
    window.addEventListener('hashchange', readScreen);
    return () => {
      window.removeEventListener('popstate', readScreen);
      window.removeEventListener('hashchange', readScreen);
    };
  }, []);

  // Keep the address bar shareable and canonical: opening a project writes
  // /projects/<slug> (+ /fullscreen); closing it restores the originating screen.
  useEffect(() => {
    if (selectedProject) {
      const next = projectSharePath(selectedProject, fullscreenMode);
      if (window.location.pathname !== next) window.history.replaceState(null, '', next);
    } else if (PROJECT_PATH_ROUTE.test(window.location.pathname)) {
      window.history.replaceState(null, '', '/#'+activeSection);
    }
  }, [selectedProject, fullscreenMode, activeSection]);

  // Fullscreen is a child view of the dialog — never leave it armed after the
  // dialog is dismissed (Esc, backdrop click, browser Back).
  useEffect(() => {
    if (!selectedProject && fullscreenMode) {
      setFullscreenMode(false);
    }
  }, [selectedProject, fullscreenMode]);

  // Per-view document metadata. Crawlers that execute JS (Google) index each
  // /projects/<slug> URL with its own title, description, social card and
  // canonical, so every project can rank on its own.
  useEffect(() => {
    const ORIGIN = 'https://kuraisler.xyz';
    const HOME = `${ORIGIN}/`;
    const DEFAULT_TITLE = 'Mark Crysler Baddo (Kuraisler) | Full-Stack Developer';
    const DEFAULT_DESCRIPTION =
      'Mark Crysler Baddo, known online as Kuraisler, is a Filipino full-stack developer building web, Android, desktop, IoT, Windows Forms, and Unity projects.';
    const DEFAULT_IMAGE = `${ORIGIN}/Portfolio/og-cover.jpg`;
    const DEFAULT_IMAGE_ALT = 'Mark Crysler Baddo — Kuraisler';

    const setMeta = (key, value) => {
      const el = document.head.querySelector(`meta[name="${key}"], meta[property="${key}"]`);
      if (el) el.setAttribute('content', value);
    };
    const setCanonical = (href) => {
      const el = document.head.querySelector('link[rel="canonical"]');
      if (el) el.setAttribute('href', href);
    };
    // Only the default 1200×630 card has known dimensions — drop them when the
    // image is swapped for a project screenshot of unknown size.
    const setOgImageSize = (width, height) => {
      const apply = (key, value) => {
        let el = document.head.querySelector(`meta[property="${key}"]`);
        if (!value) {
          if (el) el.remove();
          return;
        }
        if (!el) {
          el = document.createElement('meta');
          el.setAttribute('property', key);
          document.head.appendChild(el);
        }
        el.setAttribute('content', String(value));
      };
      apply('og:image:width', width);
      apply('og:image:height', height);
    };

    if (selectedProject) {
      const description = String(selectedProject.desc || selectedProject.subtitle || DEFAULT_DESCRIPTION).replace(/\s+/g, ' ').trim().slice(0, 300);
      const image = absoluteSiteUrl(selectedProject.screenshots?.[0]) || DEFAULT_IMAGE;
      // Fullscreen is the same document as the project page, so it always
      // canonicalises back to /projects/<slug> to avoid a duplicate URL.
      const canonical = absoluteSiteUrl(projectSharePath(selectedProject, false));
      const shareUrl = absoluteSiteUrl(projectSharePath(selectedProject, fullscreenMode));

      document.title = `${selectedProject.title} | Mark Crysler Baddo (Kuraisler)`;
      setMeta('description', description);
      setCanonical(canonical);
      setMeta('og:title', `${selectedProject.title} | Kuraisler`);
      setMeta('og:description', description);
      setMeta('og:url', shareUrl);
      setMeta('og:image', image);
      setMeta('og:image:alt', `${selectedProject.title} — Kuraisler`);
      setOgImageSize(null, null);
      setMeta('twitter:title', `${selectedProject.title} | Kuraisler`);
      setMeta('twitter:description', description);
      setMeta('twitter:image', image);
    } else {
      const label = destinations.find(([id]) => id === activeSection)[1];
      document.title = activeSection === 'projects' ? DEFAULT_TITLE : label + ' | Kuraisler';
      setMeta('description', DEFAULT_DESCRIPTION);
      setCanonical(HOME);
      setMeta('og:title', 'Kuraisler - Mark Crysler Baddo');
      setMeta('og:description', "Kurai's developer portfolio: web, mobile, Windows Forms, IoT, and Unity projects by Mark Crysler Baddo.");
      setMeta('og:url', HOME);
      setMeta('og:image', DEFAULT_IMAGE);
      setMeta('og:image:alt', DEFAULT_IMAGE_ALT);
      setOgImageSize(1200, 630);
      setMeta('twitter:title', 'Kuraisler - Full-Stack Developer');
      setMeta('twitter:description', 'Full-Stack Developer Portfolio - C#, .NET, React, Next.js, and more.');
      setMeta('twitter:image', DEFAULT_IMAGE);
    }
  }, [activeSection, selectedProject, fullscreenMode]);

  // Structured data for the project list — generated from the source of truth
  // so it can never drift out of sync with the portfolio itself.
  useEffect(() => {
    const item = {
      '@context': 'https://schema.org',
      '@type': 'ItemList',
      name: 'Projects by Mark Crysler Baddo (Kuraisler)',
      itemListElement: projects.map((project, index) => ({
        '@type': 'ListItem',
        position: index + 1,
        item: {
          '@type': 'SoftwareApplication',
          name: project.title,
          description: String(project.desc || project.subtitle || '').trim(),
          url: absoluteSiteUrl(projectSharePath(project)),
          applicationCategory: project.type || 'WebApplication',
          operatingSystem: project.stats?.platform || 'Cross-platform',
          image: absoluteSiteUrl(project.screenshots?.[0]),
          author: { '@id': 'https://kuraisler.xyz/#mark-crysler-baddo' },
        },
      })),
    };
    const SCRIPT_ID = 'portfolio-projects-jsonld';
    let script = document.getElementById(SCRIPT_ID);
    if (!script) {
      script = document.createElement('script');
      script.id = SCRIPT_ID;
      script.type = 'application/ld+json';
      document.head.appendChild(script);
    }
    script.textContent = JSON.stringify(item);
  }, []);

  // Blocks rubber-banding / chain-scrolling behind the open dialog so a drag
  // that hits the top or bottom edge never yanks the page underneath.
  useEffect(() => {
    const modalOpen = Boolean(selectedProject || selectedCertificate);

    if (modalOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.overscrollBehavior = 'none';
    } else {
      document.body.style.overflow = '';
      document.body.style.overscrollBehavior = '';
    }

    return () => {
      document.body.style.overflow = '';
      document.body.style.overscrollBehavior = '';
    };
  }, [selectedProject, selectedCertificate]);

  // Record this visit once, then refresh the displayed total automatically.
  useEffect(() => {
    let cancelled = false;
    let recordedLocally = false;
    const updateViewCount = async (recordView = false) => {
      try {
        const response = await fetch('/api/views', { method: recordView ? 'POST' : 'GET', cache: 'no-store' });
        if (!response.ok || !response.headers.get('content-type')?.includes('application/json')) throw new Error('Views API unavailable');
        const data = await response.json();
        if (!cancelled && Number.isFinite(data.views)) setViewCount(data.views);
      } catch {
        if (recordView && !recordedLocally) {
          recordedLocally = true;
          await supabase.from('portfolio_views').insert({ user_agent: navigator.userAgent || '' });
        }
        const { data, error } = await supabase.rpc('get_portfolio_view_count');
        const count = Number(data);
        if (!cancelled && !error && Number.isFinite(count)) setViewCount(count);
      }
    };
    updateViewCount(true);
    const interval = window.setInterval(() => updateViewCount(false), 5000);
    const refreshWhenVisible = () => {
      if (document.visibilityState === 'visible') updateViewCount(false);
    };
    document.addEventListener('visibilitychange', refreshWhenVisible);
    return () => {
      cancelled = true;
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', refreshWhenVisible);
    };
  }, []);

  const OWNER_NAME = 'mark crysler baddo';

  const validateForm = () => {
    const name = nameRef.current?.value?.trim() || '';
    const email = emailRef.current?.value?.trim() || '';
    const note = noteRef.current?.value?.trim() || '';
    const errors = {};

    if (!name) errors.name = "Name is required";
    else if (name.length > 30) errors.name = "Name must be 30 characters or less";
    else if (/[^a-zA-Z\s]/.test(name)) errors.name = "Name can only contain letters and spaces";
    else if (name.toLowerCase() === OWNER_NAME || name.toLowerCase().replace(/\s+/g, ' ') === OWNER_NAME) {
      errors.name = "Please use your own name, not the owner's";
    }

    if (!email) {
      errors.email = "Email is required";
    } else if (email.length > 40) {
      errors.email = "Email must be 40 characters or less";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Please enter a valid email address";
    }

    if (!note) {
      errors.note = "Message is required";
    } else if (note.length < 10) {
      errors.note = "Message must be at least 10 characters";
    } else if (note.length > 100) {
      errors.note = "Message must be 100 characters or less";
    } else if (badWordsFilter.isProfane(note)) {
      errors.note = "Message contains inappropriate language. Please keep it professional.";
    }
    return errors;
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();

    // Honeypot check
    if (honeypotRef.current?.value) {
      setFormStatus('success');
      setDraft({});
      if (nameRef.current) nameRef.current.value = '';
      if (emailRef.current) emailRef.current.value = '';
      if (noteRef.current) noteRef.current.value = '';
      setTimeout(() => setFormStatus('idle'), 4000);
      return;
    }

    // Device-level cooldown: catches the same person on a new network/IP.
    // The server remains the authority; this is an early, friendly stop.
    try {
      const lastSent = Number(localStorage.getItem('contact_last_sent') || 0);
      if (lastSent > 0 && Date.now() - lastSent < DEVICE_RATE_WINDOW_MS) {
        setFormError('You already sent a message from this device. Please wait a while before sending another.');
        return;
      }
    } catch {
      /* storage can be unavailable in private mode */
    }

    const errors = validateForm();
    if (Object.keys(errors).length > 0) {
      setFormErrors(errors);
      return;
    }

    const name = nameRef.current.value.trim();
    const email = emailRef.current.value.trim();
    const note = noteRef.current.value.trim();

    if (selfEmailWarning) return;

    const nameBad = looksGibberish(name);
    const emailBad = looksGibberish(email, 5);
    const noteBad = looksGibberish(note);
    if (nameBad || emailBad || noteBad) {
      setNameGibberish(nameBad);
      setEmailGibberish(emailBad);
      setNoteGibberish(noteBad);
      return;
    }

    setFormStatus('submitting');
    setFormError('');

    try {
      // Preferred path: the Vercel serverless function saves to Supabase AND
      // sends the email through Resend. Outside Vercel (local dev / static
      // hosting) that route does not exist, so fall back to the Supabase
      // insert only — the message is still recorded, just not emailed.
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, note })
      });

      const isJson = (response.headers.get('content-type') || '').includes('application/json');

      if (response.ok && isJson) {
        setFormStatus('success');
      } else if (!isJson || response.status === 404 || response.status === 405) {
        const { error } = await supabase.from('contact_submissions').insert({
          name, email, message: note
        });
        if (error) throw error;
        setFormStatus('success');
      } else {
        const data = isJson ? await response.json().catch(() => ({})) : {};
        throw new Error(data.error || 'Message could not be sent.');
      }

      setDraft({});
      if (nameRef.current) nameRef.current.value = '';
      if (emailRef.current) emailRef.current.value = '';
      if (noteRef.current) noteRef.current.value = '';
      setNameGibberish(false);
      setEmailGibberish(false);
      setNoteGibberish(false);
      try {
        localStorage.setItem('contact_last_sent', String(Date.now()));
      } catch {
        /* storage can be unavailable in private mode */
      }
      setTimeout(() => setFormStatus('idle'), 4000);
    } catch (err) {
      console.error('Contact form error', err);
      setFormError(err.message || 'Could not send your message. Please try again or email me directly.');
      setFormStatus('idle');
    }
  };

  const education = [
    {
      degree: "B.S. Information Technology",
      school: "STI College Santa Rosa",
      year: "2022 — 2026",
      desc: "Completed a four-year Information Technology degree focused on software development, databases, systems integration, and practical application projects including RFID attendance, hospital management, and full-stack systems."
    },
    {
      degree: "STEM Strand (Grades 11-12)",
      school: "Lumil Integrated NHS / Apayao Science HS",
      year: "2020 — 2022",
      desc: "Built foundation in science, technology, engineering, and mathematics."
    },
    {
      degree: "Junior High School (Grades 7-10)",
      school: "San Francisco National Agricultural & Trade HS",
      year: "2016 — 2020",
      desc: "San Francisco, Luna, Apayao, Philippines."
    },
    {
      degree: "Elementary (Grades 4-6)",
      school: "Philippine School Oman",
      year: "2012 — 2015",
      desc: "Muscat, Oman."
    },
    {
      degree: "Elementary (Grades 1-3)",
      school: "San Francisco Elementary School",
      year: "2009 — 2012",
      desc: "San Francisco, Luna, Apayao, Philippines."
    }
  ];

  const workExperience = [
    {
      role: 'Junior GHL Tech Specialist',
      type: 'Full-time',
      company: 'Grow My Cleaning Company',
      period: 'Sept – Dec 2026',
      metrics: [['12','Sales workflows'],['6','Outreach workflows']],
      builds: [],
      bullets: [
        'Built 12 residential sales workflows and six commercial outreach workflows in reusable GoHighLevel snapshots. Added checks for duplicate reminders and renewals.',
        'Built hiring pipelines and tested candidate routing, interview calendars and follow-ups.',
        'Built landing pages and event funnels and updated a live Voice AI prompt for incoming calls.',
        'Traced failed texts, missed bookings and stalled workflows through execution logs. Documented test results and rollout steps.'
      ]
    },
    {
      role: 'MIS Technical Support & Software Developer',
      type: 'Internship',
      company: 'STI College Santa Rosa',
      period: 'Jan 2026 — May 2026',
      metrics: [['86','Staff served'],['165','Computers maintained']],
      builds: ['STIRAMS Web','STIRAMS WPF','STITimer'],
      bullets: [
        'Developed and deployed STIRAMS — a full RFID attendance management system (Next.js web dashboard + WPF desktop client) — serving 86 faculty and staff with real-time tap-in/out monitoring and offline sync.',
        'Built automated Daily Time Record (DTR) generation, replacing manual calculations with instant, accurate reports for printing during payroll periods.',
        'Maintained and optimized 165 computer units across 4 laboratories, performing system diagnostics, hardware inventories, and OS deployments to ensure operational readiness.',
        'Provided AV setup and technical support for campus events, including a 12-hour sprint to deliver STITimer for a college competition.'
      ]
    },
    {
      role: 'Independent Full-Stack Developer',
      type: 'Freelance / Personal',
      company: 'Self-Employed',
      period: '2022 — Present',
      metrics: [['16+','Applications'],['5','Platforms']],
      builds: ['Hearth','SeismicWatch','Musikk'],
      bullets: [
        'Shipped 16+ production applications across Android, iOS, Web, Windows Forms, and Unity, covering domains from education and healthcare to e-commerce and disaster response.',
        'Built AI-integrated products using multi-provider LLM chains (Groq, Gemini, OpenRouter) for quiz generation, tutoring, and music stem separation.',
        'Deployed full-stack solutions with Supabase, Firebase, PostgreSQL, and Docker CI/CD on Vercel, Render, and Cloudflare.'
      ]
    }
  ];




  // Dynamically extract unique technologies from all projects
  // Curated tech stack with categories
  const techCategories = [
    { id: 'languages', label: 'Languages' },
    { id: 'frontend', label: 'Web & Frontend' },
    { id: 'mobile', label: 'Mobile & Desktop' },
    { id: 'backend', label: 'Backend & Databases' },
    { id: 'tools', label: 'Tools & Libraries' },
  ];

  const techStack = [
    // Languages
    { name: 'JavaScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg', category: 'languages' },
    { name: 'TypeScript', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/typescript/typescript-original.svg', category: 'languages' },
    { name: 'C#', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/csharp/csharp-original.svg', category: 'languages' },
    { name: 'Python', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/python/python-original.svg', category: 'languages' },
    { name: 'Java', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg', category: 'languages' },
    { name: 'Kotlin', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/kotlin/kotlin-original.svg', category: 'languages' },
    { name: 'Dart', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dart/dart-original.svg', category: 'languages' },
    { name: 'HTML5 / CSS3', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg', category: 'languages' },

    // Frontend & Web
    { name: 'React', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/react/react-original.svg', category: 'frontend' },
    { name: 'Next.js', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/nextjs/nextjs-original.svg', darkBg: true, category: 'frontend' },
    { name: 'Tailwind CSS', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/tailwindcss/tailwindcss-original.svg', category: 'frontend' },
    { name: 'Vite', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vitejs/vitejs-original.svg', category: 'frontend' },
    { name: 'Framer Motion', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/framermotion/framermotion-original.svg', darkBg: true, category: 'frontend' },

    // Mobile & Desktop
    { name: 'Android SDK', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/android/android-original.svg', category: 'mobile' },
    { name: 'Jetpack Compose', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/jetpackcompose/jetpackcompose-original.svg', category: 'mobile' },
    { name: 'Flutter', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flutter/flutter-original.svg', category: 'mobile' },
    { name: 'Capacitor', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/capacitor/capacitor-original.svg', category: 'mobile' },
    { name: 'WPF', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg', darkBg: true, category: 'mobile' },
    { name: 'Windows Forms', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg', darkBg: true, category: 'mobile' },
    { name: '.NET Framework', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/dotnetcore/dotnetcore-original.svg', category: 'mobile' },
    { name: 'Unity', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/unity/unity-original.svg', darkBg: true, category: 'mobile' },

    // Backend & Databases
    { name: 'FastAPI', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/fastapi/fastapi-original.svg', category: 'backend' },
    { name: 'Flask', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/flask/flask-original.svg', category: 'backend' },
    { name: 'Firebase', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/firebase/firebase-plain.svg', category: 'backend' },
    { name: 'Supabase', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/supabase/supabase-original.svg', category: 'backend' },
    { name: 'PostgreSQL', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg', category: 'backend' },
    { name: 'SQLite', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/sqlite/sqlite-original.svg', category: 'backend' },
    { name: 'SQL Server', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/microsoftsqlserver/microsoftsqlserver-original.svg', category: 'backend' },
    { name: 'Redis', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/redis/redis-original.svg', category: 'backend' },

    // Tools & Libraries
    { name: 'Docker', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg', category: 'tools' },
    { name: 'OpenCV', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/opencv/opencv-original.svg', category: 'tools' },
    { name: 'FFmpeg', icon: 'https://cdn.simpleicons.org/ffmpeg', category: 'tools' },
    { name: 'Cloudflare R2', icon: 'https://cdn.jsdelivr.net/gh/devicons/devicon/icons/cloudflare/cloudflare-original.svg', category: 'tools' },
  ];

  // Curated "best of so far" set. Order here is the order they are shown in.
  const FEATURED_TITLES = ['RN Ready', 'Wiz', 'Musikk', 'STIRAMS Web', 'STIRAMS WPF'];

  const sortedProjects = activeTab === 'featured'
    ? FEATURED_TITLES.map((title) => projects.find((p) => p.title === title)).filter(Boolean)
    : [...projects].sort((a, b) => {
        const dateA = new Date(a.date);
        const dateB = new Date(b.date);
        return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
      });

  const filteredProjects = activeTab === 'all' || activeTab === 'featured'
    ? sortedProjects 
    : sortedProjects.filter(p => {
        if (activeTab === 'IoT') return p.type === 'IoT';
        if (activeTab === 'Websites') return p.type === 'Websites';
        if (activeTab === 'Mobile') return p.type === 'Mobile';
        if (activeTab === 'Windows Forms') return p.type === 'Windows Forms';
        if (activeTab === 'Game') return p.type === 'Game';
        if (activeTab === 'Desktop') return p.type === 'Desktop';
        return false;
        });

  const selectedCertificateUrl = selectedCertificate
    ? selectedCertificate.imageFile
      ? `/Certificates/${encodeURIComponent(selectedCertificate.imageFile)}`
      : selectedCertificate.credentialUrl?.includes('drive.google.com/file/d/')
        ? selectedCertificate.credentialUrl.replace(/\/view(?:\?.*)?$/, '/preview')
        : selectedCertificate.credentialUrl
    : '';

  const viewerThemeToggle = (
    <button type="button" onClick={toggleTheme} className="viewer-control viewer-theme-toggle"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
      {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );

  const openProject = (project, index = 0) => {
    if (activeSection === 'projects') setConsoleId(project.id);
    setMediaIndex(index);
    setSelectedProject(project);
  };

  return (
    <>
    {!started && <Startup play={play} muted={muted} toggleMute={toggleMute}
      reduced={reducedMotion} onFinish={setStarted} />}
    <div
      inert={!started}
      data-theme={theme}
      className="console-shell bg-[#FAFAFA] text-[#111] font-sans relative overflow-x-clip antialiased select-none"
      style={{ backgroundColor: 'var(--page-bg)', color: 'var(--page-text)' }}
    >
      
      {/* Custom Styles for smoothness & animations */}
      <style>{`
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(12px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes scale-in {
          0% { opacity: 0; transform: scale(0.95); }
          100% { opacity: 1; transform: scale(1); }
        }
        @keyframes tab-click {
          0% { transform: scale(1); }
          50% { transform: scale(0.92); }
          100% { transform: scale(1); }
        }
        @keyframes tab-glow {
          0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.5); }
          50% { box-shadow: 0 0 20px 4px rgba(59, 130, 246, 0.3); }
          100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
        }
        @keyframes slide-in {
          0% { opacity: 0; transform: translateX(-10px); }
          100% { opacity: 1; transform: translateX(0); }
        }
        @keyframes spark-sweep {
          0% { transform: translateX(-140%) rotate(18deg); opacity: 0; }
          30% { opacity: 0.7; }
          100% { transform: translateX(240%) rotate(18deg); opacity: 0; }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-scale-in {
          animation: scale-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .animate-tab-click {
          animation: tab-click 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
        }
        .animate-tab-glow {
          animation: tab-glow 0.6s ease-out;
        }
        .animate-slide-in {
          animation: slide-in 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
        .spark-button {
          isolation: isolate;
          overflow: hidden;
        }
        .spark-button::before {
          content: '';
          position: absolute;
          top: -80%;
          bottom: -80%;
          left: 0;
          width: 28%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.65), transparent);
          transform: translateX(-140%) rotate(18deg);
          pointer-events: none;
          z-index: 0;
        }
        .spark-button:hover::before,
        .spark-button:focus-visible::before {
          animation: spark-sweep 0.7s ease-out;
        }
        .spark-button > * {
          position: relative;
          z-index: 1;
        }
        .delay-100 { animation-delay: 100ms; }
        .delay-200 { animation-delay: 200ms; }
        .delay-300 { animation-delay: 300ms; }
        
        /* Smooth Scrollbar */
        ::-webkit-scrollbar { width: 8px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #e5e5e5; border-radius: 4px; }
        ::-webkit-scrollbar-thumb:hover { background: #d4d4d4; }

        @keyframes project-grid-in {
          0% { opacity: 0; transform: translateY(8px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-project-grid-in {
          animation: project-grid-in 0.35s cubic-bezier(0.16, 1, 0.3, 1) both;
        }

        /* Disable text selection */
        body { -webkit-user-select: none; user-select: none; }

        .gal-control {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          height: 40px;
          border-radius: 9999px;
          background: rgba(8, 8, 8, 0.85);
          -webkit-backdrop-filter: blur(10px);
          backdrop-filter: blur(10px);
          color: #fff;
          border: 1px solid rgba(255, 255, 255, 0.22);
          box-shadow: 0 10px 26px -10px rgba(0, 0, 0, 0.7);
          cursor: pointer;
          transition: background 0.18s ease, border-color 0.18s ease, transform 0.18s ease;
        }
        .gal-control:hover {
          background: rgba(8, 8, 8, 0.95);
          border-color: rgba(255, 255, 255, 0.45);
          transform: translateY(-1px);
        }
        .gal-control:active { transform: scale(0.96); }
        .gal-control:focus-visible { outline: 2px solid #ffffff; outline-offset: 2px; }
        .gal-control.is-icon { width: 40px; padding: 0; }
        .gal-control.is-pill { padding: 0 13px; font-size: 12px; font-weight: 600; letter-spacing: 0.01em; white-space: nowrap; }
      `}</style>

      {showDevtoolsEasterEgg && (
        <aside
          className="devtools-easter-egg fixed right-4 top-20 z-[70] w-[min(320px,calc(100vw-2rem))] overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-700 dark:bg-gray-900"
          aria-live="polite"
        >
          <button
            type="button"
            onClick={() => setShowDevtoolsEasterEgg(false)}
            className="absolute right-2 top-2 z-10 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white"
            aria-label="Close reconnaissance message"
          >
            <X size={16} />
          </button>
          <img
            src="/hapibermonthsmrhacker.webp"
            alt="Kurai reconnaissance easter egg"
            width="639"
            height="426"
            decoding="async"
            className="block h-auto w-full"
          />
          <p className="px-4 py-3 text-xs font-semibold text-gray-700 dark:text-gray-200">
            Reconnaissance detected. This is an easter egg, not a security boundary.
          </p>
        </aside>
      )}

      <MotionConfig reducedMotion="user">
        <ConsoleNav items={destinations} active={activeSection} navigate={navigate} toggle={viewerThemeToggle}
          views={viewCount} muted={muted} toggleMute={toggleMute} blocked={!!(selectedProject || selectedCertificate)} />
        <ScreenStage id={activeSection} blocked={!!(selectedProject || selectedCertificate)}>
          {activeSection === 'projects' && <ProjectConsole play={play} projects={filteredProjects} artwork={getProjectArtwork}
            filter={activeTab} setFilter={setActiveTab} order={sortOrder} setOrder={setSortOrder}
            id={consoleId} setId={setConsoleId} open={openProject} />}
          {activeSection === 'about' &&
        <section id="about" className="player-profile">
          <div className="player-bio">
            <div className="profile-title">Player profile <span>Silang, Cavite · Philippines</span></div>
            <h1>Mark Crysler Baddo</h1>
            <h2>Full-stack developer &amp; gamer</h2>
            <p>I’m Mark, also known as Kuraisler. I love when game controls feel like second nature. I aim for that same ease when people plan a date in Hearth or check nearby hazards in SeismicWatch.</p>
            <p>I built an RFID attendance system for 86 faculty and staff at STI College Santa Rosa. At Grow My Cleaning Company, I automated sales and hiring workflows in GoHighLevel and investigated missed bookings.</p>
            <p>I earned the Google IT Support Professional Certificate and studied networking with Cisco and cybersecurity with TryHackMe.</p>
            <div className="featured-builds">
              {['Hearth','SeismicWatch','STIRAMS Web'].map(title=>{
                const project=projects.find(p=>p.title===title);
                return <button key={title} onClick={()=>openProject(project)}>
                  <img src={getProjectArtwork(project)} alt=""/><span>{title}</span><ArrowUpRight size={15}/>
                </button>;
              })}
            </div>
            <div className="player-stats">
              <button onClick={() => navigate('projects')}><b>{projects.length}</b> Projects</button>
              <button onClick={() => navigate('work-experience')}><b>{workExperience.length}</b> Roles</button>
              <button onClick={() => navigate('certificates')}><b>{certificates.length}</b> Certificates</button>
            </div>
          </div>
          <aside className="player-card">
            <div className="player-photo">
              <img src="/Portfolio/profile.jpg" alt="Mark Crysler Baddo" />
            </div>
            <nav className="social-deck" aria-label="Social profiles">
                  <SocialButton href="https://github.com/Kuraisura" icon={<Github size={20} />} label="GitHub" />
                  <SocialButton href="https://www.linkedin.com/in/mark-crysler-baddo-b14999364/" icon={<Linkedin size={20} />} label="LinkedIn" />
                  <SocialButton href="https://www.facebook.com/cryslerr/" icon={<Facebook size={20} />} label="Facebook" />
                  <SocialButton href="https://www.youtube.com/@RyoshuYT" icon={<Youtube size={20} />} label="YouTube" />
                  <SocialButton href="https://tryhackme.com/p/kuraisler.dev" icon={<SiTryhackme size={20} aria-hidden="true" />} label="TryHackMe" />
                  <SocialButton href="https://www.tiktok.com/@cryslerhb_" icon={<SiTiktok size={20} aria-hidden="true" />} label="TikTok" />
            </nav>
          </aside>
        </section>

        }
        {activeSection === 'skills' && <SkillsScreen categories={techCategories} skills={techStack} onProject={openProject}/>}
        {activeSection === 'work-experience' && <TimelineScreen key="jobs" jobs={workExperience} onProject={openProject}/>}
        {activeSection === 'education' && <TimelineScreen key="schools" schools={education}/>}
        {activeSection === 'certificates' &&
        <section id="certificates" className="screen-body">
          <div className="w-full">
            <div className="flex items-center justify-between mb-6 sm:mb-8 md:mb-12 gap-3">
              <div className="min-w-0">
                <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold tracking-tight text-[#111] flex items-center gap-2 md:gap-3">
                  <Trophy size={20} className="theme-icon md:w-8 md:h-8 flex-shrink-0" />
                  Certificates
                </h2>
              </div>
              <span className="award-count">{awards.length} earned</span>
            </div>

            <div className="issuer-list">
              {['',...new Set(certificates.map(c=>c.issuer))].map(name=>
                <button key={name} aria-pressed={issuer===name} onClick={()=>{setIssuer(name);setCertPage(0);}}>{name||'All'}</button>)}
            </div>
            <div key={issuer+certPage} className="certificate-grid grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
              {awards.slice(certPage*4,certPage*4+4).map((cert, index) => (
                <div key={index} className="group p-3 sm:p-4 md:p-5 bg-white border border-gray-100 rounded-xl sm:rounded-2xl hover:border-gray-300 hover:shadow-lg transition-all duration-300 flex flex-col">
                  <div className="flex justify-between items-start mb-3">
                    <div className="p-2.5 bg-gray-50 rounded-xl group-hover:bg-black group-hover:text-white transition-colors duration-300">
                      <Trophy size={28} />
                    </div>
                    {cert.pdfFile && (
                      <a
                        href={`/Certificates/${encodeURIComponent(cert.pdfFile)}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[10px] font-semibold text-gray-500 hover:text-black bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        PDF
                        <ArrowUpRight size={11} />
                      </a>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-[#111] mb-1">{cert.name}</h3>
                  <p className="text-xs font-semibold text-gray-500 mb-2">{cert.issuer}</p>
                  <div className="space-y-1 mb-3 text-[11px] text-gray-600">
                    <div className="flex justify-between">
                      <span className="font-medium">Issued:</span>
                      <span>{cert.issueDate}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-medium">Expires:</span>
                      <span>{cert.expirationDate}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCertificate(cert)}
                    className="mt-auto inline-flex items-center justify-center gap-2 px-3 py-2 bg-black text-white text-xs font-semibold rounded-xl hover:bg-gray-800 transition-colors duration-300 w-full"
                  >
                    Preview
                    <Eye size={13} />
                  </button>
                  {cert.credentialUrl && (
                    <a
                      href={cert.credentialUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center justify-center mt-1.5 text-[11px] font-semibold text-gray-500 hover:text-black transition-colors"
                    >
                      Verify <ArrowUpRight size={11} className="ml-1" />
                    </a>
                  )}
                </div>
              ))}
            </div>
            {awards.length>4 && <div className="cert-pager" aria-label="Certificate pages">
              {Array.from({length:Math.ceil(awards.length/4)},(_,i)=>
                <button key={i} aria-label={'Certificate page '+(i+1)} aria-pressed={certPage===i} onClick={()=>setCertPage(i)}>{i+1}</button>)}
            </div>}
          </div>
        </section>

        }
        {activeSection === 'contact' &&
        <footer id="contact" className="flex items-center py-8 sm:py-10 lg:py-12 scroll-mt-20">
          <div className="w-full">
           <div className="contact-layout">
             <div className="text-center mb-8 md:mb-12">
               <div className="signal" aria-hidden="true">
                 {Array.from({length:39},(_,i)=><i key={i} style={{height:12+Math.abs(Math.cos(i*.41))*46+'%',animationDelay:-i*.13+'s'}}/>)}
                 <Mail size={24} className="theme-icon md:w-8 md:h-8" />
               </div>
               <h2 className="text-2xl sm:text-3xl font-bold text-[#111] mb-2 md:mb-3 tracking-tight">Let's build something.</h2>
               <p className="text-sm md:text-base text-gray-500">
                 Tell me what you’re building, who it’s for, and where I can help.
               </p>
               
               <div className="flex flex-col md:flex-row justify-center gap-3 md:gap-6 mt-4 md:mt-6 text-xs md:text-sm text-gray-600">
                 <div className="flex items-center justify-center gap-2">
                   <Mail size={14} className="md:w-4 md:h-4" /> <a href="mailto:kuraisler.dev@gmail.com">kuraisler.dev@gmail.com</a>
                 </div>
                 <div className="flex items-center justify-center gap-2">
                   <Phone size={14} className="md:w-4 md:h-4" /> <a href="tel:+639452934417">+63 945 293 4417</a>
                 </div>
               </div>
             </div>

             <form onChange={e => {
               const {id, value} = e.target;
               if (['name','email','note'].includes(id)) setDraft(previous => ({...previous,[id]:value}));
             }} onSubmit={handleContactSubmit} className="relative space-y-3 md:space-y-4" autoComplete="off">
               {/* Honeypot. Hidden from sight and from assistive tech, but still in
                   the DOM so naive spam bots fill it and get silently dropped. */}
               <div className="absolute -left-[9999px] w-px h-px overflow-hidden" aria-hidden="true">
                 <label htmlFor="company">Company</label>
                 <input
                    type="text"
                    id="company"
                    name="company"
                    tabIndex={-1}
                    autoComplete="off"
                    ref={honeypotRef}
                  />
                </div>

                {formError && (
                  <div
                    role="alert"
                    className="flex items-start gap-2 px-3 py-2.5 rounded-lg md:rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs md:text-sm"
                  >
                    <AlertCircle size={14} className="mt-0.5 flex-shrink-0" />
                    <span>{formError}</span>
                  </div>
                )}

                <div className="grid md:grid-cols-2 gap-3 md:gap-4">
                  <div className="space-y-1.5 md:space-y-2">
                    <label htmlFor="name" className="text-xs md:text-sm font-semibold text-gray-700">Name</label>
                     <input 
                       type="text" 
                       id="name"
                       ref={nameRef} defaultValue={draft.name || ''}
                       maxLength={30}
                       pattern="[a-zA-Z ]*"
                       inputMode="text"
                       autoComplete="off"
                        onInput={(event) => {
                          event.currentTarget.value = event.currentTarget.value.replace(/[^a-zA-Z ]/g, '');
                          if (formErrors.name) setFormErrors(prev => ({ ...prev, name: null }));
                          if (formError) setFormError('');
                          setNameGibberish(looksGibberish(event.currentTarget.value));
                        }}
                       className={`select-text selection:bg-blue-200 selection:text-gray-900 w-full px-3 md:px-4 py-2.5 md:py-3 bg-white border rounded-lg md:rounded-xl text-sm md:text-base outline-none ${
                         formErrors.name 
                           ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                           : 'border-gray-200 focus:border-black focus:ring-1 focus:ring-black'
                       }`}
                     />
                   {formErrors.name && (
                     <p className="text-red-500 text-[10px] md:text-xs flex items-center gap-1"><AlertCircle size={12} /> {formErrors.name}</p>
                   )}
                   {nameGibberish && (
                     <p className="text-red-500 text-[10px] md:text-xs flex items-center gap-1"><AlertCircle size={12} /> Is your cat okay?</p>
                   )}
                  </div>
                  <div className="space-y-1.5 md:space-y-2">
                    <label htmlFor="email" className="text-xs md:text-sm font-semibold text-gray-700">Email</label>
                     <input 
                       type="email" 
                       id="email"
                       ref={emailRef} defaultValue={draft.email || ''}
                       maxLength={40}
                       autoComplete="off"
                        onInput={(event) => {
                          if (formErrors.email) setFormErrors(prev => ({ ...prev, email: null }));
                          if (formError) setFormError('');
                          setSelfEmailWarning(SELF_EMAIL_WARNINGS[event.currentTarget.value.trim().toLowerCase()] || null);
                          setEmailGibberish(looksGibberish(event.currentTarget.value, 5));
                        }}
                       className={`select-text selection:bg-blue-200 selection:text-gray-900 w-full px-3 md:px-4 py-2.5 md:py-3 bg-white border rounded-lg md:rounded-xl text-sm md:text-base outline-none ${
                         formErrors.email
                           ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                           : 'border-gray-200 focus:border-black focus:ring-1 focus:ring-black'
                       }`}
                     />
                     {formErrors.email && (
                      <p className="text-red-500 text-[10px] md:text-xs flex items-center gap-1"><AlertCircle size={12} /> {formErrors.email}</p>
                    )}
                    {emailGibberish && (
                      <p className="text-red-500 text-[10px] md:text-xs flex items-center gap-1"><AlertCircle size={12} /> Is your cat okay?</p>
                    )}
                  </div>
                </div>
                
                <div className="space-y-1.5 md:space-y-2">
                  <label htmlFor="note" className="text-xs md:text-sm font-semibold text-gray-700">Message</label>
                   <textarea 
                    id="note"
                    rows={4}
                    ref={noteRef} defaultValue={draft.note || ''}
                    maxLength={100}
                    autoComplete="off"
                    onInput={(event) => {
                      if (formErrors.note) setFormErrors(prev => ({ ...prev, note: null }));
                      if (formError) setFormError('');
                      setNoteGibberish(looksGibberish(event.currentTarget.value));
                    }}
                    className={`select-text selection:bg-blue-200 selection:text-gray-900 w-full px-3 md:px-4 py-2.5 md:py-3 bg-white border rounded-lg md:rounded-xl text-sm md:text-base outline-none resize-none ${
                      formErrors.note 
                          ? 'border-red-500 focus:border-red-500 focus:ring-1 focus:ring-red-500' 
                         : 'border-gray-200 focus:border-black focus:ring-1 focus:ring-black'
                   }`}
                  ></textarea>
                  <div className="note-meter"><progress max="100" value={draft.note?.length||0} aria-label="Message length"/>{draft.note?.length||0} / 100</div>
                  {formErrors.note && (
                     <p className="text-red-500 text-[10px] md:text-xs flex items-center gap-1"><AlertCircle size={12} /> {formErrors.note}</p>
                   )}
                   {noteGibberish && (
                     <p className="text-red-500 text-[10px] md:text-xs flex items-center gap-1"><AlertCircle size={12} /> Is your cat okay?</p>
                   )}
               </div>

               {selfEmailWarning && (
                 <p
                   role="alert"
                   className={`text-red-500 text-center flex items-center justify-center gap-1.5 ${
                     selfEmailWarning.big ? 'text-lg md:text-2xl font-extrabold' : 'text-xs md:text-sm font-bold'
                   }`}
                 >
                   <AlertCircle size={selfEmailWarning.big ? 20 : 14} /> {selfEmailWarning.text}
                 </p>
               )}

               <button 
                 type="submit"
                 disabled={formStatus === 'submitting' || formStatus === 'success' || selfEmailWarning || nameGibberish || emailGibberish || noteGibberish}
                 className={`
                   w-full py-3 md:py-4 rounded-lg md:rounded-xl text-sm md:text-base font-bold flex items-center justify-center gap-2 transition-all duration-300
                   ${formStatus === 'success' 
                     ? 'bg-green-600 text-white shadow-green-200' 
                     : 'bg-[#111] text-white hover:bg-black shadow-lg shadow-black/10 hover:shadow-xl hover:-translate-y-1 active:scale-[0.98]'
                   }
                 `}
               >
                 {formStatus === 'submitting' ? (
                   <span className="animate-pulse">Sending...</span>
                 ) : formStatus === 'success' ? (
                   <>Message Sent <CheckCircle2 size={16} className="md:w-[18px] md:h-[18px]" /></>
                 ) : (
                   <>Send Message <Send size={16} className="md:w-[18px] md:h-[18px]" /></>
                 )}
               </button>
             </form>

           <div className="flex flex-col md:flex-row justify-center items-center gap-4 md:gap-6 pt-12 md:pt-16 mt-12 md:mt-16 border-t border-gray-100 w-full text-center">
            <div className="text-xs md:text-sm font-medium text-gray-400">
              © {new Date().getFullYear()} Mark Crysler Baddo. <br className="md:hidden"/> Based in Silang, Cavite.
            </div>
          </div>
           </div>
          </div>
        </footer>
        }
        </ScreenStage>
      </MotionConfig>

      {selectedProject && <ProjectViewer key={selectedProject.id} project={selectedProject}
        artwork={getProjectArtwork(selectedProject)} index={mediaIndex} setIndex={setMediaIndex}
        full={fullscreenMode} expand={setFullscreenMode} close={()=>setSelectedProject(null)}
        themeToggle={viewerThemeToggle} player={ViewOnlyVideo} play={play}/>}
      {started && <ConsoleControls screen={activeSection} navigate={navigate} project={selectedProject}
        full={fullscreenMode} certificate={selectedCertificate} play={play}/>}

      {selectedCertificate && (
        <div className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6">
          <button
            type="button"
            className="absolute inset-0 cursor-default bg-black/75 backdrop-blur-sm"
            onClick={() => setSelectedCertificate(null)}
            aria-label="Close certificate preview"
          />
          <div
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-modal-title"
            className="certificate-viewer themed-viewer relative flex h-[92dvh] w-full max-w-6xl flex-col overflow-hidden rounded-2xl border shadow-2xl outline-none sm:rounded-[28px]"
          >
            <div className="flex shrink-0 items-center justify-between gap-2 viewer-header border-b px-3 sm:px-4 md:px-6 py-2.5 sm:py-3">
              <div className="min-w-0 flex items-center gap-2">
                <div className="min-w-0">
                  <h2 id="certificate-modal-title" className="truncate text-xs sm:text-sm md:text-base font-bold viewer-title">{selectedCertificate.name}</h2>
                  <p className="truncate text-[10px] sm:text-xs viewer-muted">{selectedCertificate.issuer}</p>
                </div>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                {viewerThemeToggle}
                {selectedCertificate.pdfFile && (
                  <a
                    href={`/Certificates/${encodeURIComponent(selectedCertificate.pdfFile)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-1 px-2 sm:px-3 py-1.5 sm:py-2 rounded-full viewer-secondary-link text-[10px] sm:text-xs font-semibold transition-colors"
                  >
                    PDF <ArrowUpRight size={11} />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => setSelectedCertificate(null)}
                  className="flex h-8 w-8 sm:h-10 sm:w-10 shrink-0 items-center justify-center viewer-control rounded-full transition-transform hover:scale-105"
                  aria-label="Close certificate preview"
                >
                  <X size={16} className="sm:w-5 sm:h-5" />
                </button>
              </div>
            </div>
            <div
              className="certificate-stage relative flex-1 min-h-0 overflow-hidden"
              onTouchStart={(e) => { certSwipeX.current = e.touches[0].clientX; }}
              onTouchEnd={(e) => {
                const dx = e.changedTouches[0].clientX - certSwipeX.current;
                if (Math.abs(dx) > 50) goCertificate(dx < 0 ? 1 : -1);
              }}
            >
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); goCertificate(-1); }}
                className="absolute left-2 sm:left-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 viewer-control rounded-full flex items-center justify-center transition-all shadow-lg flex-shrink-0"
                hidden={awards.length===1} aria-label="Previous certificate"
              >
                <ChevronLeft size={20} />
              </button>
              <div className="absolute inset-0 flex items-center justify-center px-12 sm:px-16 py-4">
                {selectedCertificate.imageFile ? (
                  <img
                    src={selectedCertificateUrl}
                    alt={`${selectedCertificate.name} certificate`}
                    className="max-h-full max-w-full object-contain"
                    draggable={false}
                  />
                ) : (
                  <iframe
                    src={selectedCertificateUrl}
                    title={`${selectedCertificate.name} certificate`}
                    className="w-full h-full rounded-xl border-0 bg-white"
                  />
                )}
              </div>
              <button
                type="button"
                onClick={(e) => { e.stopPropagation(); goCertificate(1); }}
                className="absolute right-2 sm:right-4 top-1/2 -translate-y-1/2 z-10 w-9 h-9 sm:w-10 sm:h-10 viewer-control rounded-full flex items-center justify-center transition-all shadow-lg flex-shrink-0"
                hidden={awards.length===1} aria-label="Next certificate"
              >
                <ChevronRight size={20} />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
    </>
  );
};

const SocialButton = ({ icon, label, href }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className="social-tile" data-platform={label}>
    <span>{icon}</span>{label}<ArrowUpRight className="social-launch" size={15} />
  </a>
);

export default ModernPortfolio;
