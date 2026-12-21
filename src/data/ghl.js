// Public reconstructions only. No account exports, links or original screenshots.
const stories = [
  ['Hiring automation','18 workflows','Audit + drafts','#56e5cd',
    'I reviewed HR 01–18, corrected a stage handoff and drafted the last six workflows. Explore a sample applicant journey.',
    [
      ['Application','Check consent','Route by location','The form and survey capture the applicant’s preferred location. SMS steps require permission.'],
      ['Interview','Confirm the time','Send directions','The two-location draft pairs an interview slot with the correct arrival instructions.'],
      ['Attendance','Record outcome','Recover no-shows','The attendance branch separates candidates who attended from those who need a new invitation.']
    ]],
  ['Dream 100','6 + 2 workflows','Accelerated QA','#f7c275',
    'I mapped six commercial sales workflows and two long-term nurture workflows. Accelerated QA covered selected branches.',
    [
      ['Discovery','Discovery call','Walkthrough','The first two workflows take an initial conversation into a site visit.'],
      ['Proposal','Bid sent','Negotiation','The next two workflows separate waiting for a bid response from active negotiation.'],
      ['Nurture','Discovery nurture','Lost lead nurture','Two follow-up paths address early prospects and lost bids separately.'],
      ['Long term','12-month series','Exit controller','A separate workflow controls when monthly messages stop. Testing did not span a full year.']
    ]],
  ['Residential sales','12 workflows','Snapshot QA','#8cbaff',
    'I built a reusable sales snapshot and checked field mappings in two destination accounts.',
    [
      ['New inquiry','Speed to lead','Choose next step','Workflows 01–03 cover first contact, next steps and follow-up for leads who still need to book.'],
      ['Site visit','Confirm visit','Record outcome','Workflows 04–06 cover reminders, rescheduling and proposal follow-up.'],
      ['Retention','Tag customer','Renewal task','Workflows 07–09 distinguish recurring and one-time customers, assign renewal tasks and schedule monthly nurture.'],
      ['Stop rules','Check DND','Human handoff','Workflows 10–12 handle do-not-disturb, transfer replies to a person and close out sales stages.'],
      ['Transfer','Map five fields','Verify both copies','I repaired mappings for SMS consent, email permission, proposal links, service frequency and walkthrough references.']
    ]],
  ['Sales follow-up','15 sequences','Draft + QA','#cbadff',
    'I prepared 15 sequences and two supporting automations. Explore the draft rules for moving between stages.',
    [
      ['8 lead paths','New inquiry','Intro booked','Eight lead scenarios cover the period before an introductory call. Booking should stop the earlier reminders.'],
      ['3 call paths','Intro call','Arrange visit','Three introductory-call paths separate the call stage from site visits.'],
      ['4 visit paths','Visit booked','Follow up','Four visit paths cover walkthrough follow-up. The QA checklist includes timing, replies and opt-outs.'],
      ['Exit checks','Reply received','Stop prior path','Two supporting automations manage replies and sequence changes. These rules were prepared in draft.']
    ]],
  ['CRM field audit','106 fields','20 folders','#67dbfa',
    'I catalogued field definitions by object so the team could review cleanup candidates before changing records.',
    [
      ['Contacts','83 definitions','Person data','Contact fields describe an individual. Consent is one example of a value that can control a workflow.'],
      ['Opportunities','10 definitions','Deal data','Opportunity fields belong to a specific sales opportunity. A proposal link illustrates why deal context matters.'],
      ['Companies','13 definitions','Business data','Company fields hold shared business information. The audit documented definitions without deleting records.']
    ]],
  ['Voice & messaging','3 link fixes','Targeted fixes','#ff9da7',
    'I reviewed phone menus, updated a voice assistant prompt and investigated appointment messaging.',
    [
      ['Inbound call','Review IVR menu','Check routing','I traced phone menu choices to see where an inbound caller would be directed.'],
      ['Voice AI','Revise prompt','Phone screening','I updated a voice assistant prompt and separately drafted phone-screening instructions.'],
      ['Appointments','24 hours before','1 hour before','I removed three unrelated hiring actions from an estimate reminder workflow and corrected three interview links in a separate workflow.'],
      ['Cancellation','Cancel test slot','Check queue','An isolated test reproduced reminders remaining scheduled after cancellation. I documented the issue for support. Resolution was unconfirmed.']
    ]],
  ['Landing pages','9 code blocks','Modular build','#a7e87a',
    'I divided a landing page into nine independently editable HTML and JavaScript blocks and worked on two other funnels.',
    [
      ['Landing page','HTML sections','JavaScript','Splitting a page into separate builder blocks lets an editor revise a section without replacing the whole page.'],
      ['Hiring funnel','Application form','Survey review','I reviewed the form, consent choices and styling as part of the applicant journey.'],
      ['Event page','Registration','Draft review','I redesigned the event registration page and saved the changes for review before publication.']
    ]],
  ['Training & QA','20 guides','Team handoff','#f7b282',
    'I wrote individual workflow guides and a 28-page illustrated manual. These examples summarize the private materials.',
    [
      ['Guide library','12 residential','8 commercial','The library contains 12 residential, six Dream 100 and two monthly nurture guides.'],
      ['Hiring guide','Book test slot','Check arrival info','A sample check compares the appointment time, arrival window and entrance instructions in the confirmation.'],
      ['Sales guide','Choose a tag','Check sequence','A sample exercise follows a test record through tag selection and enrollment, then checks when follow-up should stop.'],
      ['QA report','Expected result','Observed result','The handoff separates configuration from test evidence and flags unresolved behavior for review.']
    ]]
];

