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

// Draw the same public data in each device aspect ratio.
function diagram(title, metric, status, color, steps, number, width, height) {
  const narrow = width < 850;
  const left = narrow ? 44 : 530;
  const top = narrow ? 420 : 174;
  const gap = Math.floor((height-top-40)/steps.length);
  const rows = steps.map(([label,from,to],i)=>{
    const y = top+i*gap;
    const w = width-left-44;
    return `<g transform="translate(${left} ${y})">
      <rect width="${w}" height="${gap-14}" rx="18" fill="#14243b" stroke="#314560"/>
      <text x="24" y="${gap/2-14}" font-size="22" fill="${color}">0${i+1}   /   ${label}</text>
      <text x="24" y="${gap/2+18}" font-size="${narrow?23:26}">${from}  →  ${to}</text>
    </g>`;
  }).join('');
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" font-family="Arial,sans-serif" fill="#f1f7ff">
    <defs><radialGradient id="light"><stop stop-color="${color}" stop-opacity=".24"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>
    <rect width="100%" height="100%" fill="#091322"/><circle cx="140" cy="160" r="540" fill="url(#light)"/>
    <g fill="${color}"><circle cx="56" cy="64" r="9"/><text x="82" y="73" font-size="24" letter-spacing="4">GHL   /   SYSTEMS</text>
    <text x="${width-44}" y="73" font-size="24" text-anchor="end">0${number}   /   08</text></g>
    <path d="M44 108H${width-44}" stroke="#415570"/>
    <g transform="translate(44 ${narrow?172:300})">
      <text font-size="23" fill="${color}" letter-spacing="3">${status.toUpperCase()}</text>
      <text y="75" font-size="47" font-weight="bold">${title}</text>
      <text y="151" font-size="45" fill="${color}">${metric}</text>
      <text y="200" font-size="22" fill="#b4c9df">Illustrative workflow map</text>
    </g>${rows}</svg>`;
  return 'data:image/svg+xml,'+encodeURIComponent(svg.replaceAll('&','&amp;'));
}

// Individually reviewed excerpts from the archived workflow guides.
const captures = [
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
  return {asset,poster:asset,title,description};
});

export const ghl = {
  captures, showcase:captures.map(item=>item.asset),
  id:23, title:'Grow My Cleaning Company', slug:'ghl', subtitle:'Junior GHL Tech Specialist', type:'Websites',
  date:'Sept – Dec 2026', status:'Case study', stats:{platform:'Web',year:'2026',status:'Case study'},
  logo:'/grow-my-cleaning-company.png',
  desc:'I built and audited GoHighLevel workflows for hiring and sales. Explore eight interactive maps and 19 archived screenshots of the configuration.',
  purpose:'Help teams track the next action for each inquiry or application and stop unnecessary reminders.',
  audience:'Hiring coordinators, sales staff and CRM administrators.',
  features:['Explore eight workflow maps and select a scenario for details.','Trace handoffs, consent checks and follow-up timing.','Compare draft rules with tested behavior.'],
  implementation:[
    {title:'Process mapping',detail:'I mapped sales stages, consent checks and exit conditions before packaging reusable workflows into snapshots.'},
    {title:'Verification',detail:'I checked transferred fields, tested selected branches with isolated records and documented issues for handoff.'}
  ],
  stackGroups:[{label:'Automation',items:['GoHighLevel','Workflows','CRM','Snapshots','Voice AI']},{label:'Web',items:['HTML','CSS','JavaScript']}],
  scope:'Includes audits, drafts, implemented fixes and selected QA results. The interactive examples run locally without live accounts, messages or customer records.',
  modules:stories.map(([title,metric,status,color,description,steps],i)=>{
    const render=(w,h)=>diagram(title,metric,status,color,steps,i+1,w,h);
    const capture = {'Dream 100':'com-pipeline','Residential sales':'res-pipeline','CRM field audit':'res-custom-values','Training & QA':'res-workflow-settings'}[title];
    return {title,description,steps,capture,asset:render(1360,820),ipad:render(800,1080),phone:render(620,1280)};
  })
};
