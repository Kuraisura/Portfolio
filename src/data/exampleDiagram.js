const paths = [
  'Compare dates|Choose session|Register','Open event|Review dates|Sign up','Pick format|Check capacity|Choose date','Select session|Fill in form|Submit',
  'Browse services|Check scope|Request quote','Select service|Review details|Inquire',
  'Stage change|Create task|Discovery call','Visit booked|Wait|Send reminder','Lost opportunity|Check eligibility|Follow up',
  'Intake|Interview|Evaluation','Application|Schedule|Thank you','Prospect|Discovery|Walkthrough','Select pipeline|Set stage|Assign owner',
  'Add tag|Enroll|Monthly email','New lead|Two-way contact|Book visit','New lead|Create record|Open',
  'Call task|Attempt call|Log outcome','First call|Qualify|Set stage','Read consent|Check opt-out|Send or skip','Appointment|Wait|Reminder',
  'Visit|Check outcome|Route lead','Proposal|Check status|Follow up','Customer type|Check frequency|Set path','Original sale|Renewal date|Assign task',
  'Monthly check|Email consent|Send or skip','Opt-out|Set DND|Stop outreach','Reply|Check active tag|Route reply','Stage change|Check eligibility|Exit nurture',
  'Set values|Insert links|Verify','Entry rules|Allow re-entry|Stop on reply'
];

function escapeXml(value) {
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
}

// Rebuild the logic from public descriptions without embedding client captures.
export function exampleDiagram(title,description,index,cover=false) {
  const labels=paths[cover && index===1 ? 4 : index].split('|');
  const accent=['#64eed3','#9fc6ff','#ffd293','#ccaaff'][index%4];
  const lines=[];
  for(const word of description.split(' ')){
    if(!lines.length || lines.at(-1).length+word.length>55) lines.push(word);
    else lines[lines.length-1]+=' '+word;
  }
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="680" viewBox="0 0 1200 680">
    <rect width="1200" height="680" fill="#0b1929"/>
    <g font-family="Arial,sans-serif" fill="white">
    <text x="64" y="80" font-size="24" fill="${accent}" letter-spacing="3">${cover?'FUNNEL':'EXAMPLE'} / ${String(index+1).padStart(2,'0')}</text>
    <text x="64" y="169" font-size="56" font-weight="bold">${escapeXml(title)}</text>
    <path d="M90 311H1090" stroke="${accent}" stroke-width="3" stroke-dasharray="6 5"/>
    ${labels.map((label,i)=>`<g transform="translate(${64+i*374} 240)">
      <rect width="324" height="142" rx="18" fill="#152d41" stroke="${accent}"/>
      <text x="24" y="46" fill="${accent}" font-size="22">0${i+1}</text>
      <text x="24" y="104" font-size="30">${escapeXml(label)}</text></g>`).join('')}
    ${lines.map((line,i)=>`<text x="64" y="${465+i*44}" font-size="32">${escapeXml(line)}</text>`).join('')}
    </g></svg>`;
  return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
}