const cases = [
  {
    question:'How can applicants reach the right interview without duplicate reminders?',
    result:'I repaired a stage handoff and drafted location-specific routing. The archive shows the first four drafts, including the attendance review.',
    flow:['Application','Check consent','Interview booked','Attended?','Evaluate','Rebook'],
    proof:['intake','funnel']
  },
  {
    question:'When should a commercial prospect receive another follow-up?',
    result:'I separated discovery, walkthrough and bid stages. A stage check stops the next discovery email when the deal moves forward. I tested selected paths with shorter waits.',
    flow:['Stage change','Assign call','Wait one day','Still in stage?','Follow up','End sequence'],
    proof:['discovery','com-pipeline','com-add-opportunity','com-monthly-start']
  },
  {
    question:'How can a team reuse the same sales process in another account?',
    result:'I repaired five field mappings and checked two destination accounts. The action panels below show the decisions behind the 12 workflows.',
    flow:['New inquiry','Call task','Check lead fit','Visit booked?','Set reminder','Nurture'],
    proof:['res-pipeline','res-add-opportunity',...Array.from({length:12},(_,i)=>'res-wf'+String(i+1).padStart(2,'0')+'-panel')]
  },
  {
    question:'How do we avoid chasing a prospect who has already replied?',
    result:'I built draft stop rules for replies and stage changes. The recovery canvas is a separate example of how I routed lost opportunities. It does not show all 15 drafts.',
    flow:['New lead','Select stage','Queue message','Reply received?','Hand to staff','Check stage'],
    proof:['recovery','res-workflow-settings','res-wf11-panel','res-wf12-panel']
  },
  {
    question:'Which fields can a team safely review before changing a CRM?',
    result:'I classified 83 contact, 10 opportunity and 13 company definitions. The examples show how values and fields are used. The private inventory stays offline.',
    flow:['20 folders','106 fields','Check object','Contact field?','83 contacts','23 other fields'],
    proof:['res-custom-values','res-wf03-panel','res-add-opportunity']
  },
  {
    question:'Why did an estimate reminder contain hiring actions?',
    result:'I removed three unrelated actions and checked the 24-hour and one-hour email and SMS steps. This capture covers reminders only. The phone screening work was separate.',
    flow:['Appointment','Wait to 24h','Email + SMS','1 hour left','Send SMS','Then email'],
    linear:true, proof:['estimate','res-wf04-panel']
  },
  {
    question:'How can the team revise one section without rebuilding a page?',
    result:'I split one landing page into nine code blocks. The pictured application funnel is a separate review showing how scheduling, application and confirmation pages fit together.',
    flow:['Funnel review','Application','Consent check','Form complete?','Thank you','Review fields'],
    proof:['funnel','intake']
  },
  {
    question:'How can staff check a workflow without contacting a customer?',
    result:'I documented isolated testing and escalated a reminder that stayed queued after cancellation. The guide excerpts show setup and routing. The cancellation outcome remained open.',
    flow:['Test record','Book a slot','Cancel booking','Still queued?','Escalate','Record pass'],
    proof:['com-add-opportunity','res-workflow-settings','res-wf05-panel','res-wf10-panel']
  }
];

