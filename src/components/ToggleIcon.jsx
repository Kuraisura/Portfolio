// Keep both glyphs mounted so a quick second press reverses the transition.
export default function ToggleIcon({ active, onIcon, offIcon, size }) {
  const On = onIcon, Off = offIcon;
  return <span aria-hidden="true" className="toggle-icon" data-active={active}>
    <On size={size}/>
    <Off size={size}/>
  </span>;
}
