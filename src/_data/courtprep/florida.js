// Florida content for the court prep checklist.
// Every deadline below was read from the source it links to on December 25, 2026.
// To add a state, copy this file and src/court-prep/florida.html, and check the
// date counting in src/js/court-prep.js: it follows Florida's Rule 2.514.
const FAMILY_PDF = 'https://www-media.floridabar.org/uploads/2026/09/2027_04-OCT-Family-Law-Rules-of-Procedure-10-1-2026.pdf';
const GENERAL_PDF = 'https://www-media.floridabar.org/uploads/2026/12/2027_06-DEC-Florida-Rules-of-General-Practice-and-Judicial-Administration-12-17-2026.pdf';
const statute = (section) => `https://www.leg.state.fl.us/statutes/index.cfm?App_mode=Display_Statute&URL=${section.startsWith('742') ? '0700-0799/0742' : '0000-0099/0061'}/Sections/${section.startsWith('742') ? '0' : '00'}${section}.html`;
const family = (number, page) => ({ label: `Family Rule ${number}`, url: `${FAMILY_PDF}#page=${page}` });

export default {
  id: 'florida',
  name: 'Florida',
  checked: 'December 25, 2026',

  rules: {
    response: family('12.140', 44),
    time: family('12.090', 34),
    disclosure: family('12.285', 69),
    interrogatories: family('12.340', 94),
    documents: family('12.350', 98),
    admissions: family('12.370', 110),
    children: family('12.407', 118),
    trial: family('12.440', 131),
    magistrate: family('12.490', 136),
    hearingOfficer: family('12.491', 142),
    defaults: family('12.500', 150),
    rehearing: family('12.530', 155),
    mediation: family('12.740', 191),
    counting: { label: 'Rule 2.514', url: `${GENERAL_PDF}#page=168` },
    service: { label: 'Rule 2.516', url: `${GENERAL_PDF}#page=173` },
    appeal: { label: 'Appellate Rule 9.110', url: 'https://floridacourtrules.com/appellate-procedure/rule-9.110/' },
    course: { label: '§ 61.21', url: statute('61.21') },
    timesharing: { label: '§ 61.13', url: statute('61.13') },
    relocation: { label: '§ 61.13001', url: statute('61.13001') },
    paternity: { label: '§ 742.10', url: statute('742.10') },
  },

  // steps: days to count, in order. Negative numbers count backward.
  events: [
    { id: 'served', label: 'I was served with the petition', results: [
      { label: 'Serve and file your written response', steps: [20], rule: 'response', late: 'If no default has been entered yet, you may still be able to respond. Call the clerk or an attorney right away.' },
      { label: 'Object in writing to any of the required financial disclosure', steps: [45, -5], rule: 'disclosure' },
      { label: 'Give the other parent your financial disclosure', steps: [45], rule: 'disclosure' },
      { label: 'Finish the parenting course (divorce cases)', steps: [45], rule: 'course' },
    ] },
    { id: 'filed', label: 'I filed the petition', results: [
      { label: 'Finish the parenting course (divorce and paternity cases)', steps: [45], rule: 'course' },
    ] },
    { id: 'other-served', label: 'The other parent was served with my petition', results: [
      { label: "The other parent's written response is due", steps: [20], rule: 'response' },
      { label: 'Object in writing to any of the required financial disclosure', steps: [45, -5], rule: 'disclosure' },
      { label: 'Both parents exchange financial disclosure', steps: [45], rule: 'disclosure' },
    ] },
    { id: 'counter', label: 'I was served with a counterpetition', results: [
      { label: 'Serve and file your answer to the counterpetition', steps: [20], rule: 'response' },
    ] },
    { id: 'relocation', label: 'I was served with a petition to relocate with my child', results: [
      { label: 'File and serve your written, verified objection to the move', steps: [20], rule: 'relocation', late: 'Without a timely objection the court can allow the move without a hearing. Call an attorney right away.' },
    ] },
    { id: 'discovery', label: 'I was served with written questions, a document request or requests for admission', results: [
      { label: 'Serve your written answers or objections', steps: [30], rule: 'interrogatories', note: 'Requests for admission you do not answer in time count as admitted. If the requests came soon after the petition, the respondent may have until 45 days after being served with it.' },
    ] },
    { id: 'referral', label: 'I was served with an order sending my case to a general magistrate', results: [
      { label: 'File a written objection if you want a judge instead', steps: [10], rule: 'magistrate', note: 'If the hearing is less than 10 days after you were served, you must object before it starts. If you do nothing, you have agreed to the magistrate.' },
    ] },
    { id: 'hearing', label: 'My temporary support or money hearing is on', before: true, results: [
      { label: 'Give your financial documents to the other parent, if you asked for the hearing', steps: [-10], rule: 'disclosure' },
      { label: 'Give your financial documents to the other parent, if they asked for the hearing', steps: [-5], rule: 'disclosure' },
    ] },
    { id: 'magistrate-order', label: "The court entered an order on a magistrate's or support hearing officer's recommendation", results: [
      { label: 'File a motion to vacate, and ask for a hearing date at the same time', steps: [15], rule: 'magistrate' },
    ] },
    { id: 'judgment', label: 'The final judgment was filed', results: [
      { label: 'Serve a motion for rehearing', steps: [15], rule: 'rehearing', note: 'The judge cannot extend this deadline. If the judgment is missing required findings, this motion may be needed before you can raise that on appeal.' },
      { label: 'File a notice of appeal', steps: [30], rule: 'appeal', note: 'The judge cannot extend this deadline. Talk to an appeals attorney well before it.' },
    ] },
  ],

  stages: [
    { id: 'first', title: 'First steps', intro: 'Do these as soon as a case starts, whether you filed or were served.', items: [
      { id: 'date', text: 'Write down the exact date and way you were served, and keep every page you were given.' },
      { id: 'read', text: 'Read the petition and mark what you agree with, what you disagree with and what is missing.' },
      { id: 'lawyer', text: 'Talk to a family law attorney, even for one meeting. Ask about limited help if you cannot afford full representation.' },
      { id: 'answer', text: 'File your response. Common forms: 12.903(b) or 12.903(c) for divorce, and 12.983(b) or 12.983(c) for paternity.', rule: 'response', note: 'Forms ending in (c) also include a counterpetition, which is how you ask the court for what you want instead of only answering.' },
      { id: 'uccjea', text: 'File the UCCJEA affidavit about where your child has lived (Form 12.902(d)).' },
      { id: 'address', text: 'File your current mailing and e-mail address (Form 12.915), and update it if you move. Notices go to the address on file.', rule: 'service' },
      { id: 'paternity', text: 'If you were not married to the other parent, ask an attorney whether paternity is legally established and what you need for a court-ordered schedule.', rule: 'paternity' },
      { id: 'orders', text: 'Check whether the judge or county has its own standing order, and read it. These often apply from day one.' },
      { id: 'course', text: 'Sign up for the state-approved Parent Education and Family Stabilization Course, then file your certificate.', rule: 'course' },
    ] },
    { id: 'money', title: 'Financial disclosure', intro: 'Needed when child support, alimony, property, debts or fees are at issue. These go to the other parent. Only the affidavit, the certificate and the support worksheet are filed with the court.', items: [
      { id: 'affidavit', text: 'Financial affidavit: Form 12.902(b) if your gross income is under $50,000 a year, or 12.902(c) if it is $50,000 or more.', rule: 'disclosure' },
      { id: 'taxes', text: 'Complete tax returns for the past 3 years, with W-2s, 1099s and K-1s.' },
      { id: 'pay', text: 'Pay stubs or other proof of income for the past 6 months, plus a statement of any income not on them.' },
      { id: 'bank', text: 'Statements for every bank account for the past 12 months, including closed and joint accounts.' },
      { id: 'invest', text: 'Brokerage, retirement and virtual currency statements for the past 12 months.' },
      { id: 'debt', text: 'Credit card and loan records for the past 24 months.' },
      { id: 'credit', text: 'Loan applications, credit reports and financial statements from the past 24 months.' },
      { id: 'property', text: 'Deeds from the past 3 years, and leases.' },
      { id: 'insurance', text: 'Life insurance policies and statements, and current health and dental insurance cards.' },
      { id: 'agreements', text: 'Premarital or marital agreements, and any order to pay or receive support.' },
      { id: 'other-docs', text: 'Compare your papers with the full list in the rule. It has 17 parts, and some apply only to certain people.', rule: 'disclosure' },
      { id: 'certificate', text: 'File the certificate of compliance (Form 12.932) listing what you handed over and when.' },
      { id: 'worksheet', text: 'File a child support guidelines worksheet (Form 12.902(e)) at or before any child support hearing.' },
      { id: 'update', text: 'Send updates if your finances change in a meaningful way. The duty continues until the case ends.' },
    ] },
    { id: 'evidence', title: 'Show your role as a dad', intro: "Florida law starts from a rebuttable presumption that equal time-sharing is best for the child. Either parent can try to prove otherwise, and the judge weighs a list of best-interest factors. Collect facts that speak to those factors.", rule: 'timesharing', items: [
      { id: 'factors', text: 'Read the best-interest factors in subsection (3) of the statute, and write one or two true examples for each that applies to you.', rule: 'timesharing' },
      { id: 'calendar', text: 'Mark your actual and proposed overnights on a calendar.', link: { label: 'Time-Sharing Calendar', url: '/timesharing-calendar.html' } },
      { id: 'care', text: 'List the everyday care you do: meals, homework, bedtime, rides, doctor visits.' },
      { id: 'school', text: 'Gather school, medical and activity records that show you taking part.' },
      { id: 'plan', text: 'Draft your proposed parenting plan (Form 12.995(a)), including holidays, exchanges, school and travel.' },
      { id: 'home', text: 'Write down where your child sleeps, how far you live from school, and who helps with child care.' },
      { id: 'messages', text: 'Save full message threads with the other parent, with dates. Do not edit them or pull lines out of context.' },
      { id: 'timeline', text: 'Write a short timeline of key events: date, what happened, and what proves it.' },
      { id: 'witnesses', text: 'List people who have seen your parenting first-hand, such as teachers, coaches and neighbors.' },
      { id: 'social', text: 'Assume the judge will see your texts and social media. Do not delete anything that may matter to the case.' },
    ] },
    { id: 'mediation', title: 'Mediation', intro: 'Most disputed family issues can be sent to mediation before trial.', rule: 'mediation', items: [
      { id: 'safety', text: 'Tell the court if there is a domestic violence injunction or conviction. The judge can skip mediation or add protections.', rule: 'mediation' },
      { id: 'goals', text: 'Write down what you need, what you would like, and what you can give up.' },
      { id: 'options', text: 'Bring at least two schedules you could live with, and count the overnights in each.' },
      { id: 'papers', text: "Bring both parents' financial affidavits, the support worksheet and your draft parenting plan." },
      { id: 'cost', text: 'Ask what mediation costs and how it is split. Objections to the mediator’s rate are due within 15 days of the referral.' },
      { id: 'sign', text: 'Read every line before you sign, and ask for time with an attorney. A signed agreement can become a court order.' },
    ] },
    { id: 'hearing', title: 'Hearing or trial', intro: 'Follow the order setting your hearing or trial first. It may have its own deadlines for exhibits and witnesses.', items: [
      { id: 'order', text: 'Read the order setting the date, and list every deadline in it.', rule: 'trial' },
      { id: 'judge', text: "Look up your judge's own procedures on the circuit court's website." },
      { id: 'where', text: 'Confirm the time, the courtroom or video link, parking and how early to arrive.' },
      { id: 'child', text: 'Arrange child care. Children cannot attend or testify without a court order, and must not overhear a video hearing.', rule: 'children' },
      { id: 'exhibits', text: 'Number your exhibits, and make copies for the judge, the other side, the witness and yourself.' },
      { id: 'witness-ready', text: 'Confirm your witnesses, and ask the clerk about subpoenas early.' },
      { id: 'outline', text: 'Write a one-page outline: what you are asking for, and the three strongest facts behind it.' },
      { id: 'reporter', text: 'Ask whether a court reporter or recording will be there. Without a record, an appeal is much harder.' },
      { id: 'proposed', text: 'Ask whether the judge wants a proposed order, and in what format.' },
      { id: 'manner', text: 'Dress neatly, speak to the judge and not the other parent, and answer only what is asked.' },
    ] },
    { id: 'after', title: 'After the order', items: [
      { id: 'copy', text: 'Get a copy of the signed order, and note the date it was filed with the clerk.' },
      { id: 'review', text: 'Read it right away. The time to ask for changes or appeal is short.', rule: 'rehearing' },
      { id: 'dates', text: 'Put exchanges, holidays and payment dates on your calendar.' },
      { id: 'follow', text: "Follow the order even if the other parent does not. Unpaid support is not a legal reason to withhold time, and withheld time is not a legal reason to stop paying.", rule: 'timesharing' },
      { id: 'missed', text: 'Keep a dated record of missed time or payments. The court can order make-up time.', rule: 'timesharing' },
      { id: 'move', text: 'Before moving 50 miles or more away for 60 days or longer, get a signed agreement or court approval.', rule: 'relocation' },
      { id: 'change', text: 'To change the plan later, expect to show a substantial and material change in circumstances.', rule: 'timesharing' },
    ] },
  ],

  resources: [
    { label: 'Florida family law forms', url: 'https://www.flcourts.gov/Services/family-courts/domestic-relations-court-resources/family-law-forms', text: 'Free official forms with instructions. Search by the form numbers above.' },
    { label: 'Florida Courts Help', url: 'https://help.flcourts.gov/', text: 'The court system’s help for people without an attorney.' },
    { label: 'Florida Family Law Rules of Procedure', url: FAMILY_PDF, text: 'The main rules for family cases, October 1, 2026 edition.' },
    { label: 'All Florida court rules', url: 'https://www.floridabar.org/rules/ctproc/', text: 'Check here for newer editions. The Rules of Civil Procedure are here too, but they say they do not apply where the family rules do.' },
    { label: 'Chapter 61, Florida Statutes', url: '/state-laws/florida.html', text: 'Links to Florida’s divorce, time-sharing and support laws.' },
  ],

  // The Simple version. It uses the same ids as above, so checkmarks and dates carry
  // over. Steps, dates and results left out here show only in the Detailed version.
  simple: {
    events: {
      served: { common: true, label: 'I was given court papers (served)', results: [
        { label: 'Last day to file your Answer and send the other parent a copy', note: 'This is the big one. If you miss it, the judge can decide without hearing your side.' },
        null,
        { label: 'Last day to give the other parent your money papers' },
        { label: 'Last day to finish the parenting class, if this is a divorce' },
      ] },
      filed: { common: true, label: 'I started the case (filed)', results: [
        { label: 'Last day to finish the parenting class' },
      ] },
      'other-served': { common: true, label: 'The other parent was given my court papers', results: [
        { label: "The other parent's Answer is due" },
        null,
        { label: 'Last day for both of you to trade money papers' },
      ] },
      relocation: { common: true, label: 'I got papers saying the other parent wants to move away with my child', results: [
        { label: 'Last day to tell the court in writing that you object', note: 'If you say nothing, the court can allow the move without a hearing.' },
      ] },
      judgment: { common: true, label: "The judge's final decision was filed", results: [
        { label: 'Last day to ask the judge to take another look', note: 'The judge cannot give you more time for this.' },
        { label: 'Last day to ask a higher court to review it (an appeal)', note: 'The judge cannot give you more time for this. Call an attorney now.' },
      ] },
      counter: { label: 'The other parent answered and asked for things too (a counterpetition)', results: [
        { label: 'Last day to answer what they asked for' },
      ] },
      discovery: { label: 'The other side sent me questions or asked for papers', results: [
        { label: 'Last day to answer', note: 'If they sent "requests for admission" and you do not answer, the court treats them as true.' },
      ] },
      referral: { label: 'I got an order sending my case to a magistrate instead of a judge', results: [
        { label: 'Last day to say you want a judge', note: 'If your hearing is less than 10 days away, you must object before it starts. If you do nothing, you agreed to the magistrate.' },
      ] },
      hearing: { label: 'I have a hearing about temporary support or money on', results: [
        { label: 'Give the other parent your money papers by this day, if you asked for the hearing' },
        { label: 'Give the other parent your money papers by this day, if they asked for the hearing' },
      ] },
      'magistrate-order': { label: "An order was signed after my hearing with a magistrate or hearing officer", results: [
        { label: 'Last day to ask a judge to cancel that order', note: 'Ask for a hearing date at the same time.' },
      ] },
    },

    stages: {
      first: { title: '1. Start here', intro: 'Do these first.', steps: {
        date: 'Write down the day you got the court papers. Keep every page.',
        read: 'Read the papers. Mark what is true, what is not true and what they left out.',
        lawyer: 'Talk to a family law attorney, even just once. Many offer a short first meeting.',
        answer: { text: 'File your Answer with the clerk of court, and send the other parent a copy. Do not skip this.', note: 'Want to ask for your own schedule too? Ask for the form called "Answer and Counterpetition."' },
        address: 'Give the clerk your address and e-mail. Tell them if you move, or you could miss a court date.',
        paternity: 'Not married to the other parent? Ask an attorney if you are the legal father yet and what you need to file.',
        course: 'Take the parenting class. Give the clerk your certificate.',
      } },
      money: { title: '2. Get your money papers together', intro: 'Do this if the case involves child support, property or bills. You give copies to the other parent.', steps: {
        affidavit: 'Fill out the Financial Affidavit. It is a form that lists what you earn, spend, own and owe. You swear it is true.',
        taxes: 'Tax returns: last 3 years.',
        pay: 'Pay stubs: last 6 months.',
        bank: 'Bank statements: last 12 months, every account.',
        invest: 'Retirement and investment statements: last 12 months.',
        debt: 'Credit card and loan statements: last 24 months.',
        insurance: 'Health, dental and life insurance papers.',
        'other-docs': 'This is the short list. Ask the clerk or an attorney what else you need, or see the Detailed version.',
        certificate: 'File the form that says you handed over your papers. It is called the Certificate of Compliance.',
      } },
      evidence: { title: '3. Show you are an involved dad', intro: 'In Florida, the judge starts with the idea that equal time with both parents is best for the child. Either parent can try to prove it is not. Facts help more than opinions.', steps: {
        calendar: 'Mark which nights your child is with you.',
        care: 'List what you do for your child: meals, homework, bedtime, rides, doctor visits.',
        school: 'Get school and doctor records that show you are there.',
        plan: 'Write down the schedule you want, including holidays and pick-ups.',
        messages: 'Save your texts and e-mails with the other parent. Do not change or delete any.',
        timeline: 'Make a short list of important events, with dates.',
        witnesses: 'List people who have seen you with your child, like teachers and coaches.',
        social: 'Think before you post or text. The judge may read it.',
      } },
      mediation: { title: '4. Try to work it out (mediation)', intro: 'A neutral person helps you both try to agree. They do not pick a winner.', steps: {
        safety: 'Has there been violence? Tell the court first. The judge can skip mediation or help keep you safe.',
        goals: 'Write down what you must have, what you want and what you can give up.',
        options: 'Bring two schedules you could live with.',
        sign: 'Read every word before you sign. Once you sign, it is very hard to undo.',
      } },
      hearing: { title: '5. Go to court', steps: {
        order: 'Read the paper that sets your court date. Do everything it says, on time.',
        where: 'Know the time, the place or video link, and where to park. Get there early.',
        child: 'Get a sitter. Do not bring your child to court or let them hear a video hearing.',
        exhibits: 'Make 4 copies of every paper you want the judge to see.',
        'witness-ready': 'Make sure your witnesses know when and where to be.',
        outline: 'Write one page: what you want and your three best reasons.',
        manner: 'Dress neatly. Stay calm. Talk to the judge, not the other parent.',
      } },
      after: { title: '6. After the judge decides', steps: {
        copy: 'Get a copy of the order. Write down the day it was filed.',
        review: 'Read it right away. If something is wrong, you only have days to act.',
        follow: 'Follow the order, even if the other parent does not. Keep paying support even if you are not getting your time.',
        missed: 'Write down every missed visit or payment, with the date.',
        move: 'Do not move 50 miles or more away without a signed agreement or a judge’s OK.',
      } },
    },

    words: [
      ['Petition', 'The papers that start a court case.'],
      ['Served', 'When someone officially hands you court papers. Your deadlines start then.'],
      ['Answer', 'Your written reply to the petition.'],
      ['Default', 'What can happen if you do not reply. The case can go on without your side.'],
      ['Clerk of court', 'The office that keeps court papers. They can explain forms and dates, but not give legal advice.'],
      ['Time-sharing', 'Florida’s word for when your child is with each parent.'],
      ['Parenting plan', 'The written rules for time-sharing, decisions, holidays and pick-ups.'],
      ['Affidavit', 'A paper you sign and swear is true.'],
      ['Magistrate', 'Someone who can hear your case in place of a judge.'],
    ],
  },
};
