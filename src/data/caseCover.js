// Each illustration uses the same light source, but a different silhouette.
const repeat = (n,draw) => Array.from({length:n},(_,i)=>draw(i)).join('');
const line = d => '<path d="'+d+'"/>';
const ring = (x,y,r) => '<circle cx="'+x+'" cy="'+y+'" r="'+r+'"/>';
const orbit = (count,shape) => repeat(count,i=>
  '<g transform="rotate('+360*i/count+')">'+shape+'</g>');

const illustrations = {
  'Hiring automation': () => orbit(8,ring(0,-238,39)+line('M-68 -147 Q0 -240 68 -147'))+
    ring(0,0,150)+ring(0,-36,51)+line('M-92 87 C-90 -2 90 -2 92 87')+
    orbit(48,line('M0 -295v13')),
  'Dream 100': () => repeat(52,i=>
    '<ellipse rx="282" ry="117" transform="rotate('+i*3.46+')" />')+
    ring(0,0,75)+ring(0,0,54)+ring(0,0,26)+
    '<path d="M0 0L219 -219M179 -179l4 -65 41 -41 -5 66 66 -4 -42 42z" stroke="#fff" stroke-width="8"/>',
  'Residential sales': () => repeat(15,i=>
    '<g transform="translate('+i*8+' '+(-i*7)+')">'+line('M-263 7L-64 -164 133 7V235H-263ZM-119 235V77H-9V235')+'</g>'),
  'Sales follow-up': () => repeat(10,i=>
    '<g transform="translate('+(-107+i*21)+' '+(115-i*24)+') rotate(-13)">'+
    line('M-192 -108H192V108H-192ZM-192 -108L0 34 192 -108')+'</g>'),
  'CRM field audit': () => repeat(15,i=>
    '<ellipse cy="'+(i*27-189)+'" rx="219" ry="86"/>')+line('M-219 -189V189M219 -189V189'),
  'Voice & messaging': () => repeat(49,i=>{
    const h=Math.round(16+212*Math.abs(Math.cos(i*.28)*Math.sin(i*.39))*Math.sin(i*Math.PI/48));
    return '<rect rx="4" x="'+(i*12-288)+'" y="'+(-h)+'" width="6" height="'+h*2+'"/>';
  }),
  'Landing pages': () => repeat(4,i=>'<g transform="translate(0 '+(i*97-145)+')">'+
    line('M-275 0L0 -126 275 0 0 126ZM-275 9L0 135 275 9')+'</g>'),
  'Training & QA': () => orbit(36,line('M0 -291v60'))+ring(0,0,211)+ring(0,0,195)+
    repeat(8,i=>'<g transform="translate(0 '+(i*6-20)+')">'+line('M-118 -5L-32 85 130 -88')+'</g>'),
  'Forms & surveys': () => repeat(3,i=>'<g transform="translate(0 '+(i-1)*155+')">'+
    ring(-185,0,48)+line('M-94 -18H225M-94 18H115')+'</g>')+
    line('M-207 0L-182 24 -135 -36')
};

export function caseCover(title,metric,color,study,i,portrait=false) {
  const [first,...rest]=title.split(' ');
  const number=String(i+1).padStart(2,'0');
  const w=portrait?760:1440,h=portrait?1180:860;
  const art=illustrations[title]();
  const size=rest.join(' ').length>8?100:119;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="Arial,sans-serif" fill="#f3f7ff">
    <defs>
      <radialGradient id="light"><stop stop-color="${color}" stop-opacity=".32"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient>
      <linearGradient id="metal" x2=".85" y2="1"><stop stop-color="#fff"/><stop offset=".29" stop-color="${color}"/><stop offset=".56" stop-color="#fff"/><stop offset=".78" stop-color="${color}"/><stop offset="1" stop-color="${color}" stop-opacity=".28"/></linearGradient>
      <pattern id="dust" width="115" height="89" patternUnits="userSpaceOnUse"><circle cx="7" cy="7" r="1.3" opacity=".4"/><circle cx="62" cy="57" r="1" opacity=".25"/></pattern>
    </defs>
    <rect width="100%" height="100%" fill="#080e18"/>
    <rect width="100%" height="100%" fill="url(#dust)"/>
    <g transform="translate(${portrait?'380 700':'1040 417'})">
      <circle r="615" fill="url(#light)"/>
      <g fill="none" stroke="${color}" opacity=".2">${repeat(5,j=>ring(0,0,322+j*27))}</g>
      <g fill="none" stroke="${['Forms & surveys','Training & QA'].includes(title)?color:'url(#metal)'}" stroke-width="${title==='Dream 100'?2:4}" stroke-linecap="round" stroke-linejoin="round">${art}</g>
    </g>
    <g transform="translate(58 0)">
      <path d="M0 55h10v31H0zm17 0h10v31H17zm17 0h10v31H34z" fill="${color}"/>
      <text x="66" y="81" font-size="24" font-weight="bold" letter-spacing="5">GROW / ${number}</text>
      <g transform="translate(0 ${portrait?222:368})" font-weight="bold" letter-spacing="-5">
        <text font-size="119" textLength="${Math.min(627,first.length*72)}" lengthAdjust="spacingAndGlyphs">${first}</text>
        <text y="112" font-size="${size}" fill="${color}">${rest.join(' ')}</text>
      </g>
      <g transform="translate(0 ${h-115})">
        <path d="M0 0H${w-116}" stroke="#fff" opacity=".35"/>
        <text y="71" font-size="38" font-weight="bold">${metric}</text>
        <text x="${w-116}" y="71" text-anchor="end" fill="${color}" font-size="26">${study.flow[0]}</text>
      </g>
    </g>
  </svg>`;
  return 'data:image/svg+xml,'+encodeURIComponent(svg.replaceAll('&','&amp;'));
}