// Same six checkpoints on the wide console and portrait device layouts.
function diagram(title,metric,color,study,i,portrait=false) {
  const w=portrait?780:1440, h=portrait?1160:880;
  const ink='#101e2a';
  const points=portrait
    ? [[208,320],[572,320],[572,520],[208,520],[208,798],[572,798]]
    : [[235,346],[720,346],[1205,346],[1205,638],[720,638],[235,638]];
  const links=portrait
    ? ['M366 320H409','M572 386V448','M414 520H371','M208 586V726',study.linear?'M366 798H409':'M330 586V649H572V726']
    : ['M418 346H530','M903 346H1015','M1205 412V565','M1022 638H910',study.linear?'M537 638H425':'M1205 704V764H235V711'];
  const r=portrait?158:183;
  const nodes=points.map(([x,y],j)=>{
    const dark=j===0||j===3;
    const tag=['START','STEP 01','STEP 02',study.linear?'WAIT':'DECISION',study.linear?'STEP 03':'YES',study.linear?'FINISH':'NO'][j];
    return `<g transform="translate(${x} ${y})">
      <rect x="-${r}" y="-66" width="${2*r}" height="132" rx="21" fill="${dark?ink:'#fff'}" stroke="${ink}" stroke-width="3"/>
      <circle cx="${26-r}" cy="-29" r="7" fill="${dark?color:ink}"/>
      <text x="${46-r}" y="-22" fill="${dark?color:ink}" font-size="20" letter-spacing="3">${tag}</text>
      <text y="32" text-anchor="middle" fill="${dark?'white':ink}" font-size="${portrait?32:37}">${study.flow[j]}</text>
    </g>`;
  }).join('');
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" font-family="Arial,sans-serif" font-weight="700" fill="${ink}">
    <defs>
      <pattern id="grid" width="26" height="26" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.6" opacity=".17"/></pattern>
      <marker id="tip" markerWidth="6" markerHeight="6" refX="5" refY="3" orient="auto"><path d="M0 0L6 3L0 6Z" fill="${ink}"/></marker>
    </defs>
    <rect width="100%" height="100%" fill="#fbfcf9"/><rect width="100%" height="100%" fill="${color}" opacity=".23"/>
    <rect width="100%" y="215" height="${h-305}" fill="url(#grid)"/>
    <rect width="100%" height="215" fill="${color}"/>
    <text x="48" y="66" font-size="25" letter-spacing="4">GROW   /   CASE ${String(i+1).padStart(2,'0')}</text>
    <text x="44" y="164" font-size="${portrait?68:89}" letter-spacing="-3">${title}</text>
    <g fill="none" stroke="${ink}" stroke-width="5" stroke-linejoin="round" marker-end="url(#tip)">${links.map(d=>'<path d="'+d+'"/>').join('')}</g>
    ${nodes}
    <path d="M44 ${h-88}H${w-44}" stroke="${ink}" stroke-width="2"/>
    <text x="44" y="${h-32}" font-size="29">${metric}</text>
    <text x="${w-44}" y="${h-32}" font-size="21" text-anchor="end" letter-spacing="2">RECONSTRUCTED MAP</text>
  </svg>`;
  return 'data:image/svg+xml,'+encodeURIComponent(svg.replaceAll('&','&amp;'));
}

// Individually reviewed excerpts from the archived workflow guides.
const captures = [
  ['next-level','Next Level � Event page','The hero links to both the schedule and registration.'],
  ['next-phone','Next Level � Mobile','The stacked navigation keeps the registration action above the event introduction.'],
  ['next-schedule','Next Level � Schedule','Eight dates were listed with group limits and a registration link.'],
  ['next-registration','Next Level � Typeform','The embedded event form opens from this welcome screen.'],
  ['d5','D5 � Service page','The opening section introduces the brand and links to the inquiry section.'],
  ['d5-phone','D5 � Mobile','The service introduction and numbered benefits stack into a single column.'],
  ['discovery','Discovery call � 35% zoom','A pipeline change starts the call task and first email. The two decision points check the stage before another follow-up.'],
  ['estimate','Estimate reminders � 42% zoom','Follow the chain from the appointment trigger through two waits. The first pair sends email then SMS. The final pair reverses that order.'],
  ['recovery','Lost opportunity recovery � 20% zoom','The wide view shows how several entry paths narrow into a longer follow-up sequence. Exit branches keep ineligible opportunities out of later messages.'],
  ['intake','Hiring workflow drafts','Four separate drafts handle intake, scheduling, reminders and evaluation. Enrollment counts were zero at capture time.'],
  ['funnel','Application funnel','The steps panel separates the application and scheduling pages from the thank-you page and policy links.'],
  ['com-pipeline','Dream 100 pipeline','The empty documentation view shows how a commercial lead progresses from prospect to discovery call and walkthrough.'],
  ['com-add-opportunity','Commercial opportunity','The guide marks the pipeline, starting stage, open status and owner fields for a new opportunity.'],
  ['com-monthly-start','Monthly nurture trigger','The enrollment trigger listens for the addition of a nurture tag.'],
  ['res-pipeline','Residential pipeline','The first three columns separate new leads, two-way contact and follow-up to book a visit.'],
  ['res-add-opportunity','New opportunity','This blank example starts an open residential opportunity in New Lead.'],
  ['res-wf01-panel','01 · First call','The task uses merge fields for the first name and phone number. The instructions distinguish an attempted call from successful contact.'],
  ['res-wf02-panel','02 · Qualification','The owner chooses a next stage after the first two-way conversation.'],
  ['res-wf03-panel','03 · SMS consent','The SMS branch checks for explicit permission before starting booking reminders.'],
  ['res-wf04-panel','04 · Appointment timing','A wait action uses the confirmed appointment from the trigger and resumes one day before the visit.'],
  ['res-wf05-panel','05 · Visit outcome','The branch checks which workflow trigger fired to identify an attended walkthrough.'],
  ['res-wf06-panel','06 · Proposal follow-up','The quote branch checks the pipeline stage before continuing follow-up.'],
  ['res-wf07-panel','07 · Customer type','The recurring customer branch uses the current pipeline stage to classify the sale.'],
  ['res-wf08-panel','08 · Renewal task','The owner receives the renewal opportunity reference and due date so the original sale stays intact.'],
  ['res-wf09-panel','09 · Email permission','The monthly sequence has a dedicated branch for contacts who allow email.'],
  ['res-wf10-panel','10 · Outbound DND','This action enables do-not-disturb for outbound messages across all channels.'],
  ['res-wf11-panel','11 · Reply routing','The sales-active tag limits the reply branch to the intended contacts.'],
  ['res-wf12-panel','12 · Stage exit','The exit branch checks whether the opportunity has moved outside the nurture stages.'],
  ['res-custom-values','CRM configuration','The guide shows placeholder business details and booking values used to prepare the snapshot for setup.'],
  ['res-workflow-settings','Enrollment settings','This example allows re-entry, disables multiple opportunities and enables stop on response.']
].map(([name,title,description])=>{
  const asset = '/ghl/'+name+'.png';
  return {name,asset,poster:asset,title,description};
});

const examples = [
  {
    title:'Next Level 2027', demo:'registration', status:'GoHighLevel · Event funnel draft',
    question:'How do attendees choose a training date?',
    description:'I built the event funnel around two choices. Visitors can compare the small-group dates or jump straight to the embedded Typeform registration.',
    result:'I separated the schedule, event formats and registration into editable sections. The original registration screen is in the archive. The example uses sample choices.',
    proof:['next-level','next-phone','next-schedule','next-registration']
  },
  {
    title:'D5 Cleaning Solutions', demo:'inquiry', status:'GoHighLevel · Service funnel draft',
    question:'How does a visitor go from browsing services to requesting a quote?',
    description:'I built nine editable HTML and JavaScript sections, from the service introduction to the FAQ and inquiry area.',
    result:'The GHL draft reserved space for a future inquiry form. I built the interactive example here to demonstrate how service requests could be routed.',
    proof:['d5','d5-phone']
  },
  {
    title:'Forms & surveys', demo:'survey', status:'Interactive example · Sample data',
    question:'Which question should a lead see next?',
    description:'Try the service survey below. The first answer changes the next question and the suggested follow-up.',
    result:'This example illustrates conditional logic. The archive shows separate examples of an event registration form, an application funnel and an SMS consent check.',
    proof:['next-registration','funnel','res-wf03-panel']
  }
].map((study,i)=>{
  const evidence=study.proof.map(name=>captures.find(item=>item.name===name));
  if(study.demo==='survey'){
    const graph={flow:['Start survey','Choose space','Route answer','Commercial?','Site size','Room count']};
    const map=portrait=>diagram('Forms & surveys','2 paths','#90e3c7',graph,i,portrait);
    return {...study,evidence,asset:map(false),phone:map(true),ipad:map(true)};
  }
  return {...study,evidence,asset:evidence[0].asset+'?case',phone:evidence[1].asset};
});

export const ghl = {
  captures, showcase:captures.map(item=>item.asset),
  id:23, title:'Grow My Cleaning Company', slug:'ghl', subtitle:'Junior GHL Tech Specialist', type:'Websites',
  date:'Sept – Dec 2026', status:'Case study', stats:{platform:'Web',year:'2026',status:'Case study'},
  logo:'/grow-my-cleaning-company.png',
  desc:'I built and audited GoHighLevel workflows for hiring and sales. Explore the Next Level and D5 funnels, try sample forms and trace eight workflow maps.',
  purpose:'Help teams track the next action for each inquiry or application and stop unnecessary reminders.',
  audience:'Hiring coordinators, sales staff and CRM administrators.',
  features:['Try an event form, a cleaning inquiry and a branching survey.','Explore eight workflow maps and select a scenario for details.','Trace handoffs, consent checks and follow-up timing.','Compare draft rules with tested behavior.'],
  implementation:[
    {title:'Process mapping',detail:'I mapped sales stages, consent checks and exit conditions before packaging reusable workflows into snapshots.'},
    {title:'Verification',detail:'I checked transferred fields, tested selected branches with isolated records and documented issues for handoff.'}
  ],
  stackGroups:[{label:'Automation',items:['GoHighLevel','Workflows','CRM','Snapshots','Voice AI']},{label:'Web',items:['HTML','CSS','JavaScript']}],
  scope:'Includes audits, drafts, implemented fixes and selected QA results. The interactive examples run locally without live accounts, messages or customer records.',
  modules:[...examples,...stories.map(([title,metric,status,color,description,steps],i)=>{
    const study=cases[i];
    const portrait=diagram(title,metric,color,study,i+examples.length,true);
    const evidence=study.proof.map(name=>captures.find(item=>item.name===name));
    return {title,description,steps,status,evidence,question:study.question,result:study.result,
      asset:diagram(title,metric,color,study,i+examples.length),ipad:portrait,phone:portrait};
  })]
};
