import type { Entry } from "./library";

// Keep IDs stable so saved drafts, shared guide URLs and topic links still work.
function category(id: string, title: string, description: string): Entry {
  return { id, kind: "Category", title, description };
}

function topic(
  parent: string,
  id: string,
  title: string,
  description: string,
): Entry {
  return { id, kind: "Topic", parent, title, description };
}

function article(
  parent: string,
  id: string,
  title: string,
  description: string,
): Entry {
  return {
    id,
    kind: "Article",
    parent,
    title,
    description: description.trim(),
  };
}

export const studentGuides: Entry[] = [
  category(
    "0",
    "Wellbeing",
    "Book a GP with OSHC, get support when you miss home or check a suspicious call.",
  ),
  topic(
    "0",
    "0-0",
    "Healthcare",
    "How to book a doctor, check fees and get help in Malay.",
  ),
  article(
    "0-0",
    "gps-and-doctors",
    "Seeing a GP with your OSHC",
    `
    <p>Looking for the Australian equivalent of your usual klinik? Start with your university health service or a local general practice. A GP is a general practitioner.</p>
    <h2>Before you book</h2>
    <ol>
      <li>Find your Overseas Student Health Cover (OSHC) membership number in your insurer’s app or welcome email. If your sponsor arranged it, check your enrolment pack.</li>
      <li>Look for a nearby clinic in your insurer’s provider directory.</li>
      <li>Ask reception, “I’m with [insurer] on OSHC. Can you bill them directly? What would I pay myself for a standard appointment?”</li>
    </ol>
    <p>The amount you pay yourself is called the <strong>gap</strong>. Ask about any extra fees for tests or a longer visit. If you pay upfront, keep the itemised receipt and check how to claim with your insurer.</p>
    <p><a href="https://www.studyaustralia.gov.au/en/tools-and-resources/tips-and-advice-for-students/oshc-what-international-students-need-to-know">How OSHC fees and claims work</a></p>
  `,
  ),
  article(
    "0-0",
    "finding-the-right-care",
    "Getting health advice in Bahasa Melayu",
    `
    <p><strong>In a medical emergency, call <a href="tel:000">000</a> for an ambulance.</strong></p>
    <p>If you’re unsure where to get care, you can call <a href="tel:1800022222">healthdirect on 1800 022 222</a> at any hour in Australia.</p>
    <h2>If you’d rather speak Malay</h2>
    <p>Call <a href="tel:131450">TIS National on 131 450</a> and ask for a Malay interpreter. Then ask to be connected to healthdirect.</p>
    <p>“Malay, please. Could you connect me to healthdirect on 1800 022 222?”</p>
    <p>Keep your suburb, postcode and a list of any medicines you take nearby. If a medicine came from Malaysia, have the packaging handy.</p>
    <p><a href="https://www.healthdirect.gov.au/contact-us">Healthdirect contact and interpreter options</a></p>
  `,
  ),
  article(
    "0-0",
    "hospitals",
    "Calling an ambulance from student accommodation",
    `
    <p><strong>For a life-threatening emergency in Australia, call <a href="tel:000">000</a> immediately and ask for an ambulance.</strong> Don’t wait for a reply from a group chat or your family in Malaysia.</p>
    <h2>Can you describe where you live?</h2>
    <p>Save the street address of your hall or apartment on your phone. Include your suburb, state, room number and the entrance someone can reach from the road.</p>
    <p>“I’m at [street address], [suburb], [state]. The entrance is on [street]. I’m in building [name], level [number], room [number].”</p>
    <p>Answer the operator’s questions and follow their instructions. If someone else is with you, they can help direct the crew from reception.</p>
    <p><a href="https://www.healthdirect.gov.au/contact-us">Emergency and non-emergency health contacts</a></p>
  `,
  ),
  topic(
    "0",
    "0-1",
    "Missing home",
    "Who to talk to when family and friends are far away.",
  ),
  article(
    "0-1",
    "finding-a-student-support-service",
    "Your first festive season away from home",
    `
    <p>When the family chat fills up with photos of the buka puasa table, reunion dinner or Deepavali preparations, an empty kitchen can feel especially quiet.</p>
    <h2>Make one plan for the day</h2>
    <p>Pick a time for a video call with family. Put both your city and Kuala Lumpur in your phone’s world clock so everyone knows when to join.</p>
    <p>Ask your <a href="/care#communities">local Malaysian student group</a> for a small gathering. “First Raya away from home. Is anyone organising a potluck? I can bring drinks and help set up.”</p>
    <h2>If you’ve been struggling for a while</h2>
    <p>Try your university’s counselling service. You can start with “I moved here from Malaysia recently. I’ve been missing classes and finding it hard to sleep. How do I book a first appointment?” Ask about fees, language options and the next available time.</p>
    <p><a href="https://www.studyaustralia.gov.au/en/tools-and-resources/tips-and-advice-for-students/how-to-access-mental-wellbeing-support">Find mental wellbeing support in Australia</a></p>
  `,
  ),
  topic(
    "0",
    "0-2",
    "Personal safety",
    "Plan a late trip home and recognise calls that pressure you to pay.",
  ),
  article(
    "0-2",
    "planning-your-trip-home",
    "Getting home after a late lab or society dinner",
    `
    <p>A 10 pm finish can mean missing the connecting bus to your suburb. Check the trip from the actual building, especially if the venue is on a different campus.</p>
    <ul>
      <li>Set the departure time to when you’ll leave. Check the last connection and any weekend service changes.</li>
      <li>Look up your university’s security number and check whether it runs an evening shuttle or walking escort.</li>
      <li>Ask the organiser, “Is anyone heading towards [station] after dinner? Can we walk to the stop together?” Keep your home address out of the group chat.</li>
    </ul>
    <p>Before choosing a student fare, check your eligibility with your local transport provider. Concessions vary by state and course.</p>
    <p><a href="https://www.studyaustralia.gov.au/en/plan-your-move/your-first-week-in-australia">Study Australia’s first-week transport guide</a></p>
  `,
  ),
  article(
    "0-2",
    "suspicious-calls",
    "A caller says your passport or visa is in trouble",
    `
    <p>Someone claims to be from the police or a consulate. They know your full name, say a parcel is linked to your passport and tell you to transfer money without telling your parents.</p>
    <h2>End the call</h2>
    <p>Don’t send money, passport photos or a banking code. Find the agency’s contact details yourself. For a claim about a Malaysian passport, start with the <a href="https://www.kln.gov.my/web/aus_canberra/home">Malaysian High Commission in Canberra</a>.</p>
    <p>If the caller mentioned your family, reach them on a number you already use. If you sent money or shared banking details, contact your bank immediately through its official app or phone number.</p>
    <p><a href="https://www.scamwatch.gov.au/types-of-scams/threat-scams">Check the warning signs with Scamwatch</a></p>
  `,
  ),

  category(
    "1",
    "Finance",
    "Turn a monthly allowance into a weekly rent budget and check your first payslip.",
  ),
  topic(
    "1",
    "1-0",
    "Rent and living costs",
    "Compare a weekly Australian rent quote with money coming from Malaysia.",
  ),
  article(
    "1-0",
    "build-a-weekly-budget",
    "What does $300 a week cost per month?",
    `
    <p>A room advertised at <strong>A$300 per week</strong> costs A$15,600 over 52 weeks. That averages <strong>A$1,300 a month</strong>. Budgeting for four weeks each month would leave you A$1,200 short over a year.</p>
    <h2>If your allowance arrives monthly</h2>
    <p>Check the actual rent dates. In a month with five weekly payments you’ll need A$1,500 for rent alone. Keep the extra from shorter months aside.</p>
    <p>For example, if A$2,000 reaches your account each month, an average of A$700 remains after rent. That’s about A$162 per week for groceries, transport, bills and everything else.</p>
    <p>Budget separately for the bond, rent in advance and anything the room lacks, such as bedding or a desk. <a href="/care/guides/comparing-places-to-live">Check a room before paying</a>.</p>
  `,
  ),
  article(
    "1-0",
    "ringgit-to-aud",
    "Sending ringgit for rent or tuition",
    `
    <p>Your family has RM3,000 to send. Ask each provider how many Australian dollars will arrive for the <strong>same total cost in MYR</strong>, including fees.</p>
    <p>Suppose one quote delivers A$980 and another delivers A$994. The second quote gives you A$14 more, even if the first service advertises zero fees. These figures are illustrative.</p>
    <h2>Before sending a tuition payment</h2>
    <ol>
      <li>Open the university payment portal yourself and check the recipient, currency, student reference and deadline.</li>
      <li>Check when the money will arrive, especially over public holidays in either country.</li>
      <li>If an email gives new bank details, verify them with the fees office using its published number before paying. Keep the receipt.</li>
    </ol>
    <p><a href="https://moneysmart.gov.au/banking/sending-money-overseas">Compare transfer costs with Moneysmart</a></p>
  `,
  ),
  topic(
    "1",
    "1-1",
    "Part-time work",
    "Check work conditions, a new roster and your first pay.",
  ),
  article(
    "1-1",
    "planning-shifts-around-classes",
    "Before you take an extra shift",
    `
    <p>Your café manager asks you to cover Saturday. You’ve already worked at a second job this fortnight. Count the shifts from both rosters before you say yes.</p>
    <h2>Check your own conditions</h2>
    <p>Open <a href="https://immi.homeaffairs.gov.au/visas/already-have-a-visa/check-visa-details-and-conditions">Visa Entitlement Verification Online (VEVO)</a> and read the work conditions on your current visa. If you’re sponsored, check your scholarship agreement separately.</p>
    <p>“Thanks for asking. I need to check my hours across both jobs first. Can I confirm this afternoon?”</p>
    <h2>Check the pay that arrives</h2>
    <p>Keep a record of start times, finish times and unpaid breaks. Compare it with each payslip. In Australia, employees must receive a payslip within one working day of payday.</p>
    <p><a href="https://www.fairwork.gov.au/pay-and-wages/paying-wages/pay-slips">What belongs on a payslip</a></p>
  `,
  ),
  topic(
    "1",
    "1-2",
    "Financial support",
    "Who to ask when a scholarship payment or family transfer is late.",
  ),
  article(
    "1-2",
    "preparing-for-a-support-appointment",
    "My allowance is late and rent is due",
    `
    <p>Write down the amount due, the due date, what you can pay now and when you expect the transfer. For example, A$300 due Friday minus A$180 available leaves a gap of A$120.</p>
    <h2>Send two messages today</h2>
    <p><strong>To your sponsor or funding office</strong></p>
    <p>“My [month] living allowance hasn’t arrived. My student reference is [ID]. Could you confirm the payment date and whether you need anything from me?”</p>
    <p><strong>To your university’s student support team</strong></p>
    <p>“I’m an international student with a rent shortfall of A$120 on Friday. Are there emergency grants, food vouchers or a financial adviser I can access this week?”</p>
    <p>Check your own university’s eligibility rules. For example, <a href="https://www.monash.edu/students/support/financial-assistance/services/student-grants">Monash lists emergency student grants</a>. If rent may be late, contact the property manager before it falls due and ask for any agreement in writing.</p>
  `,
  ),

  category(
    "2",
    "Settling in",
    "Pack for the flight, check a room before paying and find Malaysian food near campus.",
  ),
  topic(
    "2",
    "before-you-fly",
    "Before you fly",
    "Travel documents, your first night and food from home.",
  ),
  article(
    "before-you-fly",
    "before-you-leave-malaysia",
    "Before you leave Malaysia",
    `
    <p>Imagine landing late on a Sunday with no Australian SIM and a locked reception desk. Can you get to your room, collect the keys and tell someone you’ve arrived?</p>
    <h2>Save these offline</h2>
    <ul>
      <li>Your visa grant letter, Confirmation of Enrolment (CoE), OSHC membership details and university contact number. Keep your passport in your carry-on.</li>
      <li>The street address, check-in instructions and after-hours contact for your first night. Confirm who has the keys if your flight is delayed.</li>
      <li>A route from the airport to your door and a backup if you miss the last service.</li>
    </ul>
    <h2>While your Malaysian number still works</h2>
    <p>Check how your bank approves transactions overseas, especially if you’re changing phones. Agree on a check-in time with someone at home.</p>
    <p><a href="https://www.studyaustralia.gov.au/en/plan-your-move/preparing-to-travel">Check Study Australia’s departure list</a></p>
  `,
  ),
  article(
    "before-you-fly",
    "bringing-food-from-malaysia",
    "Can I bring sambal, ikan bilis or bak kwa?",
    `
    <p>Start with the ingredients. A jar of sambal could contain belacan (shrimp paste), ikan bilis (anchovies) or meat. Two jars with the same name can have different entry conditions.</p>
    <h2>While packing in Malaysia</h2>
    <ol>
      <li>Check each item against <a href="https://www.agriculture.gov.au/travelling/bringing-mailing-goods">Australia’s rules for bringing food</a>. Look up bak kwa under meat products. A vacuum seal alone doesn’t establish that you can bring it in.</li>
      <li>Keep the original labels. If a relative packed something homemade, ask what went into it. Leave it at home if you can’t establish that it meets the rules.</li>
      <li>On arrival, declare food, plant and animal products as required. If unsure, declare the item and show it to the biosecurity officer for assessment.</li>
    </ol>
    <p>“I have a jar of chilli paste made with dried shrimp. It’s in my checked bag. Can I show you the label?”</p>
    <p><a href="https://www.agriculture.gov.au/sites/default/files/documents/travelling-returning-australia-malay.pdf">Share the Australian biosecurity guide in Bahasa Melayu with your family (PDF)</a>.</p>
  `,
  ),
  topic(
    "2",
    "2-0",
    "Accommodation",
    "Check a share house from Malaysia before sending a deposit.",
  ),
  article(
    "2-0",
    "comparing-places-to-live",
    "A room in the WhatsApp group looks perfect. Should I pay?",
    `
    <p>A fellow Malaysian forwards a room listing. The person advertising it wants a deposit today because you’re still in KL. A forwarded message doesn’t verify the address or who can rent it to you.</p>
    <h2>Ask for the details in writing</h2>
    <p>“Is the advertised rent for the whole room or per person? Are electricity, water and internet included? How much are the bond and rent in advance? Who will be named on the agreement?”</p>
    <ul>
      <li>Arrange an inspection or ask someone you trust to visit. Check the person’s authority to rent out the room before paying.</li>
      <li>Check the door-to-door commute to your actual campus. A city-centre address can be a long trip from a suburban campus.</li>
      <li>Check the bond process with your state or territory’s tenancy authority. Keep the signed agreement, payment records and dated move-in photos.</li>
    </ul>
    <p>If the person pressures you to pay before you can verify the offer, pause and contact your university housing team. <a href="https://www.studyaustralia.gov.au/en/life-in-australia/accommodation.html">Compare accommodation options and tenant resources</a>.</p>
  `,
  ),
  topic(
    "2",
    "2-1",
    "Your first week",
    "Set up your phone, banking and transport. Find Malaysian consular help.",
  ),
  article(
    "2-1",
    "first-week-in-australia",
    "An Australian SIM, a bank account and your first trip to uni",
    `
    <h2>Keep access to both numbers</h2>
    <p>Before replacing your Malaysian SIM, check how you’ll receive bank approvals and university login codes. If your phone supports two SIMs, label them MY and AU. Check roaming costs with your provider.</p>
    <h2>Get ready for the bank</h2>
    <p>Ask the bank which identity and address documents it accepts. If you’re in temporary accommodation, ask where it can safely send your card. Update your contact details when you move.</p>
    <h2>Do a practice run</h2>
    <p>Use the building code on your timetable as the destination. Try the trip at the time you’ll actually travel. Check whether you qualify for a student concession before buying a pass.</p>
    <p><a href="https://www.studyaustralia.gov.au/en/plan-your-move/your-first-week-in-australia">Study Australia’s first-week checklist</a></p>
  `,
  ),
  article(
    "2-1",
    "malaysian-passport-help",
    "I lost my Malaysian passport in Australia",
    `
    <p>Use the <a href="https://www.kln.gov.my/web/aus_canberra/home">Malaysian High Commission’s official contact page</a> to reach the passport or consular team. Tell them your current state and any urgent travel dates so they can direct you to the right office.</p>
    <h2>What to ask</h2>
    <p>“I’m a Malaysian student in [city, state]. I lost my passport on [date] and I’m due to travel on [date]. Which office should I contact? Do I need a police report, an appointment or specific documents?”</p>
    <p>Keep a record of where and when you last had it. If you ask a student group about lost property, describe the cover or where you were. Keep your passport number, MyKad and identity page out of the chat.</p>
  `,
  ),
  topic(
    "2",
    "2-2",
    "Malaysian student life",
    "Find a campus society, groceries, halal options and a first meal together.",
  ),
  article(
    "2-2",
    "finding-your-state-community",
    "Which Malaysian student group should I join?",
    `
    <p><strong>For campus questions</strong>, search your student union’s club directory for “Malaysian”. A campus society is a good place to ask about orientation, subject groups or where to meet between classes.</p>
    <p>For example, there’s <a href="https://umsu.unimelb.edu.au/oweek/join/group/7141/">Malaysians of Melbourne University (MoMU)</a> and the <a href="https://clubs.usu.edu.au/SUAMS/club_signup">Sydney University Association of Malaysian Students (SUAMS)</a>.</p>
    <p><strong>For questions across universities</strong>, open the <a href="/care#communities">MASCA state postcards</a>. Use Instagram for updates or join a WhatsApp group where available.</p>
    <p>“Hi, I’m from Kuching and starting at [campus] in July. Is there a Malaysian society here, and can I still join if I missed O-Week?”</p>
  `,
  ),
  article(
    "2-2",
    "going-to-your-first-meetup",
    "Finding halal food and Malaysian groceries near campus",
    `
    <p>Try asking about one dish or ingredient. “Where can I get pandan leaves near [campus] without a car?” usually gets a more useful answer than “Where should I shop?”</p>
    <h2>Before the group picks a restaurant</h2>
    <p>If you need halal food, ask the venue directly about the specific branch, ingredients and preparation. If certification matters to you, ask to see the current certificate.</p>
    <p>“Is the whole menu halal or just selected dishes? Do you use a separate fryer? Could you show me which options are suitable?”</p>
    <h2>Going on your own?</h2>
    <p>Start with a grocery run. “I’m making nasi lemak this weekend. Anyone near [campus] keen to split a bag of rice and some pandan?” Agree on a public meeting point.</p>
  `,
  ),

  category(
    "3",
    "Academic",
    "Decode your WAM, ask for an extension or respond to a show cause letter.",
  ),
  topic(
    "3",
    "3-0",
    "Tutorials and exams",
    "What to prepare for a tute and when to book a flight home.",
  ),
  article(
    "3-0",
    "preparing-for-your-first-tutorial",
    "What am I supposed to say in a tute?",
    `
    <p>A “tute” is a tutorial. If you’re used to listening and taking notes, it can feel odd to speak before you have the whole answer.</p>
    <h2>Bring one example and one question</h2>
    <p>Say your reading is about public transport. You could start with “I used the MRT in KL, but the last bus home was the part that decided whether I could use it. Does this study count that part of the trip?”</p>
    <p>Read the unit outline before class. If participation is graded, ask how the tutor assesses it and whether small-group work or written contributions count.</p>
  `,
  ),
  article(
    "3-0",
    "flights-home-after-exams",
    "Before booking a flight back to Malaysia",
    `
    <p>The last week of classes and the last day you need to be on campus can be weeks apart. Check the exam period, placements, practical assessments and any supplementary or deferred exam dates before booking.</p>
    <p>For example, the <a href="https://students.unimelb.edu.au/course-admin/exams/exam-dates">University of Melbourne</a> asks students with on-campus exams to stay in Melbourne throughout the exam and supplementary exam periods. Check your own university’s rules.</p>
    <p>If you’ll submit work from Malaysia, set a reminder in the time zone printed on the assessment. Check the difference for the actual due date, especially around daylight saving changes.</p>
  `,
  ),
  topic(
    "3",
    "3-1",
    "Results and extensions",
    "Report results to a sponsor or ask about evidence from Malaysia.",
  ),
  article(
    "3-1",
    "talking-to-a-course-adviser",
    "My sponsor asks for a CGPA but my results show a WAM",
    `
    <p>A Weighted Average Mark (WAM) and a cumulative grade point average (CGPA) use different scales. Ask your sponsor which document or conversion method they accept before filling in the form.</p>
    <h2>What the weighting means</h2>
    <p>In a credit-weighted calculation, a mark of 80 in a 10-credit subject and 65 in a 20-credit subject gives (80 × 10 + 65 × 20) ÷ 30 = <strong>70</strong>. Your university decides which results count.</p>
    <p>“My Australian university reports a WAM. Can I submit my official transcript with its grading key, or do you require a conversion issued by the university?”</p>
    <p>See <a href="https://students.unimelb.edu.au/course-admin/wam">how Melbourne calculates WAM</a> as one example. Ask your own student records office for the grading explanation that applies to your degree.</p>
  `,
  ),
  article(
    "3-1",
    "special-consideration",
    "Can I use a Malaysian MC for special consideration?",
    `
    <p>You’re home in Malaysia, you’ve been sick and your medical certificate (MC) is in Bahasa Melayu. Check your university’s extension or special consideration process immediately. The evidence rules and deadlines vary.</p>
    <ul>
      <li>Find the application deadline and its time zone. Check whether an email counts as an application or whether you need to use a portal.</li>
      <li>Ask what the certificate must cover, which translations are accepted and what to do if a translation won’t arrive in time.</li>
      <li>Keep the original document and your submission receipt. Send medical information through the university’s designated channel.</li>
    </ul>
    <p>“My assessment is due on [date]. I have an MC from Malaysia in Malay. Can I lodge the application now and provide a translation later?”</p>
    <p>For example, <a href="https://www.monash.edu/students/admin/assessments/extensions-special-consideration/documents">Monash’s evidence rules</a> require a NAATI-accredited translator for documents in another language. Check your own university before paying for a translation.</p>
  `,
  ),
  topic(
    "3",
    "3-2",
    "Study groups",
    "What you can share in a class WhatsApp chat.",
  ),
  article(
    "3-2",
    "finding-a-study-group",
    "A senior offered me last year’s assignment",
    `
    <p>It’s common to ask a senior how a subject works. Getting their completed assignment in the Malaysian students’ WhatsApp group can put both of you at risk under academic integrity rules.</p>
    <p>Try replying, “Thanks! Could you point me to an approved sample or explain how you read the marking rubric instead?”</p>
    <h2>Before working together</h2>
    <p>Check the instructions for this assessment. Ask your tutor which parts you can discuss and which you must complete alone. For revision, choose an authorised practice question and each explain your reasoning.</p>
    <p><a href="https://www.teqsa.gov.au/students/understanding-academic-integrity/understanding-academic-integrity-frequently-asked-questions-faqs">TEQSA’s advice on sharing assignments</a></p>
  `,
  ),
  topic(
    "3",
    "progress",
    "Academic progression",
    "Respond to a university notice and prepare for an adviser meeting.",
  ),
  article(
    "progress",
    "understanding-show-good-cause",
    "How do I respond to a show cause letter?",
    `
    <p>If the email says “show good cause” or mentions academic progression, open the original notice and save a copy. Find the response deadline, the period under review and where to submit. If you’re back in Malaysia, check the deadline in your university’s time zone.</p>
    <h2>Build a short timeline</h2>
    <ol>
      <li>Write down when the difficulty began and which assessments or classes it affected.</li>
      <li>Match each point to evidence the university accepts. Ask about translation requirements for documents from Malaysia.</li>
      <li>Describe the changes you can make next term. Name the support service, appointment or study arrangement and when it starts.</li>
    </ol>
    <p>Contact student advocacy early. Follow the instructions in your own notice and keep proof of submission. The <a href="https://www.sydney.edu.au/students/learning-support/academic-progression/preparing-your-show-cause-submission.html">University of Sydney’s show cause guide</a> illustrates how one university handles this.</p>
  `,
  ),
  article(
    "progress",
    "preparing-for-an-adviser-meeting",
    "Before dropping a subject or reducing your study load",
    `
    <p>Bring your study plan, the subject code, your Confirmation of Enrolment (CoE) and any scholarship conditions to your appointment. Find the census and withdrawal dates for that particular subject.</p>
    <h2>Ask each team a different question</h2>
    <ul>
      <li><strong>Course adviser</strong> — “If I drop this prerequisite, when can I take it again and what else will move?”</li>
      <li><strong>International student team</strong> — “Do I need approval first? What would this mean for my CoE and expected completion date?”</li>
      <li><strong>Scholarship officer</strong> — “Do you require written approval or a revised study plan before I change my enrolment?”</li>
    </ul>
    <p>Keep each answer in writing. Check your <a href="https://immi.homeaffairs.gov.au/visas/already-have-a-visa/check-visa-details-and-conditions">current visa conditions in VEVO</a> before making a change.</p>
  `,
  ),
];
