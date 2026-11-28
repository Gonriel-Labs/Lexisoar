export const levels = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Level = typeof levels[number];
export const areas = ['Reading', 'Listening', 'Speaking', 'Writing', 'Vocabulary', 'Grammar'] as const;
export type Area = typeof areas[number];
type Item = readonly [string, string, string];
type Unit = {
  level: Level; title: string; objective: string;
  reading: Item; listening: Item; speaking: string; writing: string;
  vocabulary: readonly (readonly [string, string])[];
  grammar: { title: string; items: readonly (readonly [string, string])[] };
};
const curriculum = ([
{
 level:'A1',title:'My first class',objective:'Introduce yourself and understand classroom times.',
 reading:['The English class is on Monday at nine. It is in room three. Bring a pen.','Which room is the class in?','Room three'],
 listening:['Hi, I am Ana. I study English on Monday. I come by bus.','How does Ana travel?','By bus'],
 speaking:'Say your name and tell a classmate how you travel to class.',
 writing:'Write two sentences introducing yourself to your English teacher.',
 vocabulary:[['class','a lesson with a teacher'],['room','a space inside a building'],['pen','something you write with'],['teacher','a person who helps you learn'],['bus','a large vehicle for passengers'],['Monday','the day after Sunday']],
 grammar:{title:'Am, is and are',items:[['I ___ Ana.','am'],['It ___ Monday.','is'],['We ___ students.','are'],['You ___ in room three.','are']]}
},{
 level:'A1',title:'At the fruit shop',objective:'Ask about prices and describe a simple purchase.',
 reading:['Apples cost two dollars a bag. Bananas cost one dollar a bag. The shop closes at six.','Which fruit costs one dollar a bag?','Bananas'],
 listening:['I have three dollars. I want one bag of apples, please.','What does the customer want?','One bag of apples'],
 speaking:'Ask for a bag of fruit and ask how much it costs.',
 writing:'Write a shopping note naming two things you want.',
 vocabulary:[['apple','a round fruit that can be red or green'],['banana','a long yellow fruit'],['bag','a container you can carry'],['shop','a place that sells things'],['price','the money you pay for something'],['buy','to get something by paying for it']],
 grammar:{title:'A and an',items:[['I want ___ apple.','an'],['This is ___ bag.','a'],['She has ___ orange.','an'],['We need ___ pen.','a']]}
},{
 level:'A2',title:'A Saturday detour',objective:'Use travel information to rearrange a plan.',
 reading:['The museum is closed on Saturday for repairs. Your ticket is valid on Sunday. If Sunday is impossible, ask for a refund before Friday evening.','When can Saturday ticket holders visit?','Sunday'],
 listening:['I work on Sunday morning, but I finish at noon. The museum closes at five, so we can meet there at two.','What time does the speaker suggest meeting?','At two'],
 speaking:'Explain the problem with the Saturday plan and suggest a new time.',
 writing:'Message a friend to explain the change and ask whether the new time works.',
 vocabulary:[['refund','money returned after a purchase'],['valid','accepted for use'],['repair','work to fix something'],['ticket','proof that you can enter or travel'],['meet','to come together with someone'],['impossible','unable to happen']],
 grammar:{title:'Past simple regular verbs',items:[['They ___ the door yesterday. (close)','closed'],['We ___ at noon. (arrive)','arrived'],['I ___ my friend last night. (call)','called'],['She ___ two tickets. (book)','booked']]}
},{
 level:'A2',title:'The weekend market',objective:'Compare everyday choices and organise a purchase.',
 reading:['The market opens at eight. The bread stall takes cash only. The cheese seller accepts cards and gives a discount after midday.','Where do you need cash?','At the bread stall'],
 listening:['Let us get there early for bread. We can buy cheese later when it costs less. I will bring cash.','Why will they buy cheese later?','It costs less'],
 speaking:'Tell a friend which stall to visit first and why.',
 writing:'Write a short market plan with a time, a payment method and one reason.',
 vocabulary:[['stall','a small stand that sells things'],['cash','money in notes or coins'],['card','a small plastic item used to pay'],['discount','a reduction in price'],['seller','a person who sells something'],['midday','twelve o’clock in the daytime']],
 grammar:{title:'Comparatives',items:[['This loaf is ___ than that one. (cheap)','cheaper'],['The second bag is ___. (heavy)','heavier'],['The first stall is ___. (busy)','busier'],['This route is ___ than the old one. (short)','shorter']]}
},{
 level:'B1',title:'A shared workshop',objective:'Recount a problem and justify a practical response.',
 reading:['The workshop gained new members after lowering its fees. Tool queues grew longer, so volunteers tested a booking sheet. Walk-in access remained available for quick jobs.','How did volunteers address the longer queues?','They tested a booking sheet'],
 listening:['I welcome bookings for long jobs. Yesterday I waited forty minutes to use a drill. But someone who only needs a screwdriver should not need to book.','Which users should still be able to walk in?','People doing quick jobs'],
 speaking:'Describe a delay you experienced and suggest a way to prevent it.',
 writing:'Recommend one workshop rule that balances bookings with walk-ins. Explain your reason.',
 vocabulary:[['queue','a line of people waiting'],['fee','money charged for a service'],['booking','an arrangement to reserve a time'],['volunteer','someone who helps without payment'],['trial','a test of how something works'],['access','the opportunity to use or enter something']],
 grammar:{title:'Past continuous with past simple',items:[['I ___ for a drill when the door opened. (wait)','was waiting'],['They ___ while we checked the list. (work)','were working'],['While she was booking, the site ___. (crash, past simple)','crashed'],['We ___ when the lights went out. (talk)','were talking']]}
},{
 level:'B1',title:'An unexpected delivery',objective:'Put events in order and propose a follow-up.',
 reading:['A delivery for the community kitchen went to the sports hall. The driver used an old address. A coach called the kitchen, and two volunteers moved the food before lunch.','Why did the delivery go to the wrong place?','The driver used an old address'],
 listening:['We had enough time to move the boxes, but next week the hall will be locked. We should confirm the new address with the supplier today.','What does the speaker suggest doing today?','Confirming the new address'],
 speaking:'Retell the delivery mix-up in order and explain what you would do next.',
 writing:'Write to the supplier explaining what happened and proposing one precaution.',
 vocabulary:[['delivery','the arrival of goods sent somewhere'],['supplier','a person or company that provides goods'],['precaution','something done to prevent a problem'],['confirm','to make sure an arrangement is correct'],['address','the information identifying a location'],['mix-up','a mistake caused by confusion']],
 grammar:{title:'First conditional',items:[['If the address changes, we ___ the supplier. (will tell / would tell)','will tell'],['If they ___ early, call me. (arrive / will arrive)','arrive'],['If the hall is locked, we ___ outside. (will wait / waited)','will wait'],['If you ___ a mistake, correct it. (notice / will notice)','notice']]}
},{
 level:'B2',title:'Who gets the quiet hours?',objective:'Compare arguments and identify a workable compromise.',
 reading:['Library staff propose silent mornings to give students reliable study time. A language group objects because mornings are its only viable slot. The proposal leaves two meeting rooms available for conversation.','What provision could address the language group’s objection?','Two meeting rooms remain available'],
 listening:['The rooms solve our noise problem, provided they are actually bookable. Last term one was closed for storage. I would support the trial if both rooms were guaranteed.','What condition does the speaker attach to supporting the trial?','Both rooms must be available to book'],
 speaking:'Compare the two interests and defend a compromise.',
 writing:'Summarise both positions for the library committee and recommend a condition for the trial.',
 vocabulary:[['viable','capable of working successfully'],['provision','an arrangement made to meet a need'],['objection','a reason for opposing something'],['compromise','an agreement with concessions on both sides'],['reliable','consistently available or dependable'],['guarantee','a promise that a condition will be met']],
 grammar:{title:'Concession markers',items:[['___ the room is small, it is usable. (Although / Despite)','Although'],['___ the noise, we continued. (Although / Despite)','Despite'],['It is inconvenient. ___, it is viable. (However / Despite)','However'],['___ being late, she joined. (Although / Despite)','Despite']]}
},{
 level:'B2',title:'A market for surplus food',objective:'Compare evidence with competing explanations.',
 reading:['A market cut waste by allowing shoppers to reserve surplus produce. Vendors reported less waste, but the evaluation had no comparison group and the harvest was smaller than usual.','What other factor could explain the lower waste?','A smaller harvest'],
 listening:['I would keep the reservation system. It helps us plan pickups. I just would not claim the trial proves that it reduces waste until we compare similar weeks.','What does the speaker want before claiming a reduction?','A comparison of similar weeks'],
 speaking:'Separate the reported outcome from what the evidence can support.',
 writing:'Write a recommendation on continuing the market trial and explain one limitation in the evidence.',
 vocabulary:[['surplus','more of something than is needed'],['harvest','crops gathered in a season'],['evaluation','a systematic judgement of results'],['outcome','what happens as a result'],['comparison','an examination of similarities or differences'],['claim','a statement presented as true']],
 grammar:{title:'Modal perfect for tentative explanations',items:[['A smaller harvest ___ contributed. (may have / may has)','may have'],['The report ___ missed some sales. (could have / could of)','could have'],['The vendor ___ misunderstood the form. (might have / might had)','might have'],['The change ___ reduced demand. (may have / may had)','may have']]}
},{
 level:'C1',title:'Behind the announcement',objective:'Infer what a carefully worded statement leaves unresolved.',
 reading:['The council called the venue closure “an interim operational adjustment”. Its notice states that reopening depends on a review, but gives neither a date nor criteria. Weekend classes have already been moved elsewhere.','What suggests the closure may last beyond the immediate weekend?','Reopening has no date and weekend classes have been relocated'],
 listening:['We were told the closure was temporary. When I asked about autumn bookings, the officer referred me to the same notice. I would avoid promising a return date.','What practical conclusion does the speaker draw?','Do not promise a return date'],
 speaking:'Brief a colleague on what is confirmed and what remains uncertain.',
 writing:'Write a notice for students that turns the announcement into actionable information without promising a date.',
 vocabulary:[['interim','intended to last until a later decision'],['criteria','standards used to make a judgement'],['relocate','move to another place'],['operational','connected with running an organisation'],['unresolved','still awaiting a decision'],['contingent','dependent on another event or condition']],
 grammar:{title:'Formal hedging',items:[['Reopening ___ subject to review. (remains / remain)','remains'],['There ___ to be no fixed date. (appears / appear)','appears'],['It ___ be premature to commit. (would / will have)','would'],['The decision ___ on the findings. (depends / depend)','depends']]}
},{
 level:'C1',title:'Whose collection is it?',objective:'Adapt register while preserving competing perspectives.',
 reading:['A gallery received a textile on permanent loan. Its lender wants public display, while the conservator recommends darkness for most of the year. The agreement provides for access but does not define continuous exhibition.','Which wording leaves room for a rotating display?','The agreement provides access without defining continuous exhibition'],
 listening:['Calling it a refusal would misstate our position. We can show it for short periods and arrange study appointments. We object to continuous light exposure, not to public access.','What distinction is central to the conservator’s position?','Public access and continuous light exposure are different'],
 speaking:'Explain the trade-off to a visitor in plain English, then summarise it in formal terms.',
 writing:'Draft a tactful email proposing a display schedule that recognises the lender’s concern.',
 vocabulary:[['conservator','a specialist who protects objects from deterioration'],['lender','someone who temporarily provides an item'],['exposure','the condition of being subjected to something'],['tactful','sensitive to how remarks may affect others'],['exhibition','the public display of objects'],['provisionally','subject to later confirmation']],
 grammar:{title:'Formal conditional inversion',items:[['___ the lender agree, we can proceed. (Should / Does)','Should'],['___ the object more robust, we could display it longer. (Were / Was)','Were'],['___ we known, we would have consulted earlier. (Had / Have)','Had'],['___ the conditions change, we will review the plan. (Should / Do)','Should']]}
},{
 level:'C2',title:'The meaning of success',objective:'Distinguish incompatible interpretations of the same evidence.',
 reading:['A trial report celebrates a rise in registrations. The delivery team points out that attendance fell, while the sponsor judges success by reach rather than repeat participation. Each account uses a valid number, but each implies a different purpose for the trial.','Why can the accounts disagree without contradicting the figures?','They use different definitions of success'],
 listening:['Reach is a legitimate aim if we say so up front. Calling the falling attendance a success after the fact is a different proposition. We need to preserve the distinction between changing an aim and testing it.','What practice does the speaker object to?','Redefining success after seeing the results'],
 speaking:'Reconcile the perspectives and identify what further evidence could distinguish the interpretations.',
 writing:'Draft a neutral evaluation that separates findings, competing criteria and a decision about the next trial.',
 vocabulary:[['proposition','a statement or proposal put forward for consideration'],['retrospective','looking back on past events'],['criterion','a standard used to judge something'],['incommensurable','not comparable on a common scale'],['reconcile','make apparently conflicting positions compatible'],['proxy','an indirect measure used in place of another']],
 grammar:{title:'Emphatic inversion',items:[['Only after the trial ___ they revise the aim. (did / had to)','did'],['Rarely ___ the two metrics agree. (do / does)','do'],['Not until Friday ___ the figures become available. (did / were)','did'],['Under no circumstances ___ we conflate the measures. (should / ought)','should']]}
},{
 level:'C2',title:'An exception that became the rule',objective:'Interpret ambiguous policy and develop a defensible synthesis.',
 reading:['A district permits deliveries “where ordinary access is impracticable”. One officer treats the phrase as a test of physical access, another as a test of reasonable cost. Appeals have been granted under both readings, so precedent has not settled their relationship.','Why do the appeals fail to resolve the ambiguity?','Appeals have been granted under both interpretations'],
 listening:['We cannot pretend cost is irrelevant. A physical test with no regard to burden may preserve a route on paper while removing it in practice. Still, a cost test alone could make the exception routine.','What is the speaker’s concern about a cost-only interpretation?','It could make the exception routine'],
 speaking:'Explain the ambiguity and defend a decision rule that takes both interpretations seriously.',
 writing:'Write a policy memo distinguishing literal access from practical burden and propose how appeals should be assessed.',
 vocabulary:[['impracticable','not feasible in the circumstances'],['precedent','an earlier decision used as a guide'],['burden','a demanding obligation or cost'],['carve-out','a narrowly defined exception'],['discretion','latitude to make a judgement'],['construe','interpret the meaning of something']],
 grammar:{title:'Contrastive stance and qualification',items:[['The route exists, ___ only on paper. (albeit / notwithstanding)','albeit'],['___ the apparent simplicity, the rule is contested. (Notwithstanding / Albeit)','Notwithstanding'],['The test is clear ___ that it specifies the threshold. (in / on)','in'],['The exception applies ___ that ordinary access is impracticable. (provided / whereas)','provided']]}
}
] satisfies Unit[]);

