import { themes as projectThemes } from './data/projectThemes';
import { useMotionPreference } from './utils/motionPreference';
import React, { useState, useEffect } from 'react';
import { flushSync } from 'react-dom';
import { projects } from './data/projects';
import ProjectViewer from './components/ProjectViewer';
import ConsoleControls from './components/ConsoleControls';
import ProjectConsole, { ConsoleNav } from './components/ProjectConsole';
import Startup from './components/Startup';
import { useConsoleAudio } from './utils/useConsoleAudio';

import CertificateViewer from './components/CertificateViewer';
import ProfileDeck from './components/ProfileDeck';
import { AwardSeal, Letter } from './components/Keepsakes';
import { tiltProps } from './utils/tilt';
import { destinations, resolveScreen } from './data/destinations';
import { SectionHeading, ScreenStage, SkillsScreen, TimelineScreen } from './components/Screens';
import { Filter } from 'bad-words';
import { AnimatePresence, MotionConfig } from 'motion/react';
import { 
  ArrowUpRight, 
  Mail, 
  CheckCircle2, 
  X,
  Send,
  AlertCircle,
  Phone,
  Sun,
  Moon,
  Eye,
} from 'lucide-react';

const badWordsFilter = new Filter();
function ViewOnlyVideo({ src, onReady }) {
  return (
    <div className="view-only-player" onContextMenu={event => event.preventDefault()}>
      <video src={src} controls playsInline preload="metadata" onCanPlay={onReady}
        controlsList="nodownload noplaybackrate" disablePictureInPicture disableRemotePlayback />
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
  `/projects/${project?.slug || projectSlug(project?.title)}${fullscreen ? '/fullscreen' : ''}`;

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
  const project = route?.slug && projects.find(p => p.slug === route.slug || projectSlug(p.title) === route.slug);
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
    return 'light';
  };
  const [activeTab, setActiveTab] = useState('all');
  const [sortOrder, setSortOrder] = useState('newest'); // 'newest' | 'oldest'
  const [theme, setTheme] = useState(getInitialTheme);
  const [consoleId, setConsoleId] = useState(initialView.project?.id ?? null);
  const [selectedProject, setSelectedProject] = useState(initialView.project);
  const [mediaIndex, setMediaIndex] = useState(0);
  const [fullscreenMode, setFullscreenMode] = useState(initialView.fullscreen);
  const [selectedCertificate, setSelectedCertificate] = useState(null);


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
  const [profilePreview,setProfilePreview] = useState(null);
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
  const audio = useConsoleAudio(activeSection, selectedProject);
  const { play } = audio;
  const [tiltEnabled,setTiltEnabled] = useState(true);
  const [draft, setDraft] = useState({});
  const reducedMotion = useMotionPreference();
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
    'kuraisler.dev@gmail.com': { text: 'Enter your own email so I can reply.' },
    'kuraisler@gmail.com': { text: "Enter your own email so I can reply.", big: true }
  };
  const warnings = {
    name: formErrors.name || (nameGibberish && 'Check the spelling of your name.'),
    email: formErrors.email || selfEmailWarning?.text || (emailGibberish && 'Check the spelling of your email.'),
    note: formErrors.note || (noteGibberish && 'Check your message for repeated or mistyped letters.')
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


  const themeTransition = React.useRef(null);
  React.useLayoutEffect(() => {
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

  const toggleTheme = (event) => {
    const toggle = () => setTheme(current => current === 'dark' ? 'light' : 'dark');
    if (themeTransition.current) {
      themeTransition.current.transition.skipTransition();
      themeTransition.current.icon.style.removeProperty('view-transition-name');
    }
    if (reducedMotion || !document.startViewTransition) {
      toggle();
      return;
    }
    // Only the pressed icon gets a separate snapshot, even when a viewer covers the nav.
    const icon = event.currentTarget.querySelector('.theme-icon');
    icon.style.viewTransitionName = 'theme-icon';
    // Commit the root palette and React controls together before the new snapshot.
    const transition = document.startViewTransition(() => flushSync(toggle));
    themeTransition.current = { transition, icon };
    transition.finished.then(() => {
      if (themeTransition.current?.transition === transition) {
        icon.style.removeProperty('view-transition-name');
        themeTransition.current = null;
      }
    });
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
        if (cancelled) return;
        const fallback = await import('./utils/portfolioClient').catch(() => null);
        if (!fallback || cancelled) return;
        const { supabase } = fallback;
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
    } else if (emailRef.current.validity.typeMismatch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      errors.email = "Use an address like name@example.com.";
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
      const first = Object.keys(errors)[0];
      ({name:nameRef, email:emailRef, note:noteRef})[first]?.current?.focus();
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
        const { supabase } = await import('./utils/portfolioClient');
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
      mark: 'grow',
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
      mark: 'sti',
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
      mark: 'kuraisler',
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
    { name: 'JavaScript', icon: '/technologies/javascript-original.svg', category: 'languages' },
    { name: 'TypeScript', icon: '/technologies/typescript-original.svg', category: 'languages' },
    { name: 'C#', icon: '/technologies/csharp-original.svg', category: 'languages' },
    { name: 'Python', icon: '/technologies/python-original.svg', category: 'languages' },
    { name: 'Java', icon: '/technologies/java-original.svg', category: 'languages' },
    { name: 'Kotlin', icon: '/technologies/kotlin-original.svg', category: 'languages' },
    { name: 'Dart', icon: '/technologies/dart-original.svg', category: 'languages' },
    { name: 'HTML5 / CSS3', icon: '/technologies/html5-original.svg', category: 'languages' },

    // Frontend & Web
    { name: 'React', icon: '/technologies/react-original.svg', category: 'frontend' },
    { name: 'Next.js', icon: '/technologies/nextjs-original.svg', darkBg: true, category: 'frontend' },
    { name: 'Tailwind CSS', icon: '/technologies/tailwindcss-original.svg', category: 'frontend' },
    { name: 'Vite', icon: '/technologies/vitejs-original.svg', category: 'frontend' },
    { name: 'Framer Motion', icon: '/technologies/framermotion-original.svg', darkBg: true, category: 'frontend' },

    // Mobile & Desktop
    { name: 'Android SDK', icon: '/technologies/android-original.svg', category: 'mobile' },
    { name: 'Jetpack Compose', icon: '/technologies/jetpackcompose-original.svg', category: 'mobile' },
    { name: 'Flutter', icon: '/technologies/flutter-original.svg', category: 'mobile' },
    { name: 'Capacitor', icon: '/technologies/capacitor-original.svg', category: 'mobile' },
    { name: 'WPF', icon: '/technologies/dotnetcore-original.svg', darkBg: true, category: 'mobile' },
    { name: 'Windows Forms', icon: '/technologies/dotnetcore-original.svg', darkBg: true, category: 'mobile' },
    { name: '.NET Framework', icon: '/technologies/dotnetcore-original.svg', category: 'mobile' },
    { name: 'Unity', icon: '/technologies/unity-original.svg', darkBg: true, category: 'mobile' },

    // Backend & Databases
    { name: 'FastAPI', icon: '/technologies/fastapi-original.svg', category: 'backend' },
    { name: 'Flask', icon: '/technologies/flask-original.svg', category: 'backend' },
    { name: 'Firebase', icon: '/technologies/firebase-plain.svg', category: 'backend' },
    { name: 'Supabase', icon: '/technologies/supabase-original.svg', category: 'backend' },
    { name: 'PostgreSQL', icon: '/technologies/postgresql-original.svg', category: 'backend' },
    { name: 'SQLite', icon: '/technologies/sqlite-original.svg', category: 'backend' },
    { name: 'SQL Server', icon: '/technologies/microsoftsqlserver-original.svg', category: 'backend' },
    { name: 'Redis', icon: '/technologies/redis-original.svg', category: 'backend' },

    // Tools & Libraries
    { name: 'Docker', icon: '/technologies/docker-original.svg', category: 'tools' },
    { name: 'OpenCV', icon: '/technologies/opencv-original.svg', category: 'tools' },
    { name: 'FFmpeg', icon: '/technologies/ffmpeg.svg', category: 'tools' },
    { name: 'Cloudflare R2', icon: '/technologies/cloudflare-original.svg', category: 'tools' },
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

  const highlighted = filteredProjects.find(item=>item.id===consoleId) ?? filteredProjects[0];
  const sectionColors = {
    about:['#40b5bd','#7864ce'],
    skills:['#548cff','#22bcc5'],
    'work-experience':['#f19857','#d65f82'],
    certificates:['#d99c32','#9764d6'],
    education:['#4fbf86','#238287'],
    contact:['#b55cbd','#4966de']
  };
  const [accent,glow] = sectionColors[activeSection] ?? projectThemes[highlighted?.title] ?? ['#67a9ff','#4956e2'];

  const viewerThemeToggle = (
    <button type="button" onClick={toggleTheme} className="viewer-control viewer-theme-toggle"
      aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}>
      <span className="theme-icon" aria-hidden="true">
        <Sun size={18} /><Moon size={18} />
      </span>
    </button>
  );

  const openProject = (project, index = 0) => {
    if (activeSection === 'projects') setConsoleId(project.id);
    setMediaIndex(index);
    setSelectedProject(project);
  };

  return (
    <>
    {!started && <Startup themeToggle={viewerThemeToggle} theme={theme} play={play} audio={audio} tiltEnabled={tiltEnabled} setTiltEnabled={setTiltEnabled}
      reduced={reducedMotion} onFinish={setStarted} />}
    <div
      inert={!started}
      data-theme={theme}
      className="console-shell bg-[#FAFAFA] text-[#111] font-sans relative overflow-x-clip antialiased select-none"
      data-section={activeSection}
      style={{ backgroundColor: 'var(--page-bg)', color: 'var(--page-text)',
        '--library-accent':accent, '--library-glow':glow }}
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

      <MotionConfig reducedMotion={reducedMotion ? "always" : "never"}>
        <ConsoleNav started={started} items={destinations} active={activeSection} navigate={navigate} toggle={viewerThemeToggle}
          views={viewCount} audio={audio} tiltEnabled={tiltEnabled} setTiltEnabled={setTiltEnabled} blocked={!!(selectedProject || selectedCertificate)} />
        <ScreenStage id={activeSection} blocked={!!(selectedProject || selectedCertificate)}>
          {activeSection === 'projects' && <ProjectConsole tiltEnabled={tiltEnabled} play={play} projects={filteredProjects} artwork={getProjectArtwork}
            filter={activeTab} setFilter={setActiveTab} order={sortOrder} setOrder={setSortOrder}
            id={consoleId} setId={setConsoleId} open={openProject} />}
          {activeSection === 'about' &&
        <section id="about" className="player-profile" data-motion={tiltEnabled}>
          <div className="player-bio">
            <div className="profile-title"><span>Silang, Cavite · Philippines</span></div>
            <h1>Mark Crysler Baddo</h1>
            <h2>Full-stack developer</h2>
            <p>I’m Mark, also known as Kuraisler. I love when game controls feel like second nature. I aim for that same ease when people plan a date in Hearth or check nearby hazards in SeismicWatch.</p>
            <p>I built an RFID attendance system for 86 faculty and staff at STI College Santa Rosa. At Grow My Cleaning Company, I automated sales and hiring workflows in GoHighLevel and investigated missed bookings.</p>
            <p>I earned the Google IT Support Professional Certificate and studied networking with Cisco and cybersecurity with TryHackMe.</p>
            <div className="featured-builds">
              {['Hearth','SeismicWatch','STIRAMS Web'].map(title=>{
                const project=projects.find(p=>p.title===title);
                return <button key={title}
                  onPointerEnter={e=>{if(e.pointerType==='mouse') setProfilePreview(project);}}
                  onPointerDown={e=>{if(e.pointerType==='touch') setProfilePreview(project);}}
                  onPointerCancel={()=>setProfilePreview(null)}
                  onPointerMove={event=>{
                    if(event.pointerType!=='mouse') return;
                    const node=event.currentTarget;
                    const box=node.getBoundingClientRect();
                    node.style.setProperty('--projection-yaw',((event.clientX-box.left)/box.width-.5)*32+'deg');
                    node.style.setProperty('--projection-pitch',(.5-(event.clientY-box.top)/box.height)*16+'deg');
                  }}
                  onPointerLeave={()=>setProfilePreview(null)}
                  onFocus={()=>setProfilePreview(project)} onBlur={()=>setProfilePreview(null)}
                  onClick={()=>{setProfilePreview(null);openProject(project);}}>
                  {profilePreview===project && <span className={'projection '+(project.type==='Mobile'?'portrait':'landscape')} aria-hidden="true">
                    <span className="holo-volume">
                      <span className="holo-depth"/>
                      <span className="holo-face"><img src={project.screenshots[0]} alt=""/></span>
                    </span>
                    <span className="holo-emitter"/>
                  </span>}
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
          <ProfileDeck/>
        </section>

        }
        {activeSection === 'skills' && <SkillsScreen categories={techCategories} skills={techStack} onProject={openProject}/>}
        {activeSection === 'work-experience' && <TimelineScreen key="jobs" jobs={workExperience} onProject={openProject}/>}
        {activeSection === 'education' && <TimelineScreen key="schools" schools={education}/>}
        {activeSection === 'certificates' &&
        <section id="certificates" className="screen-body">
          <div className="w-full">
            <SectionHeading actions={<span className="award-count">{awards.length} earned</span>}>
              Certificates
            </SectionHeading>
            <div className="issuer-list">
              {['',...new Set(certificates.map(c=>c.issuer))].map(name=>
                <button key={name} aria-pressed={issuer===name} onClick={()=>{setIssuer(name);setCertPage(0);}}>{name||'All'}</button>)}
            </div>
            <div key={issuer+certPage} className="certificate-grid grid grid-cols-1 min-[380px]:grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5 sm:gap-3 md:gap-4">
              {awards.slice(certPage*4,certPage*4+4).map((cert, index) => (
                <div key={index} {...tiltProps(5)} className="credential group p-3 sm:p-4 md:p-5 bg-white border border-gray-100 rounded-xl sm:rounded-2xl hover:border-gray-300 hover:shadow-lg transition-all duration-300 flex flex-col">
                  <div className="flex justify-between items-start mb-3">
                    <AwardSeal cert={cert} open={()=>setSelectedCertificate(cert)}/>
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
                  <div className="credential-dates space-y-1 mb-3 text-[11px] text-gray-600">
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
           <div className="contact-layout" data-motion={tiltEnabled}>
             <div className="text-center mb-8 md:mb-12">
               <Letter length={draft.note?.length || 0} status={formStatus}
                 onWrite={()=>{(draft.name ? noteRef : nameRef).current?.focus();}}/>
               <h2 className="text-2xl sm:text-3xl font-bold text-[#111] mb-2 md:mb-3 tracking-tight">
                 Let's build <span className="flight-path">something.
                   <svg aria-hidden="true" viewBox="0 0 90 72" fill="currentColor">
                     <path d="M4 57C28 74 47 35 25 38S28 73 55 33" fill="none" stroke="currentColor" strokeWidth="1.5" strokeDasharray="3 4" strokeLinecap="round"/>
                     <g>
                       <path d="M33 21 81 6 50 28Z"/>
                       <path d="M50 28 81 6 52 33 49 43Z" opacity=".42"/>
                       <path d="M52 33 81 6 68 46Z" opacity=".8"/>
                     </g>
                   </svg>
                 </span>
               </h2>
               <p className="text-sm md:text-base text-gray-500">
                 Tell me what you’re building, who it’s for, and where I can help.
               </p>
               
               <div className="flex flex-col md:flex-row justify-center gap-3 md:gap-6 mt-4 md:mt-6 text-xs md:text-sm text-gray-600">
                 <div className="flex items-center justify-center gap-2">
                   <Mail size={14} className="contact-icon" aria-hidden="true"/> <a href="mailto:kuraisler.dev@gmail.com">kuraisler.dev@gmail.com</a>
                 </div>
                 <div className="flex items-center justify-center gap-2">
                   <Phone size={14} className="contact-icon" aria-hidden="true"/> <a href="tel:+639452934417">+63 945 293 4417</a>
                 </div>
               </div>
             </div>

             <form noValidate onChange={e => {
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
                       id="name" required aria-invalid={!!warnings.name} aria-describedby={warnings.name ? 'name-warning' : undefined}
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
                   {warnings.name && <p className="field-warning" role="alert" id="name-warning">
                     <AlertCircle size={16}/> {warnings.name}
                   </p>}
                 </div>
                  <div className="space-y-1.5 md:space-y-2">
                    <label htmlFor="email" className="text-xs md:text-sm font-semibold text-gray-700">Email</label>
                     <input 
                       type="email" 
                       id="email" required aria-invalid={!!warnings.email} aria-describedby={warnings.email ? 'email-warning' : undefined}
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
                     {warnings.email && <p className="field-warning" role="alert" id="email-warning">
                     <AlertCircle size={16}/> {warnings.email}
                   </p>}
                 </div>
                </div>
                
                <div className="space-y-1.5 md:space-y-2">
                  <label htmlFor="note" className="text-xs md:text-sm font-semibold text-gray-700">Message</label>
                   <textarea 
                    id="note" required aria-invalid={!!warnings.note} aria-describedby={warnings.note ? 'note-warning' : undefined}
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
                  {warnings.note && <p className="field-warning" role="alert" id="note-warning">
                     <AlertCircle size={16}/> {warnings.note}
                   </p>}
                 </div>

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

      <AnimatePresence>
      {selectedProject && <ProjectViewer key={selectedProject.id} project={selectedProject}
        artwork={getProjectArtwork(selectedProject)} index={mediaIndex} setIndex={setMediaIndex}
        full={fullscreenMode} expand={setFullscreenMode} close={()=>setSelectedProject(null)}
        themeToggle={viewerThemeToggle} player={ViewOnlyVideo} play={play}/>}
      </AnimatePresence>
      {started && <ConsoleControls screen={activeSection} navigate={navigate} project={selectedProject}
        full={fullscreenMode} certificate={selectedCertificate} play={play}/>}

      <AnimatePresence>
      {selectedCertificate && <CertificateViewer award={selectedCertificate} awards={awards}
        change={goCertificate} close={()=>setSelectedCertificate(null)} themeToggle={viewerThemeToggle} play={play}/>}
      </AnimatePresence>
    </div>
    </>
  );
};

export default ModernPortfolio;
