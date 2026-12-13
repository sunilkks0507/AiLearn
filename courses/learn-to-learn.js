(function (G) {
  const A = (G.AiLearn = G.AiLearn || {});
  (A.courses = A.courses || []).push({
    id: "learn-to-learn",
    title: "Learning How to Learn",
    tagline: "The evidence-based toolkit behind every other skill you will ever pick up.",
    domain: "non-technical",
    outcome: "design and run your own study plan using retrieval practice, spacing, interleaving, worked examples and deliberate practice, and judge your own progress accurately.",
    reference: "**Quick reference**\n\n| Technique | One-line rule |\n|---|---|\n| Retrieval practice | Recall first, check second |\n| Spacing | Review at the edge of forgetting |\n| Interleaving | Mix problem types |\n| Worked examples | Novices study solutions, then fade support |\n| Deliberate practice | Specific weakness, just-too-hard, instant feedback |",
    stages: [
      { id: "s1", title: "How memory really works", level: "Novice", outcome: "Explain how memories form and fade, and why common study habits disappoint." },
      { id: "s2", title: "Study methods that work", level: "Advanced beginner", outcome: "Run retrieval practice, spaced repetition and interleaving in your own studying." },
      { id: "s3", title: "Deep understanding and skill", level: "Competent", outcome: "Design practice that builds durable, transferable skill, not just short-term fluency." },
      { id: "s4", title: "Self-directed mastery", level: "Proficient", outcome: "Plan, monitor and adjust your own learning of any new skill." }
    ],
    skills: [
      {
        id: "memory-basics", stage: "s1", title: "How memory works", summary: "Encoding, storage, retrieval, working memory limits and chunking.", prereqs: [], minutes: 12,
        lesson: {
          why: "Everything else rests on how memory works. Once you know its limits you stop fighting them.",
          explain: [
            "Memory has three jobs: **encoding** (getting information in), **storage** (keeping it) and **retrieval** (getting it back out). Much of what we call a 'bad memory' is a *retrieval* failure: the information is stored, but you cannot reach it right now.",
            "**Working memory** is the mental workspace you think with. It is tiny: roughly **four chunks** of new information at once (Cowan, 2001), and they fade within seconds unless you keep rehearsing them. **Long-term memory** is effectively unlimited, and it is where expertise lives.",
            "A **chunk** is a meaningful unit you already know. *FBICIANASA* is ten letters, but only three chunks if you recognise FBI, CIA and NASA. Chess masters are not better at holding random pieces in mind: they recall *real* positions far better than novices, but for random positions their advantage almost vanishes (Chase & Simon, 1973). Their edge is a huge library of stored patterns."
          ],
          example: { title: "Why one phone number is easier than another", body: "Compare **9 8 7 6 5 4 3 2 1 0** with **4 7 1 9 3 8 2 6 0 5**.\n\n1. Both are ten digits, far more than four chunks of raw items.\n2. The first is easy because you already know the rule 'count down from nine': the whole string is **one chunk**.\n3. The second has no pattern, so each digit costs a slot in working memory and it falls apart.\n\nLesson: you rarely need a bigger memory, you need better chunks. Learning a field means building chunks." },
          pitfalls: ["Treating memory as a recording. It is reconstructed each time, which is why feeling certain does not guarantee accuracy.", "Believing you have 'run out of space'. Long-term storage is not the bottleneck; attention and retrieval are."],
          keyIdea: "Working memory is tiny and long-term memory is huge, so learning means turning new material into chunks you can retrieve."
        },
        items: [
          { id: "mem-1", type: "mcq", level: 1, q: "Someone says 'I know I studied this, but I can't get it out right now.' Which memory process has failed?", choices: ["Encoding", "Retrieval", "Physical erasure", "Chunking"], answer: 1, why: "The information is stored, but access is failing: a retrieval problem. That is why practising retrieval is so effective." },
          { id: "mem-2", type: "mcq", level: 1, q: "According to Cowan (2001), about how many new chunks can working memory hold at once?", choices: ["About 4", "Exactly 7", "About 20", "No limit"], answer: 0, why: "Miller's famous 'seven plus or minus two' was popular, but later work that controls for rehearsal and chunking points to roughly four." },
          { id: "mem-3", type: "short", level: 2, q: "A meaningful unit of information you already know, which lets experts hold more in working memory, is called a ____.", answers: ["chunk", "a chunk"], why: "A chunk packs many items into one retrievable unit, like 'FBI' instead of three separate letters." },
          { id: "mem-4", type: "mcq", level: 2, q: "Chess masters recall real game positions far better than novices, but for random piece placements they do barely better. What does this show?", choices: ["Masters have a larger working memory", "Their advantage comes from stored patterns (chunks), not raw capacity", "Novices pay less attention", "Masters rehearse faster"], answer: 1, why: "If capacity were the reason, masters would also win on random positions. The advantage vanishes there because random positions contain no learned patterns to chunk." },
          { id: "mem-5", type: "order", level: 2, q: "Put the three jobs of memory in the order they happen.", steps: ["Encoding", "Storage", "Retrieval"], why: "Information must first be encoded, then kept (stored), and finally brought back (retrieved). Weak encoding or weak retrieval cues are the usual culprits for 'forgetting'." },
          { id: "mem-6", type: "explain", level: 3, q: "A friend says: 'I have a terrible memory, I just can't learn this subject.' Using what you've learned, explain what is likely going on and what could change it.", model: "Memory is not one fixed ability. The material may be weakly encoded (divided attention), too many separate items may be overloading working memory, or the person may never have practised retrieving it. Fixes: build chunks by connecting new ideas to what they already know, reduce load by learning in small pieces, and practise retrieving instead of rereading.", checklist: ["Treats it as encoding/attention or retrieval rather than a fixed 'bad memory'", "Mentions the working-memory limit or chunking", "Suggests practising retrieval or linking to prior knowledge"], why: "Reframing 'bad memory' as specific, fixable processes is the point: each process has a technique that improves it." }
        ]
      },
      {
        id: "forgetting-curve", stage: "s1", title: "The forgetting curve", summary: "Why memories fade fast at first, and how reviews flatten the curve.", prereqs: ["memory-basics"], minutes: 10,
        lesson: {
          why: "Knowing how forgetting works tells you exactly when to review, and why cramming betrays you.",
          explain: [
            "In the 1880s Hermann Ebbinghaus memorised lists of nonsense syllables and measured how much he had forgotten later. Forgetting was **steep at first and then levelled off**: most of the loss happens soon after learning.",
            "Each *successful, effortful* retrieval makes the memory more durable, so the curve **flattens** after a review: the next forgetting is slower. The speed of forgetting is not a fixed law; it depends on the material, your prior knowledge and how the memory was practised.",
            "So the best moment to review is **just as you are about to forget**. Cramming packs all the practice into one burst. It feels productive because everything is fresh, but the memory decays quickly afterwards."
          ],
          example: { title: "Two students, 40 new words", body: "**Student A** studies for three hours the night before the exam. **Student B** studies 30 minutes a day for six days.\n\n- *Tomorrow's exam:* both do well.\n- *Four weeks later:* B typically remembers much more, because B retrieved the words several times after partial forgetting, each time making them more durable.\n\nSame total effort, different timing, very different long-term result." },
          pitfalls: ["Reading the curve as an exact law. Rates differ across material and learners.", "Judging learning by how fluent you feel right after studying. That feeling measures short-term accessibility, not durability."],
          keyIdea: "Forgetting is fast at first and slows down, and every well-timed review flattens the curve."
        },
        items: [
          { id: "fc-1", type: "mcq", level: 1, q: "Who first systematically measured forgetting using memorised nonsense syllables?", choices: ["Hermann Ebbinghaus", "Sigmund Freud", "B. F. Skinner", "Jean Piaget"], answer: 0, why: "Ebbinghaus (1885) ran the experiments on himself, creating the first forgetting curve." },
          { id: "fc-2", type: "mcq", level: 1, q: "Which best describes the typical forgetting curve for unreviewed material?", choices: ["A straight line down", "A steep early drop that then levels off", "Flat, then a sudden collapse", "It rises over time"], answer: 1, why: "Most forgetting happens soon after learning; the remaining memory then fades more slowly." },
          { id: "fc-3", type: "mcq", level: 2, q: "What happens to the forgetting curve after a successful, effortful review?", choices: ["It gets steeper", "It resets to the same shape", "It flattens: the memory lasts longer before fading", "Nothing changes"], answer: 2, why: "Retrieval strengthens the memory, increasing its 'stability'. Each review buys a longer interval." },
          { id: "fc-4", type: "short", level: 2, q: "Reviewing at gradually increasing gaps, instead of all at once, is called ____ repetition.", answers: ["spaced", "spacing", "distributed"], why: "Spaced (or distributed) repetition is the practical application of the forgetting curve." },
          { id: "fc-5", type: "mcq", level: 2, q: "Student A crams for 3 hours the night before; Student B spreads the same 3 hours over a week. Both score similarly tomorrow. Who is likely to remember more a month later?", choices: ["Student A", "Student B", "They remember the same", "It is impossible to say"], answer: 1, why: "Distributed practice reliably beats massed practice on delayed tests, even when immediate test scores look alike." },
          { id: "fc-6", type: "explain", level: 3, q: "Why does cramming feel effective even though the knowledge fades quickly?", model: "Right after cramming, the material is highly accessible and sitting in working memory, so everything feels fluent and you feel confident. That fluency reflects short-term accessibility, not durable storage. Without later retrievals the memory decays rapidly, but you only discover that afterwards.", checklist: ["Fluency right after study creates a feeling of knowing", "Short-term accessibility is different from durable learning", "The forgetting only shows up later, with no spaced retrieval"], why: "Feelings of fluency are a poor guide to long-term retention. This gap between feeling and learning recurs throughout the course." }
        ]
      },
      {
        id: "retrieval-practice", stage: "s2", title: "Retrieval practice", summary: "Strengthen memory by recalling, not rereading.", prereqs: ["memory-basics"], minutes: 15,
        lesson: {
          why: "Testing yourself is among the most reliably effective study techniques ever measured, and most people barely use it.",
          explain: [
            "**Retrieval practice** (the *testing effect*) means trying to recall information from memory. It strengthens the memory more than studying the same material again. In a classic study, Roediger and Karpicke (2006) had students read a passage and then either re-read it or take recall tests. Five minutes later, re-readers did slightly better. After **one week**, the tested group remembered substantially more (roughly 60% against 40%), even though they had felt *less* confident.",
            "Why it works: retrieving a memory rebuilds it and creates more routes back to it. Even unsuccessful attempts help, as long as you check the answer afterwards.",
            "Dunlosky and colleagues (2013) reviewed ten popular study techniques and rated **practice testing** and **distributed practice** as the highest-utility ones, while highlighting and rereading ranked low."
          ],
          example: { title: "A chapter on photosynthesis", body: "**Instead of rereading:**\n\n1. Close the book.\n2. Write everything you remember as bullets: inputs, outputs, where it happens.\n3. Open the chapter and compare. Mark what you missed or got wrong.\n4. Turn each gap into a question ('What does the light reaction produce?').\n5. Test those questions again later today and again in a few days.\n\nTen minutes of this beats thirty minutes of rereading." },
          pitfalls: ["Flipping a flashcard, seeing the answer and thinking 'I knew that'. Recognition is not retrieval: answer first, then check.", "Skipping feedback. Always compare with the source so errors don't get reinforced."],
          keyIdea: "Pull information out of your head instead of pushing it in again."
        },
        items: [
          { id: "rp-1", type: "mcq", level: 1, q: "Which of these is retrieval practice?", choices: ["Rereading your notes twice", "Highlighting key sentences", "Closing the book and writing down what you remember", "Rewatching the lecture at 1.5x speed"], answer: 2, why: "Only the third requires you to produce the information from memory. The others are re-exposure, which feels productive but strengthens memory far less." },
          { id: "rp-2", type: "mcq", level: 2, q: "In Roediger and Karpicke's (2006) study, what happened on the test one week later?", choices: ["Re-readers recalled more", "Students who had practised recall remembered more, despite feeling less confident", "There was no difference", "Only high scorers improved"], answer: 1, why: "Rereading gave a short-lived edge, but retrieval practice won clearly after a delay, the very case that matters for real learning." },
          { id: "rp-3", type: "short", level: 1, q: "The finding that testing yourself improves later memory more than restudying is called the ____ effect.", answers: ["testing", "testing effect", "test-enhanced learning", "test"], why: "The testing effect: retrieval is itself a powerful learning event, not just a way to measure learning." },
          { id: "rp-4", type: "mcq", level: 2, q: "You flip a flashcard, glance at the answer and think 'yeah, I knew that.' Why is this weak practice?", choices: ["Flashcards never work", "You recognised the answer instead of retrieving it first", "You should read the card aloud", "It is too fast"], answer: 1, why: "Recognition is much easier than recall and gives an illusion of knowing. Commit to an answer before you reveal the card." },
          { id: "rp-5", type: "order", level: 2, q: "Order a good retrieval-practice cycle.", steps: ["Study the material", "Close it and recall from memory", "Check against the source", "Re-study what you missed"], why: "Study, then retrieve, then get feedback, then fix the gaps. Feedback after retrieval is what turns errors into learning." },
          { id: "rp-6", type: "explain", level: 3, q: "Design a 10-minute retrieval session for a chapter you have just read. Say exactly what you would do.", model: "Close the book. Do a free-recall 'brain dump': write everything remembered as bullets or a concept map. Open the chapter and compare, marking omissions and errors. Turn the gaps into questions or flashcards and test them again a few minutes later. Schedule a repeat for a later day.", checklist: ["Recalls from memory before looking", "Checks against the source and corrects errors", "Turns gaps into questions or re-tests them", "Plans a later repeat (spacing)"], why: "A complete loop includes free recall, feedback, targeted re-testing and a later repeat." }
        ]
      },
      {
        id: "spaced-repetition", stage: "s2", title: "Spaced repetition", summary: "Schedule reviews at the edge of forgetting, with expanding gaps.", prereqs: ["forgetting-curve", "retrieval-practice"], minutes: 15,
        lesson: {
          why: "Spacing is the one technique that lets you remember a lot, for a long time, with less total effort.",
          explain: [
            "The **spacing effect** is among the most robust findings in learning research. A large meta-analysis of distributed-practice experiments (Cepeda et al., 2006) found that spreading study over time beats massing it, and that the best gap depends on **how long you need to remember**: remembering for a week needs a short gap, remembering for a year needs a longer one.",
            "A practical default is an **expanding schedule**: review after about a day, then a few days, then a week or two, then a month, lengthening the gap each time you succeed. If you fail, the gap shrinks again.",
            "Software can schedule each item individually. AiLearn uses a model called **FSRS**. It estimates each item's **stability** (the number of days until your chance of recalling it falls to 90%) and its **difficulty**, then schedules the next review at that point. Easy items drift out to months; hard items come back soon.",
            "Grade yourself honestly. Marking everything 'easy' stretches the gaps too fast and you forget between reviews."
          ],
          example: { title: "A three-box Leitner system by hand", body: "Make **Box 1** (daily), **Box 2** (every 3 days) and **Box 3** (weekly).\n\n- A new card starts in Box 1.\n- Answer **correctly**: move it up one box.\n- Answer **wrongly**: back to Box 1.\n\nCards you know move out to weekly checks while troublesome ones get daily attention, which is the core idea behind every spaced-repetition app." },
          pitfalls: ["Reviewing too early wastes time; reviewing far too late means relearning from scratch.", "Cards that are too big. Keep **one fact per card** so you can tell exactly what you know."],
          keyIdea: "Review at the edge of forgetting, and stretch the gap each time you succeed."
        },
        items: [
          { id: "sr-1", type: "mcq", level: 1, q: "Why does spacing reviews out beat massing them together for long-term retention?", choices: ["It lets you sleep more", "A retrieval after some forgetting strengthens memory more than an easy immediate repeat", "It uses fewer words", "It doesn't; massing is better"], answer: 1, why: "Effortful retrieval after partial forgetting is what strengthens the memory most. Immediate repeats are too easy to help much." },
          { id: "sr-2", type: "mcq", level: 2, q: "An item you recalled easily will most likely be scheduled…", choices: ["Immediately again", "In a few minutes", "After a longer gap than last time", "Never"], answer: 2, why: "Success increases stability, so the next review can wait longer, which is how expanding intervals save time." },
          { id: "sr-3", type: "short", level: 2, q: "In FSRS, the number of days until your chance of recalling an item falls to 90% is called its ____.", answers: ["stability"], why: "Stability is the memory-strength measure FSRS tracks per item. Higher stability means longer gaps." },
          { id: "sr-4", type: "mcq", level: 2, q: "You need to remember key facts for a test in four weeks. Which plan is most sensible?", choices: ["Study everything the night before", "Review after about a day, then about a week, then about two weeks", "Review every 10 minutes for an hour", "Study once, four weeks ahead"], answer: 1, why: "A modest number of expanding, well-spaced reviews beats a single burst, both for the test and afterwards." },
          { id: "sr-5", type: "mcq", level: 2, q: "Which flashcard best follows the 'one fact per card' rule?", choices: ["List the causes, key figures and outcomes of the French Revolution", "In what year was the Bastille stormed?", "Summarise the French Revolution in your own words", "What was the French Revolution?"], answer: 1, why: "A single, unambiguous fact lets you grade yourself cleanly and schedule that fact precisely. Big cards hide what you actually forgot." },
          { id: "sr-6", type: "explain", level: 3, q: "You keep marking cards 'Easy' to finish your reviews faster. What happens, and what should you do instead?", model: "The scheduler stretches intervals for items you have not truly mastered, so you forget them between reviews and they return as failures later. Grade honestly: use Again or Hard when recall was wrong, slow or partial, and Good or Easy only when it was quick and confident.", checklist: ["Intervals grow too fast", "Leads to forgetting or lapses later", "Grade honestly based on how hard the recall was"], why: "A scheduler is only as good as its input. Honest grading keeps reviews short in the long run." }
        ]
      },
      {
        id: "interleaving", stage: "s2", title: "Interleaving", summary: "Mix problem types so you practise choosing the method.", prereqs: ["retrieval-practice"], minutes: 12,
        lesson: {
          why: "Practising one type of problem at a time feels smooth but trains the wrong skill. Real situations don't announce which method to use.",
          explain: [
            "**Blocked practice** repeats one type at a time (AAA BBB CCC). **Interleaved practice** mixes them (ABC ABC ABC). Interleaving feels harder and progress seems slower, yet learners later perform better.",
            "In one well-known study (Rohrer & Taylor, 2007), students practising maths problems in mixed order scored roughly three times higher on a test a week later than students who practised in blocks. Kornell and Bjork (2008) found the same for learning painters' styles, and noted that learners *wrongly believed* blocking had worked better.",
            "Why it works: with mixed problems you must first **identify the type** and retrieve the right strategy, which is exactly what exams and real work demand. Blocked practice lets you skip that step.",
            "Introduce a brand-new idea in a block first. Interleave once you can already do each type."
          ],
          example: { title: "Practising physics", body: "Chapter 5 is about forces, chapter 6 about energy. After chapter 6:\n\n- **Blocked:** do ten energy problems.\n- **Interleaved:** do two energy problems, two force problems from chapter 5, and one from chapter 3 on motion, in shuffled order.\n\nThe interleaved set forces you to decide *which* idea applies before you calculate anything." },
          pitfalls: ["Interleaving before you can do any one type at all. Learn each first.", "Confusing interleaving with multitasking: you still focus on one problem at a time."],
          keyIdea: "Mix problem types so you practise choosing the method, not just using it."
        },
        items: [
          { id: "il-1", type: "mcq", level: 1, q: "A, B and C are problem types. Which sequence is interleaved?", choices: ["AAA BBB CCC", "ABC BCA CAB", "AAAAAAAAA", "A until perfect, then B"], answer: 1, why: "Interleaving mixes the types so consecutive problems usually differ." },
          { id: "il-2", type: "mcq", level: 2, q: "After interleaved practice, learners typically…", choices: ["Feel it went better and score better", "Feel it went worse but score better later", "Feel it went better but score worse", "Feel and score the same"], answer: 1, why: "Interleaving is a 'desirable difficulty': it feels harder during practice but pays off on delayed tests." },
          { id: "il-3", type: "mcq", level: 2, q: "What does interleaving train that blocked practice does not?", choices: ["Typing speed", "Choosing which strategy fits each problem", "Working-memory capacity", "Attention span"], answer: 1, why: "In a block you already know which method applies. Mixed practice forces the identify-then-solve step." },
          { id: "il-4", type: "short", level: 1, q: "Practising problem types in mixed order (ABCABC) instead of one type at a time is called ____.", answers: ["interleaving", "interleaved practice", "interleaved"], why: "Interleaving, in contrast to blocking." },
          { id: "il-5", type: "mcq", level: 3, q: "You are learning guitar chords G, C and D. Which plan applies interleaving best?", choices: ["Play G 50 times, then C 50, then D 50", "Switch between chord changes in a mixed, unpredictable order", "Only play the hardest chord", "Watch videos of all three"], answer: 1, why: "Real playing means choosing and switching between chords, so practise exactly that, in shuffled order." },
          { id: "il-6", type: "explain", level: 3, q: "Interleaving feels harder and slower. Why shouldn't that put you off?", model: "The difficulty is 'desirable': it forces discrimination between problem types and repeated retrieval of strategies, which builds durable and transferable skill. Feelings of difficulty and slow progress are poor indicators of learning; later test performance is better even though practice felt worse.", checklist: ["Difficulty during practice can be desirable", "Builds discrimination and strategy selection", "Feelings of fluency mislead; later performance is better"], why: "Learn to distrust the feeling of ease during practice." }
        ]
      },
      {
        id: "desirable-difficulties", stage: "s3", title: "Desirable difficulties", summary: "Why effortful practice beats smooth practice, and when difficulty backfires.", prereqs: ["retrieval-practice", "interleaving"], minutes: 12,
        lesson: {
          why: "This is the unifying idea behind the techniques you've learned, and the guard rail that stops you from making things needlessly hard.",
          explain: [
            "Robert and Elizabeth Bjork argue that **performance during practice is not the same as learning**. Conditions that make practice feel slower and harder, such as spacing, interleaving, testing and varying the conditions, often *boost* long-term retention and transfer. Conditions that make practice smooth, such as massed repetition and rereading, often produce high performance now and poor retention later.",
            "The **generation effect** is a related finding: trying to produce an answer yourself, even wrongly, before being shown it leads to better learning than simply being told (Slamecka & Graf, 1978).",
            "But difficulty is only *desirable* if you can overcome it with effort. Confusing instructions, missing prerequisites or jargon you have never met are just obstacles. Aim for the edge of your ability, where you succeed most of the time but not always."
          ],
          example: { title: "Learning a proof", body: "**Smooth route:** read the full solution twice. It feels clear and you think you've got it.\n\n**Desirable-difficulty route:** attempt the problem for five minutes first (you will probably fail), read the solution, close it and reproduce it, then redo it from scratch three days later.\n\nThe second route feels frustrating but produces knowledge you can still use next month." },
          pitfalls: ["Treating *any* struggle as good. Struggling because a prerequisite is missing teaches nothing; fix the gap first.", "Judging a technique by how it feels. Check with a delayed test instead."],
          keyIdea: "Make practice effortful but winnable; smooth, fluent practice often means shallow learning."
        },
        items: [
          { id: "dd-1", type: "mcq", level: 1, q: "Which pair are both 'desirable difficulties'?", choices: ["Spacing and testing", "Highlighting and rereading", "Cramming and multitasking", "Copying notes and skimming"], answer: 0, why: "Spacing and testing slow down practice but strengthen long-term memory. The other pairs are low-effort and low-yield." },
          { id: "dd-2", type: "mcq", level: 2, q: "Bjork's distinction between 'performance' and 'learning' means…", choices: ["Strong practice performance guarantees durable learning", "Performance during practice can be high while long-term learning is low, and vice versa", "Learning is unrelated to performance", "Only tests measure performance"], answer: 1, why: "Smooth conditions can inflate in-session performance without lasting learning, and difficult conditions can do the opposite." },
          { id: "dd-3", type: "mcq", level: 2, q: "You attempt a problem for a few minutes, fail, then read the solution. Compared with reading the solution first, you will usually…", choices: ["Learn less", "Learn more (generation or pre-testing effect)", "Learn the same", "Waste time"], answer: 1, why: "Even failed attempts prime you to notice what matters in the solution." },
          { id: "dd-4", type: "mcq", level: 3, q: "Which difficulty is NOT desirable?", choices: ["Mixing problem types", "Waiting a week before reviewing", "A lesson full of undefined jargon you have never seen", "Recalling from memory without notes"], answer: 2, why: "Difficulty is desirable only when effort can overcome it. Undefined jargon is a missing prerequisite, not a productive struggle." },
          { id: "dd-5", type: "short", level: 2, q: "Producing an answer yourself before being shown it is called the ____ effect.", answers: ["generation", "generation effect"], why: "The generation effect: self-produced answers are remembered better than ones you are just given." },
          { id: "dd-6", type: "explain", level: 3, q: "A learner rereads a chapter smoothly and feels she has mastered it. Use desirable difficulties to explain why she may be overconfident, and what to change.", model: "Smooth rereading builds fluency and familiarity, which are mistaken for learning (an illusion of competence). It involves no effortful retrieval, spacing or varied practice, so long-term retention is low. Change to practice testing, spaced reviews and mixed topics, accepting that it will feel harder.", checklist: ["Fluency or familiarity is mistaken for learning", "Rereading lacks effortful retrieval, spacing and variety", "Switch to testing, spacing and mixing, accepting that it feels harder"], why: "The remedy is a change of method, plus the discipline to ignore the comfortable feeling." }
        ]
      },
      {
        id: "cognitive-load-examples", stage: "s3", title: "Worked examples & cognitive load", summary: "How to learn efficiently as a novice, and when to stop leaning on examples.", prereqs: ["memory-basics"], minutes: 15,
        lesson: {
          why: "Novices who dive straight into problems often waste their limited working memory. Knowing when to study examples saves hours.",
          explain: [
            "**Cognitive load theory** (Sweller, 1988) starts from the working-memory limit. Load comes in three kinds: **intrinsic** (how complex the material is), **extraneous** (wasted effort from poor explanations or layout) and **germane** (effort that builds understanding). Good learning minimises extraneous load so effort goes into understanding.",
            "The **worked-example effect**: novices learn more from studying fully worked solutions than from solving the same problems unaided, because searching for a method eats working memory that could build understanding (Sweller & Cooper, 1985).",
            "Study examples *actively*: explain each step to yourself, asking why it works. This is **self-explanation** (Chi et al., 1994).",
            "Then use **fading**: replace one step with a blank, then more, until you solve the whole problem alone.",
            "Beware the **expertise reversal effect** (Kalyuga et al., 2003): detailed guidance that helps novices can be redundant or even harmful once you know the material. As you improve, move from examples to problems."
          ],
          example: { title: "Solving 2x + 3 = 11", body: "**Fully worked:** 2x + 3 = 11. Subtract 3 from both sides: 2x = 8. Divide both sides by 2: x = 4. *Why subtract first?* Because we undo the operations in reverse order, +3 was applied last.\n\n**Faded once:** 3x + 5 = 20. Subtract 5: 3x = ___. Divide by 3: x = 5.\n\n**Faded more:** 4x - 2 = 18. Step 1: ___. Step 2: ___.\n\n**Independent:** Solve 5x + 7 = 32." },
          pitfalls: ["Reading an example passively and nodding along. If you can't say *why* each step is there, you haven't studied it.", "Never graduating from examples. Eventually you must solve problems cold."],
          keyIdea: "Novices study worked examples and fade support; experts mostly solve problems."
        },
        items: [
          { id: "cl-1", type: "mcq", level: 1, q: "Who benefits most from studying worked examples?", choices: ["Experts", "Novices", "Nobody", "Only young children"], answer: 1, why: "Novices lack the stored patterns to search efficiently, so seeing complete solutions frees working memory for understanding." },
          { id: "cl-2", type: "mcq", level: 2, q: "Why can solving problems unaided overload a novice?", choices: ["They lack motivation", "Searching for a method uses limited working memory that could build understanding", "Problems are always too long", "Novices cannot read"], answer: 1, why: "Trial-and-error search is costly in working memory and leaves little capacity to learn the underlying pattern." },
          { id: "cl-3", type: "order", level: 2, q: "Order a faded sequence of support, from most to least help.", steps: ["Fully worked example", "Example with one step blank", "Example with several steps blank", "Problem solved independently"], why: "Fading removes support gradually so that the learner takes over each step as they become able." },
          { id: "cl-4", type: "mcq", level: 3, q: "What does the expertise reversal effect predict?", choices: ["Experts learn best from the same worked examples as novices", "Detailed guidance that helps novices can be redundant or harmful for experts", "Experts should never practise", "Novices should skip examples"], answer: 1, why: "As schemas form, explicit guidance duplicates what the learner already knows and adds load, so support should fade." },
          { id: "cl-5", type: "short", level: 2, q: "Explaining each step of an example to yourself while you study it is called ____-explanation.", answers: ["self", "self-explanation"], why: "Self-explanation turns passive reading into active understanding (Chi et al., 1994)." },
          { id: "cl-6", type: "explain", level: 3, q: "You are learning to code. How would you use the worked-example effect in your first month, and how would your approach change later?", model: "Early on, read and trace complete solved examples, explaining each line to yourself, then complete partially blanked examples, then solve small problems alone. As expertise grows, rely mainly on solving problems with minimal guidance, because heavy guidance becomes redundant.", checklist: ["Begins with worked examples and self-explanation", "Fades support gradually", "Shifts to problem solving as expertise grows"], why: "The right amount of guidance depends on how much you already know." }
        ]
      },
      {
        id: "deliberate-practice", stage: "s3", title: "Deliberate practice", summary: "What separates improving practice from merely repeating.", prereqs: ["desirable-difficulties", "cognitive-load-examples"], minutes: 15,
        lesson: {
          why: "Many people practise for years without improving. Deliberate practice explains why, and what to do instead.",
          explain: [
            "Ericsson, Krampe and Tesch-Römer (1993) studied violinists and found that the best differed in the amount of **deliberate practice**: structured activity designed specifically to improve performance. Its hallmarks are a **well-defined goal** just beyond your current ability, **full attention**, **immediate, informative feedback**, and **repetition with refinement**. A teacher or coach often supplies the goals, feedback and mental models.",
            "It differs from 'naive' practice, where you simply do the activity. Skills automate, and automated skills stop improving unless you deliberately target a weakness.",
            "Be wary of the pop version, the '10,000-hour rule'. Ericsson stressed the *quality and structure* of practice, not a magic number. Later analysis (Macnamara et al., 2014) found that deliberate practice matters but explains a variable share of skill differences: large in some domains like games and music, much smaller in others."
          ],
          example: { title: "Public speaking", body: "**Naive:** give more talks and hope.\n\n**Deliberate:**\n1. Record a talk and find the weakest minute (fillers and rushed endings).\n2. Goal: deliver that minute with **zero 'um'** and a deliberate pause before key points.\n3. Rehearse it five times, full attention, recording each.\n4. Compare recordings or ask a coach for specific feedback.\n5. Raise the bar and repeat on the next weakest minute." },
          pitfalls: ["Practising what you are already good at because it feels rewarding.", "Practising without feedback, which cements errors."],
          keyIdea: "Target a specific weakness just beyond your limit, get fast feedback, and repeat."
        },
        items: [
          { id: "dp-1", type: "mcq", level: 1, q: "Which is a defining feature of deliberate practice?", choices: ["Doing the activity for many hours", "A specific goal just beyond current ability, with immediate feedback", "Practising only what you enjoy", "Practising without thinking"], answer: 1, why: "Deliberate practice is defined by structure, goals at the edge of ability and feedback, not by hours." },
          { id: "dp-2", type: "mcq", level: 2, q: "A tennis player hits 200 comfortable forehands daily and hasn't improved in a year. Why?", choices: ["Not enough hours", "The practice is automatic, targets no weakness and has no feedback", "Tennis is too hard", "She needs more rest only"], answer: 1, why: "Repeating what is already automatic produces no growth. Improvement needs a targeted weakness and feedback." },
          { id: "dp-3", type: "mcq", level: 2, q: "The popular '10,000-hour rule' is misleading mainly because…", choices: ["Ericsson emphasised the quality and structure of practice, not a magic number of hours", "Nobody needs practice", "Experts need under 100 hours", "Hours can't be measured"], answer: 0, why: "Hours of poor practice don't build expertise, and the needed amount varies by domain and person." },
          { id: "dp-4", type: "short", level: 2, q: "Information about your performance, given right after an attempt, is called immediate ____.", answers: ["feedback"], why: "Fast, specific feedback tells you what to adjust on the next repetition." },
          { id: "dp-5", type: "order", level: 3, q: "Order a deliberate-practice cycle.", steps: ["Pick a specific weakness", "Set a precise, slightly too-hard goal", "Practise with full attention", "Get immediate feedback", "Adjust and repeat"], why: "The loop of target, attempt, feedback and adjustment is repeated until the weakness stops being one." },
          { id: "dp-6", type: "explain", level: 3, q: "Design a 20-minute deliberate-practice session for a skill you care about. Which elements make it deliberate?", model: "Choose one specific weakness, set a goal slightly beyond current ability (for example a measurable target), practise with full focus for short repeated attempts, get immediate feedback (recording, coach, answer key or test), then adjust the next attempt based on the feedback.", checklist: ["Targets one specific weakness or goal", "Set just beyond current level", "Full focus with repetition", "Immediate feedback", "Adjusts based on feedback"], why: "Any session that includes these five elements is deliberate, whatever the skill." }
        ]
      },
      {
        id: "metacognition", stage: "s4", title: "Metacognition & calibration", summary: "Knowing what you know, and what you only feel you know.", prereqs: ["desirable-difficulties"], minutes: 12,
        lesson: {
          why: "Learners often misjudge their own knowledge. Accurate self-assessment is how experts decide what to study next.",
          explain: [
            "**Metacognition** is thinking about your own thinking: monitoring what you know and choosing strategies. Its enemy is the **illusion of knowing**: fluency, familiarity and hindsight ('I knew that!') feel like understanding but aren't.",
            "Judgments of learning made right after studying tend to be inflated. **Delayed judgments**, made after a gap and ideally after trying to recall, are far more accurate (Nelson & Dunlosky, 1991).",
            "**Calibration** means your confidence matches your accuracy. When you are 90% sure you should be right about 90% of the time. Unskilled performers often overestimate (Kruger & Dunning, 1999), though part of that pattern may be a statistical artefact, so external checks help everyone.",
            "The **hypercorrection effect** (Butterfield & Metcalfe, 2001): errors made with *high* confidence are actually more likely to be corrected once you see the right answer. That's why AiLearn asks how sure you are: your confident mistakes are the most valuable ones."
          ],
          example: { title: "A prediction journal", body: "Before each quiz, write your predicted score. After it, write the actual score and the gap.\n\n| Quiz | Predicted | Actual | Gap |\n|---|---|---|---|\n| 1 | 85% | 62% | -23 |\n| 2 | 70% | 66% | -4 |\n\nThe shrinking gap shows improving calibration. Every large negative gap points to a topic that felt known but wasn't." },
          pitfalls: ["Using 'it feels familiar' as evidence of knowing. Familiarity is not recall.", "Only checking what you're confident about. Test the things that feel shaky *and* the things that feel solid."],
          keyIdea: "Don't trust the feeling of knowing: test it."
        },
        items: [
          { id: "mc-1", type: "mcq", level: 1, q: "Metacognition is best described as…", choices: ["Thinking about and monitoring your own learning", "Memorising quickly", "A kind of intelligence test", "Sleeping well"], answer: 0, why: "It covers both monitoring (what do I know?) and control (what should I do about it?)." },
          { id: "mc-2", type: "mcq", level: 2, q: "When are judgments of your own learning most accurate?", choices: ["Right after studying", "After a delay, once you try to recall", "They are never accurate", "While rereading"], answer: 1, why: "Immediately after study everything is accessible, inflating confidence. A delay plus an attempt at recall gives a realistic reading (Nelson & Dunlosky, 1991)." },
          { id: "mc-3", type: "mcq", level: 2, q: "The hypercorrection effect says that high-confidence errors are…", choices: ["Never corrected", "More likely to be corrected after feedback", "Less memorable", "Irrelevant"], answer: 1, why: "Surprise at being wrong when sure grabs attention, so the correction sticks. Pay attention to your confident mistakes." },
          { id: "mc-4", type: "short", level: 2, q: "Matching how confident you are to how accurate you actually are is called ____.", answers: ["calibration", "being calibrated", "calibrated"], why: "Good calibration means you know what you know and what you don't." },
          { id: "mc-5", type: "mcq", level: 3, q: "A student says: 'I went over the chapter three times and it all felt familiar, so I'm ready.' Best response?", choices: ["Great, go ahead", "Familiarity isn't recall; test yourself without notes first and see", "Reread it once more", "Skip the test"], answer: 1, why: "Familiarity is not recall. Close the notes and test yourself to find out what you really know." },
          { id: "mc-6", type: "explain", level: 3, q: "Describe a simple routine for improving your calibration over a month.", model: "Before each quiz or self-test, predict your score or give a confidence rating for each answer. Afterwards compare predictions with actual results and log the gaps, especially high-confidence errors. Use them to decide what to study next and adjust your techniques. Repeat and watch the gap shrink.", checklist: ["Predicts or rates confidence before checking", "Compares with actual results", "Logs errors, especially confident ones", "Adjusts what and how to study"], why: "Calibration improves through explicit prediction and comparison, a habit this app builds into every session." }
        ]
      },
      {
        id: "learning-plan", stage: "s4", title: "Building your learning plan", summary: "Combine every technique into a plan for any new skill.", prereqs: ["spaced-repetition", "deliberate-practice", "metacognition"], minutes: 20,
        lesson: {
          why: "Techniques only help if they are assembled into a routine you actually follow. This lesson turns the whole course into a plan.",
          explain: [
            "A strong plan has seven parts: (1) a **concrete outcome** stating what you will be able to *do*; (2) a **map** of the skill broken into sub-skills, ordered so prerequisites come first; (3) a **diagnosis** of where you are now; (4) a **daily loop**; (5) **feedback sources** (tests, a coach, peers, rubrics); (6) **projects** that apply the skill to real work; (7) a **weekly review** to adjust.",
            "The daily loop combines everything: retrieve yesterday's material, learn one small new idea with a worked example, do deliberate practice on a weakness, and schedule spaced reviews. Short, frequent sessions (30 to 45 minutes most days) beat rare marathons.",
            "Protect the basics: **sleep** supports the consolidation of new memories (Diekelmann & Born, 2010), and motivation lasts longer when you feel autonomy, competence and connection (Deci & Ryan's self-determination theory). Projects and small visible wins supply competence.",
            "The classic failure mode is 'tutorial hell': endlessly watching or reading without retrieving or producing anything. If a session has no retrieval and no output, it is not learning time."
          ],
          example: { title: "A plan for learning SQL in eight weeks", body: "- **Outcome:** answer business questions from a database with joins, grouping and window functions, and present three findings.\n- **Map:** reading data, filtering, aggregating, joining, subqueries, windows.\n- **Diagnose:** a 10-question quiz on day 1.\n- **Daily loop (40 min):** 10 minutes reviewing flashcards, 10 minutes on one new concept with a worked example, 15 minutes writing queries on a weak spot, 5 minutes logging confidence and errors.\n- **Feedback:** compare against answer keys; ask a colleague to review a query weekly.\n- **Project:** analyse a public dataset from week 5.\n- **Weekly review:** Sundays, compare predicted and actual quiz scores, then rebalance." },
          pitfalls: ["Planning forever and never starting. A rough plan you follow beats a perfect plan you don't.", "Having no review slot. Without a weekly check you won't notice a plan that isn't working."],
          keyIdea: "Outcome, map, diagnose, daily loop, feedback, projects, weekly review: then repeat."
        },
        items: [
          { id: "lp-1", type: "order", level: 2, q: "Order the learning-plan steps.", steps: ["Define a concrete outcome", "Map the skill into sub-skills", "Diagnose your current level", "Run a daily practice loop", "Review weekly and adjust"], why: "You can't map or diagnose without a target, and you can't adjust without data from actual practice." },
          { id: "lp-2", type: "mcq", level: 1, q: "Which is the best outcome statement?", choices: ["Learn Python", "Be good at programming", "Build and deploy a small web app that stores data, within 8 weeks", "Read about code"], answer: 2, why: "A good outcome is concrete, testable and time-bound: you can tell when you've achieved it." },
          { id: "lp-3", type: "mcq", level: 2, q: "'Tutorial hell' refers to…", choices: ["Endlessly consuming material without retrieving or producing anything", "Doing too many projects", "Studying with others", "Taking breaks"], answer: 0, why: "Consumption feels like progress but, without retrieval and output, produces little durable skill." },
          { id: "lp-4", type: "mcq", level: 2, q: "Which schedule is generally better for durable skill?", choices: ["One 6-hour session a week", "30 to 45 minutes on most days", "Only before deadlines", "Random bursts"], answer: 1, why: "Frequent short sessions give spacing and keep the skill active between sessions." },
          { id: "lp-5", type: "short", level: 2, q: "Sleep supports the ____ of new memories, making them more stable.", answers: ["consolidation"], why: "Memory consolidation during sleep helps stabilise what you learned that day (Diekelmann & Born, 2010)." },
          { id: "lp-6", type: "explain", level: 3, q: "Write a five-line plan for learning a skill of your choice, using this course's ideas.", model: "Outcome: a concrete thing I can do by a date. Map: sub-skills in prerequisite order. Daily loop: retrieval of yesterday's material, one new idea with an example, deliberate practice on a weakness, spaced review. Feedback: a quiz, coach or answer key. Weekly review: compare predictions with results and adjust.", checklist: ["A concrete, testable outcome", "Retrieval and spaced review in the routine", "Deliberate practice on weaknesses", "A named source of feedback", "A weekly review step"], why: "If you can write the plan in five lines, you can start tonight." }
        ]
      }
    ],
    projects: [
      {
        id: "proj-loop", stage: "s2", title: "Run your first retrieval and spacing loop",
        brief: "Pick something you genuinely need to learn this month: a chapter, a set of terms, a procedure. For **seven days**, run a retrieval-and-spacing loop on it and keep a log.\n\n1. Write 15 or more question and answer pairs, one fact each.\n2. Each day, answer them from memory *before* checking.\n3. Re-test misses on a later day.",
        deliverable: "A one-page log: what you studied each day, what you recalled, what you missed, your confidence before checking, and your review dates.",
        requires: ["retrieval-practice", "spaced-repetition"],
        rubric: ["Wrote at least 15 question-answer pairs, one fact per card", "Recalled before checking on at least 4 of the 7 days", "Re-tested missed items on a later day (spacing)", "Recorded your confidence before checking at least 10 times"]
      },
      {
        id: "proj-plan", stage: "s4", title: "Capstone: design and run your learning plan",
        brief: "Choose a real skill you want. Write a **one-page learning plan** with the seven parts from the last lesson, then **run it for two weeks** and compare your predictions with your actual results.",
        deliverable: "The plan, a daily log, a table of predicted versus actual quiz or practice results, and a written list of adjustments you will make for the next two weeks.",
        requires: ["learning-plan", "metacognition", "deliberate-practice"],
        rubric: ["Outcome is concrete, testable and time-bound", "Skill map lists sub-skills in prerequisite order", "Daily loop includes retrieval, spacing and deliberate practice", "A feedback source is named and used", "Predictions versus actual results are recorded", "Written adjustments for the next two weeks"]
      }
    ],
    sources: [
      { title: "Über das Gedächtnis (Memory: A Contribution to Experimental Psychology)", author: "H. Ebbinghaus", year: 1885 },
      { title: "The magical number 4 in short-term memory", author: "N. Cowan, Behavioral and Brain Sciences", year: 2001 },
      { title: "Perception in chess", author: "W. Chase & H. Simon, Cognitive Psychology", year: 1973 },
      { title: "Test-enhanced learning: taking memory tests improves long-term retention", author: "H. Roediger & J. Karpicke, Psychological Science", year: 2006 },
      { title: "Distributed practice in verbal recall tasks: a review and quantitative synthesis", author: "N. Cepeda et al., Psychological Bulletin", year: 2006 },
      { title: "Improving students' learning with effective learning techniques", author: "J. Dunlosky et al., Psychological Science in the Public Interest", year: 2013 },
      { title: "The shuffling of mathematics problems improves learning", author: "D. Rohrer & K. Taylor, Instructional Science", year: 2007 },
      { title: "Making things hard on yourself, but in a good way: creating desirable difficulties", author: "E. Bjork & R. Bjork", year: 2011 },
      { title: "Cognitive load during problem solving: effects on learning", author: "J. Sweller, Cognitive Science", year: 1988 },
      { title: "The role of deliberate practice in the acquisition of expert performance", author: "K. Ericsson, R. Krampe & C. Tesch-Romer, Psychological Review", year: 1993 },
      { title: "Deliberate practice and performance in music, games, sports, education, and professions: a meta-analysis", author: "B. Macnamara, D. Hambrick & F. Oswald, Psychological Science", year: 2014 },
      { title: "The memory function of sleep", author: "S. Diekelmann & J. Born, Nature Reviews Neuroscience", year: 2010 }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