const notes=[
 'Use am with I, is with he, she or it, and are with you, we or they. Example: I am ready. We are in class.',
 'Use a before a consonant sound and an before a vowel sound. Example: a pear, an apple.',
 'For most regular verbs, add -ed to talk about a completed past action. If the verb ends in e, add only -d. Example: close → closed.',
 'Add -er to many short adjectives. With consonant + y, change y to i. Example: easy → easier.',
 'Use was or were + -ing for an action in progress. Use the past simple for a shorter event that interrupts it.',
 'Use the present simple in the if clause. Use will or an imperative for a likely result or instruction.',
 'Although introduces a clause. Despite introduces a noun or an -ing form. However introduces a contrast in a separate sentence.',
 'Use may, might or could + have + past participle to suggest a possible past explanation.',
 'Use appears to or would to show your degree of certainty. For example: There appears to be no agreed date.',
 'In formal writing, Should, Were or Had can replace if with inversion. Example: Should the date change, we will notify you.',
 'When a restrictive phrase comes first, put the auxiliary before the subject. Example: Only then did the panel reconsider.',
 'Use albeit to qualify a statement, notwithstanding to acknowledge an obstacle, and provided that to impose a condition.'
] as const;

const distractors=[
 [['Room one','Room nine'],['On foot','By train']],
 [['Apples','Oranges'],['Two bags of bananas','Three bags of apples']],
 [['Friday','The following Saturday'],['At noon','At five']],
 [['At the cheese stall','At both stalls'],['The stall only opens after midday','They can only pay by card then']],
 [['They raised membership fees','They stopped all walk-ins'],['People with long bookings','People joining for the first time']],
 [['The hall was already locked','The driver could not contact the coach'],['Move the boxes back to the hall','Wait for the supplier to call']],
 [['Students can study silently every morning','The language group can move to the afternoon'],['Only one room must stay closed','Students must give up silent mornings']],
 [['Vendors increased their prices','There were more shoppers than usual'],['Confirmation that pickups take longer','Higher prices for surplus produce']],
 [['The council published a guaranteed reopening date','The venue reopened on Monday'],['Announce an autumn reopening','Cancel every future booking immediately']],
 [['The lender prohibited any access','The agreement requires permanent display'],['The lender may visit, but the public may never visit','Short displays and study appointments are both unacceptable']],
 [['One account must have counted the same people twice','Each account measures the identical purpose'],['Stating the trial objective before collecting data','Using registrations as a reach measure from the start']],
 [['Every appeal was decided on physical access alone','The appeals established a single reasonable-cost threshold'],['It would make deliveries physically impossible','It would prohibit price comparisons']]
] as const;

export const units = curriculum.map((unit,index)=>({
 ...unit,
 id:`route-${unit.level.toLowerCase()}-${index % 2 + 1}`,
 grammarNote:notes[index],
 readingOptions:[...distractors[index][0],unit.reading[2]].sort(),
 listeningOptions:[...distractors[index][1],unit.listening[2]].sort(),
}));
