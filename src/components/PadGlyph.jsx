const shapes = {
  triangle: <path d="M12 3 22.5 21H1.5Z"/>,
  circle: <circle cx="12" cy="12" r="9.5"/>,
  cross: <path d="M3 3 21 21M21 3 3 21"/>,
  square: <rect x="3" y="3" width="18" height="18"/>
};

export default function PadGlyph({ shape }) {
  return <svg className={'pad-symbol '+shape} viewBox="0 0 24 24" aria-hidden="true"
    fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinejoin="miter" strokeLinecap="butt">
    {shapes[shape]}
  </svg>;
}
