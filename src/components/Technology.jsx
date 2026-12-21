import { SiCss, SiExpo, SiNodedotjs, SiNumpy, SiPhosphoricons, SiPytest, SiRadixui,
  SiReactrouter, SiRust, SiTailscale, SiTauri, SiVercel, SiNextdotjs, SiFlask, SiUnity } from 'react-icons/si';
import { AppWindow, AudioLines, Boxes, Braces, Cable, ChartColumn, Clock, CodeXml,
  Database, FileText, Globe, KeyRound, Layers, MapPin, Network, ScanFace, Video } from 'lucide-react';

const logos = {
  React:'react', TypeScript:'typescript', 'Tailwind CSS':'tailwindcss', Motion:'framermotion',
  'Framer Motion':'framermotion', HTML:'html5', JavaScript:'javascript', Vite:'vitejs',
  Kotlin:'kotlin', 'Jetpack Compose':'jetpackcompose',
  'C#':'csharp', '.NET':'dotnetcore', SQLite:'sqlite', PostgreSQL:'postgresql', pg:'postgresql',
  'SQL Server LocalDB':'microsoftsqlserver', Supabase:'supabase', Python:'python', OpenCV:'opencv',
  Flutter:'flutter', Dart:'dart', Java:'java', Android:'android', AppCompat:'android',
  Capacitor:'capacitor', Docker:'docker', Cloudflare:'cloudflare', FastAPI:'fastapi'
};
const symbols = {
  Expo:SiExpo, 'Node.js':SiNodedotjs, CSS:SiCss, 'Phosphor Icons':SiPhosphoricons,
  'Next.js':SiNextdotjs, Flask:SiFlask, 'Flask-SocketIO':SiFlask, Unity:SiUnity,
  'Radix UI':SiRadixui, 'React Router':SiReactrouter, Rust:SiRust, Tauri:SiTauri,
  Vercel:SiVercel, Tailscale:SiTailscale, NumPy:SiNumpy, pytest:SiPytest,
  WPF:AppWindow, 'Windows Forms':AppWindow, XAML:CodeXml, 'CommunityToolkit.Mvvm':Boxes,
  'Universal Render Pipeline':Layers, NavMesh:Network, 'Unity Input System':Cable,
  Riverpod:Layers, face_recognition:ScanFace, DispatcherTimer:Clock, WorkManager:Clock,
  localStorage:Database, Room:Database, 'ADO.NET':Database, SQLCipher:Database,
  WebRTC:Video, Media3:Video, HTML5:Video, HTTP:Globe, OkHttp:Globe, Retrofit:Globe,
  JSON:Braces, MIDI:AudioLines, AlphaTab:AudioLines, bcrypt:KeyRound,
  'Material Components':Layers, RecyclerView:Layers, 'Navigation Compose':Network,
  'Cloudflare R2':Database, 'AWS S3 SDK':Database, 'Upstash Redis':Database, Npgsql:Database,
  Dapper:Database, 'USB RFID input':Cable, 'Google Play Location':MapPin, MapLibre:MapPin,
  'Nearby Connections':Network, 'Android PdfDocument':FileText, 'Apache POI':FileText,
  'Flutter Markdown':FileText, Mammoth:FileText, iTextSharp:FileText, Tesseract:ScanFace,
  Timeline:Clock, 'Full-screen event displays':AppWindow, Demucs:AudioLines, 'yt-dlp':Video,
  cryptography:KeyRound, Recharts:ChartColumn, 'PDF.js':FileText
};

export default function Technology({name}) {
  const base = name.replace(/ [0-9].*$/, '');
  const key = base in symbols || base in logos ? base : name.split(' ')[0];
  const file = logos[key] ? logos[key]+'-original' :
    key==='Firebase' || name==='Cloud Firestore' ? 'firebase-plain' : key==='FFmpeg' ? 'ffmpeg' : null;
  const Icon = symbols[key] || Boxes;
  return <span className="technology-tag">
    {file ? <img width="17" height="17" alt="" src={'/technologies/'+file+'.svg'}/> :
      <Icon size={17} aria-hidden="true"/>}
    {name}
  </span>;
}
