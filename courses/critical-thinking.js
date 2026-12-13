(function (G) {
  const A = (G.AiLearn = G.AiLearn || {});
  const lesson = (why, explain, example, pitfalls, keyIdea) => ({ why, explain, example, pitfalls, keyIdea });
  (A.courses = A.courses || []).push({
    id: "critical-thinking",
    title: "Critical Thinking & Everyday Reasoning",
    tagline: "Spot weak arguments, weigh evidence, handle numbers and probabilities, and make better decisions.",
    domain: "non-technical",
    outcome: "take apart an argument or news claim, judge its evidence and statistics, avoid common reasoning traps, and make and score calibrated predictions.",
    stages: [
      { id: "s1", title: "Notice what is being claimed", level: "Novice", outcome: "Identify claims, arguments and the quality of the evidence behind them." },
      { id: "s2", title: "Evaluate reasoning", level: "Advanced beginner", outcome: "Recognise fallacies, causal traps and your own cognitive biases." },
      { id: "s3", title: "Reason with numbers", level: "Competent", outcome: "Use base rates and read statistical claims without being fooled." },
      { id: "s4", title: "Decide and predict well", level: "Proficient", outcome: "Make decisions under uncertainty and keep an honest forecasting record." }
    ],
    skills: [
      {
        id: "claims-arguments", stage: "s1", title: "Claims and arguments", summary: "Premises, conclusions, validity and soundness.", prereqs: [], minutes: 12,
        lesson: lesson(
          "You can't evaluate reasoning until you can see its parts.",
          [
            "An **argument** is a set of statements (**premises**) offered as reasons for another statement (the **conclusion**). Indicator words help: *because, since* (premises); *therefore, so, thus* (conclusions).",
            "Claims differ in kind: **factual** ('the city has 2 million people'), **value** ('parks are more important than roads') and **policy** ('we should ban cars downtown'). Each needs a different kind of support.",
            "A **deductive** argument is **valid** if the conclusion must be true whenever the premises are true. It is **sound** if it is valid *and* the premises really are true. Everyday arguments are usually **inductive**: strong or weak, rather than valid or invalid.",
            "Before attacking a view, **steelman** it: restate it in its strongest, most charitable form. If you can't, you probably haven't understood it."
          ],
          { title: "Valid but unsound", body: "1. All birds can fly.\n2. Penguins are birds.\n3. Therefore, penguins can fly.\n\n- **Structure:** if both premises were true, the conclusion would follow, so it is **valid**.\n- **Truth:** premise 1 is false (penguins can't fly), so the argument is **unsound**.\n\nValidity is about structure; soundness adds truth." },
          ["Treating 'valid' as meaning 'true'.", "Arguing against a weaker version of someone's position instead of their real one."],
          "Find the conclusion, list the premises, then ask: do they support it, and are they true?"
        ),
        items: [
          { id: "ca-1", type: "mcq", level: 1, q: "In an argument, the statement that the reasoning aims to support is the…", choices: ["Conclusion", "Premise", "Assumption only", "Anecdote"], answer: 0, why: "Premises are the reasons; the conclusion is what they are supposed to establish." },
          { id: "ca-2", type: "mcq", level: 2, q: "'All birds can fly. Penguins are birds. So penguins can fly.' This argument is…", choices: ["Valid but unsound", "Invalid", "Sound", "Neither valid nor invalid"], answer: 0, why: "The conclusion follows from the premises (valid), but the first premise is false, so it is not sound." },
          { id: "ca-3", type: "mcq", level: 2, q: "'Our city should ban cars from downtown.' This is mainly a…", choices: ["Policy claim", "Purely factual claim", "Definition", "Statistic"], answer: 0, why: "'Should' signals a policy (or value) claim, which needs both facts and values to support it." },
          { id: "ca-4", type: "short", level: 2, q: "An argument is ____ when it is valid and all its premises are true.", answers: ["sound"], why: "Sound = valid structure + true premises." },
          { id: "ca-5", type: "mcq", level: 3, q: "What does it mean to 'steelman' an opponent's view?", choices: ["Restate it in its strongest, most charitable form before responding", "Pick its weakest sentence to attack", "Mock its worst supporters", "Ignore it"], answer: 0, why: "Steelmanning ensures you are answering the best version of the position, which makes your own conclusion more reliable." },
          { id: "ca-6", type: "explain", level: 3, q: "Someone says: 'Everyone I know loves this phone, so it must be the best.' Identify the premise and conclusion and say what is missing.", model: "Premise: the people I know love this phone. Conclusion: it is the best phone. Missing: evidence that the people I know are representative; a comparison with alternatives; and a link between 'loved by some' and 'best' (love is not the same as best on the criteria that matter).", checklist: ["Identifies the premise and the conclusion", "Notes the sample may not be representative", "Notes the gap between 'loved' and 'best' (no comparison)"], why: "Laying an argument out in premise and conclusion form reveals its gaps immediately." }
        ]
      },
      {
        id: "evidence-quality", stage: "s1", title: "Weighing evidence", summary: "Anecdotes, studies, sources and replication.", prereqs: ["claims-arguments"], minutes: 15,
        lesson: lesson(
          "Not all evidence is equal. The skill is knowing how much weight each kind deserves.",
          [
            "A rough ladder: **anecdotes** and testimonials (vivid, but unrepresentative and unverifiable) < **observational studies** (find associations, struggle with causation) < **randomised controlled trials** (best for causal effects) < **systematic reviews** of several good studies. The ladder is a guide, not a law: a badly run trial can be worse than a careful observational study.",
            "Evaluate the **source**. Who is saying this and how would they know? What are their incentives? Do independent sources agree? Professional fact-checkers use **lateral reading**: they leave the page and search what others say about the source and the claim, instead of judging it from the inside (Wineburg & McGrew, 2019).",
            "**Replication** matters: findings that hold up when independent teams repeat the study deserve far more trust than a single striking result (Ioannidis, 2005). Extraordinary claims need stronger evidence than ordinary ones."
          ],
          { title: "Checking a headline", body: "Headline: *'Study proves coffee cures memory loss.'*\n\n1. **Who was studied?** Mice? 20 students? Thousands of older adults?\n2. **What was measured?** A memory test an hour later, or real-life decline over years?\n3. **How was it designed?** Was there a control group? Randomised?\n4. **Who paid, and has anyone replicated it?**\n5. **'Proves' and 'cures'** are red flags: single studies rarely prove anything." },
          ["Dismissing evidence only because of who funded it, or accepting it only for the same reason. Funding is a reason to check, not a verdict.", "Confusing 'many sources' with 'many independent sources' that copy each other."],
          "Ask how the evidence was produced, who produced it, and whether anyone independent has confirmed it."
        ),
        items: [
          { id: "eq-1", type: "mcq", level: 1, q: "Which usually gives the strongest evidence that a treatment works?", choices: ["A well-run randomised controlled trial, or a review of several", "One patient's testimonial", "An expert's opinion without data", "A viral social post"], answer: 0, why: "Randomisation and controls guard against confounding and bias; replicated trials are stronger still." },
          { id: "eq-2", type: "mcq", level: 2, q: "'My uncle took the supplement and his cold vanished.' This is…", choices: ["Anecdotal evidence", "Experimental evidence", "A meta-analysis", "A controlled trial"], answer: 0, why: "Colds vanish by themselves. One uncontrolled case can't show that the supplement did anything." },
          { id: "eq-3", type: "mcq", level: 2, q: "What is 'lateral reading'?", choices: ["Leaving the page to check what other independent sources say about the site or claim", "Reading a page sideways", "Reading only the comments", "Reading faster"], answer: 0, why: "Fact-checkers get a more accurate verdict by checking the source from outside than by studying it from within." },
          { id: "eq-4", type: "mcq", level: 3, q: "A company-funded study reports that its product works. The best reaction is…", choices: ["Not automatically wrong, but check design, preregistration, independent replication and conflicts of interest", "It must be false", "It must be true", "Funding is irrelevant"], answer: 0, why: "Conflicts of interest raise the bar for scrutiny without settling the question." },
          { id: "eq-5", type: "short", level: 2, q: "Independently repeating a study to see whether its result holds is called ____.", answers: ["replication", "replicating"], why: "Replication separates robust findings from flukes, errors and bias." },
          { id: "eq-6", type: "explain", level: 3, q: "You see the headline 'Study proves coffee cures memory loss.' List three questions you would ask before believing it.", model: "Who was studied and how many (mice, a few students, or large human samples)? How was the study designed: was there a control group, was it randomised, did it measure real memory loss or a short lab test? Who funded it and has it been replicated? Also, 'proves' and 'cures' are overstatements for a single study.", checklist: ["Asks about the sample (who, how many)", "Asks about design (control, randomisation, outcome measured)", "Asks about funding or replication, or notes 'proves' is overstated"], why: "A handful of habitual questions turns a headline into something you can evaluate." }
        ]
      },
      {
        id: "informal-fallacies", stage: "s2", title: "Common fallacies", summary: "Ad hominem, straw man, false dilemma and friends.", prereqs: ["claims-arguments"], minutes: 15,
        lesson: lesson(
          "Fallacies are recurring patterns of bad reasoning. Naming them makes them much easier to notice, in others and in yourself.",
          [
            "**Ad hominem:** attacking the person instead of the argument. **Straw man:** distorting a position into a weaker version and refuting that. **False dilemma:** presenting two options when more exist. **Slippery slope:** claiming a small step inevitably leads to an extreme outcome without evidence.",
            "**Appeal to authority** (an expert outside their field, or 'experts say' with no evidence), **bandwagon** (many believe it, so it's true), **circular reasoning** (the conclusion is hidden in the premise), **post hoc ergo propter hoc** (B followed A, so A caused B) and **red herring** (irrelevant distraction).",
            "A caution: the **fallacy fallacy**. Showing that an argument is fallacious does not show its conclusion is false. It only means that argument fails to support it. And not every appeal to experts is a fallacy: relying on genuine consensus in the relevant field is reasonable."
          ],
          { title: "Spot the move", body: "**A:** 'We should relax the homework limit.'\n**B:** 'So you want kids to never study?'\n\n- B restated A's proposal in an extreme form A never defended. That's a **straw man**.\n- A good reply: 'No. I'm saying 90 minutes a night is too much for ten-year-olds. Here's the evidence.'" },
          ["Labelling every disagreement a fallacy. Labels are a tool, not a win.", "Using the fallacy name as a substitute for explaining why the reasoning fails."],
          "Name the move, explain why it fails, and remember a bad argument can still have a true conclusion."
        ),
        items: [
          { id: "if-1", type: "mcq", level: 1, q: "'You can't trust her climate argument. She failed chemistry in school.' This is…", choices: ["Ad hominem", "Straw man", "False dilemma", "Slippery slope"], answer: 0, why: "It attacks the person rather than addressing the argument's premises or evidence." },
          { id: "if-2", type: "mcq", level: 2, q: "A: 'We should relax homework limits.' B: 'So you want kids to never study?' B is committing a…", choices: ["Slippery slope", "Straw man", "Circular reasoning", "Appeal to authority"], answer: 1, why: "B replaces A's moderate claim with an extreme version that is easy to knock down." },
          { id: "if-3", type: "mcq", level: 2, q: "'Either you support this bill or you hate the country.' This is a…", choices: ["False dilemma", "Ad hominem", "Post hoc fallacy", "Bandwagon"], answer: 0, why: "It offers two options as if no others existed, such as supporting the goal but not this bill." },
          { id: "if-4", type: "mcq", level: 2, q: "'The rooster crows before sunrise, so the rooster causes the sunrise.' The fallacy is…", choices: ["Post hoc ergo propter hoc", "Straw man", "Equivocation", "Red herring"], answer: 0, why: "Coming before an event does not show causing it. Here a common cause (the Earth's rotation) governs both." },
          { id: "if-5", type: "mcq", level: 3, q: "You show that someone's argument contains a fallacy and declare their conclusion false. What is wrong with that?", choices: ["A bad argument can still have a true conclusion (the 'fallacy fallacy')", "Nothing is wrong", "Fallacies prove conclusions true", "Only experts can judge arguments"], answer: 0, why: "A fallacy shows the argument fails to support its conclusion. The conclusion might be true for other reasons." },
          { id: "if-6", type: "short", level: 2, q: "'Millions of people use it, so it must be good' is the ____ fallacy (also called appeal to popularity).", answers: ["bandwagon", "appeal to popularity", "popularity"], why: "Popularity is weak evidence of quality, since large groups can be wrong." }
        ]
      },
      {
        id: "correlation-causation", stage: "s2", title: "Correlation and causation", summary: "Confounders, reverse causation and how experiments help.", prereqs: ["evidence-quality"], minutes: 15,
        lesson: lesson(
          "'A goes with B' is one of the most over-interpreted statements in everyday life.",
          [
            "Two things can move together (**correlate**) for several reasons: A causes B, B causes A (**reverse causation**), a third factor drives both (a **confounder**), or it is chance. Ice-cream sales and drownings both rise in summer because hot weather increases both.",
            "**Experiments** help because **random assignment** spreads confounders (known and unknown) roughly evenly across groups, so a difference in outcome can be attributed to the intervention.",
            "**Simpson's paradox**: a trend in aggregated data can reverse once you split it into groups. In a famous analysis of 1973 Berkeley graduate admissions (Bickel et al., 1975), overall figures looked biased against women, but within most departments women were admitted at similar or higher rates: women had applied more to the more competitive departments."
          ],
          { title: "Do firefighters cause damage?", body: "Data: the more firefighters sent to a fire, the greater the damage.\n\n1. **Naive:** firefighters cause damage.\n2. **Reverse and confounding:** bigger fires cause *both* more firefighters being sent *and* more damage.\n3. **Test it:** compare fires of the same size. The pattern disappears." },
          ["Assuming no correlation means no causation. Effects can be masked by other factors.", "Dismissing every correlation. It can still be useful for prediction, just not for claiming a cause."],
          "Before accepting a cause, ask about reverse direction, confounders and chance; experiments settle what observation can't."
        ),
        items: [
          { id: "cc-1", type: "mcq", level: 1, q: "Ice-cream sales and drownings both rise in summer. What is the best explanation?", choices: ["A third factor (hot weather) drives both", "Ice cream causes drowning", "Drowning causes ice-cream sales", "Pure coincidence only"], answer: 0, why: "Hot weather increases swimming and ice-cream buying: a classic confounder." },
          { id: "cc-2", type: "mcq", level: 2, q: "Fires attended by more firefighters tend to cause more damage. The best explanation is…", choices: ["Bigger fires attract more firefighters and also cause more damage", "Firefighters cause damage", "Nothing can be concluded about anything", "Firefighters are ineffective"], answer: 0, why: "Fire size drives both variables. Comparing fires of the same size would reveal the true effect." },
          { id: "cc-3", type: "mcq", level: 2, q: "Why does random assignment help establish causation?", choices: ["It balances confounders, known and unknown, across groups on average", "It guarantees a large sample", "It removes the need for a control group", "It makes any result significant"], answer: 0, why: "If groups differ only by chance at the start, later differences are best explained by the intervention." },
          { id: "cc-4", type: "short", level: 2, q: "A hidden factor that affects both variables, creating a misleading link between them, is called a ____.", answers: ["confounder", "confounding variable", "confounding", "lurking variable"], why: "Confounders are the main reason correlation doesn't imply causation." },
          { id: "cc-5", type: "mcq", level: 3, q: "A university's overall admission rate is lower for women than men, yet in most departments women's rates are similar or higher. This reversal is called…", choices: ["Simpson's paradox", "Regression to the mean", "Survivorship bias", "The placebo effect"], answer: 0, why: "The aggregate trend reverses after grouping, because applicants were unevenly spread across departments of very different selectivity." },
          { id: "cc-6", type: "explain", level: 3, q: "A study finds that people who drink red wine live longer. Give three non-causal explanations.", model: "Confounding: wine drinkers may be wealthier, have better diets or healthcare. Reverse causation or 'sick quitter' effects: people who become ill stop drinking, so non-drinkers include the unwell. Chance, selection or measurement error, such as self-reported drinking or a small sample.", checklist: ["Offers a confounder (income, lifestyle)", "Offers reverse causation or the sick-quitter effect", "Mentions chance, selection or measurement"], why: "Generating rival explanations is the core skill of causal reasoning." }
        ]
      },
      {
        id: "cognitive-biases", stage: "s2", title: "Cognitive biases", summary: "Confirmation, anchoring, availability, sunk cost and survivorship.", prereqs: ["evidence-quality"], minutes: 15,
        lesson: lesson(
          "The mind takes shortcuts that usually work and sometimes fail in predictable ways. Knowing them lets you check yourself where it matters.",
          [
            "**Confirmation bias**: seeking and favouring information that supports what you already believe (Wason, 1960). **Anchoring**: estimates are pulled toward an initial number, even an irrelevant one (Tversky & Kahneman, 1974). **Availability**: judging likelihood by how easily examples come to mind, so vivid events (plane crashes) feel more common.",
            "**Sunk cost fallacy**: continuing because of what you've already spent rather than future value. **Hindsight bias**: 'I knew it all along'. **Survivorship bias**: studying only the survivors. In WWII, Abraham Wald realised that bullet holes on returning bombers showed where planes could be hit and *survive*: armour belonged where holes were *missing*.",
            "Biases can't be willed away, but **process** helps: *consider the opposite* (list reasons you might be wrong), set decision criteria in advance, ask for a dissenting view, and take the **outside view** by looking at base rates rather than your specific story."
          ],
          { title: "Wald's bombers", body: "Returning planes show most damage on the fuselage and wings, few holes around the engines.\n\n- **Biased reading:** reinforce the fuselage where the holes are.\n- **Wald's reading:** these are the planes that *came back*. Planes hit in the engines didn't, so they aren't in the sample. Armour the engines." },
          ["Believing that knowing about biases makes you immune. It helps mostly through checklists and process.", "Spotting biases in others far more readily than in yourself."],
          "Check what you can't see (survivors, disconfirming evidence, base rates) and design your decision process to compensate."
        ),
        items: [
          { id: "cb-1", type: "mcq", level: 1, q: "Seeking out only information that supports what you already believe is…", choices: ["Confirmation bias", "Anchoring", "Hindsight bias", "Sunk cost"], answer: 0, why: "Confirmation bias shapes what we search for, how we read it and what we remember." },
          { id: "cb-2", type: "mcq", level: 2, q: "A team keeps funding a failing project 'because we have already invested so much'. This is the…", choices: ["Sunk cost fallacy", "Availability heuristic", "Anchoring", "Bandwagon"], answer: 0, why: "Past, unrecoverable costs shouldn't drive future decisions. Only future costs and benefits matter." },
          { id: "cb-3", type: "mcq", level: 2, q: "After wall-to-wall coverage of a plane crash, you overestimate the danger of flying. Which heuristic is at work?", choices: ["Availability", "Anchoring", "Survivorship", "Framing"], answer: 0, why: "Vivid, recent examples come to mind easily, so the event feels more probable than the statistics say." },
          { id: "cb-4", type: "mcq", level: 3, q: "Returning WWII bombers have bullet holes mostly in the fuselage and few around the engines. Where should armour go?", choices: ["Around the engines, where holes are rare", "Where the holes are most common", "Everywhere equally", "Nowhere"], answer: 0, why: "Planes hit in the engines didn't return, so they are missing from the sample. This is survivorship bias." },
          { id: "cb-5", type: "short", level: 2, q: "Estimates being pulled toward an initial number you were given is called ____.", answers: ["anchoring", "anchoring bias", "anchoring effect", "the anchoring effect"], why: "Even random anchors, such as a spin of a wheel, have been shown to shift people's numerical estimates." },
          { id: "cb-6", type: "explain", level: 3, q: "Name one technique that reduces confirmation bias in a decision, and describe exactly how you'd use it.", model: "Consider the opposite: before deciding, write down the strongest reasons you might be wrong and actively look for evidence that would disconfirm your view. Alternatively, appoint a devil's advocate, or decide in advance what evidence would change your mind.", checklist: ["Names a concrete technique", "Involves actively seeking disconfirming evidence", "Applies it to a specific decision or step"], why: "Bias is reduced by structure and process, not by intending to be fair." }
        ]
      },
      {
        id: "base-rates", stage: "s3", title: "Base rates and Bayesian thinking", summary: "How a positive test or striking clue should really change your belief.", prereqs: ["correlation-causation"], minutes: 20,
        lesson: lesson(
          "A surprising number of expert errors come from one habit: ignoring how common something was to begin with.",
          [
            "The **base rate** is how common something is before you consider new evidence. **Base-rate neglect** is the tendency to focus on the specific evidence (a positive test) and ignore the base rate.",
            "The fix is **natural frequencies** (Gigerenzer & Hoffrage, 1995): translate percentages into counts of people. It makes the reasoning almost mechanical.",
            "In words, Bayes' rule says: *new belief = old belief × how strongly the evidence favours the hypothesis*. Rare things stay fairly unlikely after one imperfect clue, and common things are likely even after weak evidence."
          ],
          { title: "The positive test", body: "A disease affects **1%** of people. A test detects **90%** of cases but also gives a positive to **9%** of healthy people. You test positive. What is the chance you're sick?\n\nImagine **1000 people**:\n- 10 are sick, and 9 of them test positive.\n- 990 are healthy, and about 89 of them (9%) test positive.\n- Total positives: 9 + 89 = **98**. Only 9 of them are really sick.\n\n**Chance ≈ 9 / 98 ≈ 9%**, not 90%." },
          ["Answering with the test's sensitivity (90%) when asked about the chance of disease.", "Forgetting the false positives among the large healthy group."],
          "Start with how common it is, then update. Counts of people beat percentages."
        ),
        items: [
          { id: "br-1", type: "mcq", level: 1, q: "What is a 'base rate'?", choices: ["How common something is in the population before considering new evidence", "A bank's interest rate", "A test's accuracy", "A baseline salary"], answer: 0, why: "The base rate is your prior: how likely something is before you look at the specific evidence." },
          { id: "br-2", type: "mcq", level: 2, q: "1% of people have a disease. The test detects 90% of cases and wrongly flags 9% of healthy people. Out of 1000 people, about how many test positive?", choices: ["About 98", "About 90", "About 10", "About 900"], answer: 0, why: "9 true positives (90% of 10 sick) plus about 89 false positives (9% of 990 healthy) is about 98." },
          { id: "br-3", type: "mcq", level: 3, q: "Same numbers: you test positive. What is the chance you actually have the disease?", choices: ["About 9%", "About 90%", "About 50%", "About 99%"], answer: 0, why: "Only about 9 of the 98 positives are truly sick: roughly 9%. The disease is rare, so false positives outnumber true ones." },
          { id: "br-4", type: "mcq", level: 2, q: "Why do many people overestimate the chance of disease after a positive test?", choices: ["They ignore the base rate (how rare the disease is)", "Tests are always wrong", "They cannot add", "Positive tests are meaningless"], answer: 0, why: "Vivid evidence (the positive result) overshadows the background rate, which is what drives the answer." },
          { id: "br-5", type: "short", level: 2, q: "Expressing risks as counts of people (such as '9 out of 98') rather than percentages is called using natural ____.", answers: ["frequencies", "frequency"], why: "Natural frequencies make Bayesian reasoning far easier for experts and laypeople alike." },
          { id: "br-6", type: "mcq", level: 3, q: "Suppose the disease were instead present in 10% of people, with the same test. A positive result would mean the chance of illness…", choices: ["Rises to about 53%", "Stays at 9%", "Falls below 9%", "Rises to 90%"], answer: 0, why: "Out of 1000: 100 sick, 90 test positive; 900 healthy, 81 test positive. 90 / 171 is about 53%. A higher base rate changes the answer a lot." }
        ]
      },
      {
        id: "statistics-claims", stage: "s3", title: "Reading statistical claims", summary: "Absolute vs relative risk, samples, averages and regression to the mean.", prereqs: ["correlation-causation"], minutes: 15,
        lesson: lesson(
          "Numbers don't lie, but they are often presented in ways that mislead.",
          [
            "**Relative vs absolute risk:** 'risk up 50%' sounds alarming. If it moves from 2 in 1000 to 3 in 1000, the **absolute** increase is 1 in 1000. Always ask: 50% of what?",
            "**Samples:** what matters is *who* is in the sample, more than how many. In 1936 the *Literary Digest* poll gathered about 2.4 million responses and still predicted the wrong presidential winner, because its sample (drawn from car and telephone owners and magazine subscribers) over-represented wealthier voters.",
            "**Averages:** a few extreme values drag the mean; the **median** is more typical for skewed data such as incomes. **Regression to the mean:** extreme results tend to be followed by more ordinary ones, so punishment after a terrible day and praise after a great one can appear to 'work' by chance.",
            "**Significance isn't importance:** a tiny effect can be 'statistically significant' in a huge sample. Ask about **effect size**, and whether the analysis was chosen after seeing the data (p-hacking)."
          ],
          { title: "Typical salary", body: "Five salaries: 30k, 32k, 35k, 38k, **400k**.\n\n- **Mean:** 535k / 5 = **107k**. No one in the group earns anything near that.\n- **Median:** the middle value, **35k**, which describes the typical person.\n\nA report quoting the mean here would be technically correct and quite misleading." },
          ["Quoting percentages without the underlying counts.", "Believing a large sample fixes a biased sample. It doesn't; it just makes you more precisely wrong."],
          "Ask: of what? from whom? compared with what? and how big is the effect?"
        ),
        items: [
          { id: "sc-1", type: "mcq", level: 1, q: "A headline says 'Risk up 50%!'. The risk moved from 2 in 1000 to 3 in 1000. The absolute increase is…", choices: ["1 in 1000 (0.1 percentage points)", "50 in 1000", "5 in 1000", "50 percentage points"], answer: 0, why: "Relative increase: 1/2 = 50%. Absolute increase: 3 - 2 = 1 per 1000. Both are true; only one is dramatic." },
          { id: "sc-2", type: "mcq", level: 2, q: "A 1936 poll with 2.4 million responses predicted the wrong presidential winner. What was the main flaw?", choices: ["A biased sample (selection bias), not a small one", "Too few responses", "Arithmetic errors", "Voters lied"], answer: 0, why: "Its sampling frame over-represented wealthier voters. A huge biased sample is still biased." },
          { id: "sc-3", type: "mcq", level: 2, q: "A manager praises a worker after an unusually bad week and performance improves the next week. The most likely statistical explanation is…", choices: ["Regression to the mean", "The praise worked", "Seasonality only", "Survivorship"], answer: 0, why: "Extreme results are partly luck, so the next result tends to be closer to the person's average whatever the manager did." },
          { id: "sc-4", type: "mcq", level: 2, q: "Salaries are 30k, 32k, 35k, 38k and 400k. Which figure best represents a typical salary?", choices: ["The median (35k)", "The mean (107k)", "Either is fine", "The maximum"], answer: 0, why: "One outlier drags the mean far above what anyone typical earns. The median resists outliers." },
          { id: "sc-5", type: "mcq", level: 3, q: "A result is 'statistically significant' (p < 0.05) in a huge sample. What else should you ask?", choices: ["Is the effect size large enough to matter?", "Nothing: significant means important", "Whether the p-value is exactly zero", "Whether the sample was too large to count"], answer: 0, why: "With enough data, trivial differences become significant. Significance tells you about noise, not importance." },
          { id: "sc-6", type: "explain", level: 3, q: "A news story says 'Crime doubled in our town!' Which questions about the numbers would you ask?", model: "Doubled from what to what (the absolute numbers; 2 to 4 is very different from 200 to 400), over what time period, and how crime is defined and recorded. Did the population change, so should we look at a rate per 100,000? How does it compare with similar towns and with longer-term trends, and was the window chosen to look dramatic?", checklist: ["Asks for the absolute numbers or baseline", "Asks about rates versus counts or population change", "Asks about time window, definitions or comparisons"], why: "Almost every misleading statistic fails at least one of these checks." }
        ]
      },
      {
        id: "decision-making", stage: "s4", title: "Deciding under uncertainty", summary: "Expected value, the outside view, premortems and judging decisions fairly.", prereqs: ["cognitive-biases", "base-rates"], minutes: 20,
        lesson: lesson(
          "Good decisions can't guarantee good outcomes, but good processes win over time.",
          [
            "**Expected value** weighs each outcome by its probability: a bet paying 100 with probability 0.2 has an expected value of 20. It is a starting point; also consider risk of ruin, reversibility and what you'd lose by *not* choosing (**opportunity cost**).",
            "**The planning fallacy** (Kahneman & Tversky): we underestimate how long things take. The cure is the **outside view**: look at how long *similar* projects actually took (the *reference class*) instead of relying on your own optimistic plan (Kahneman & Lovallo, 1993).",
            "A **premortem** (Klein, 2007): before starting, imagine the project has failed spectacularly and write down why. It surfaces risks people were reluctant to voice.",
            "Judge a decision by **its quality at the time, not just the outcome**. A sensible bet can lose, and a reckless one can win. A **decision journal** (what you knew, what you expected, your probabilities) makes later review honest."
          ],
          { title: "Taking a new job", body: "1. **Options & costs:** the new job, staying, or a third option. Include the opportunity cost.\n2. **Outside view:** among people who made similar moves, how often did it work out? Don't rely only on how great the pitch sounded.\n3. **Premortem:** 'It's a year later and I regret it. Why?' (management, commute, culture, the role differing from the description). Check each.\n4. **Journal:** record your reasoning and probabilities now. Review in six months, judging process and outcome separately." },
          ["Judging decisions only by results ('resulting').", "Treating your project as unique and ignoring how similar ones went."],
          "Use the outside view, imagine the failure first, and judge the process, not just the result."
        ),
        items: [
          { id: "dm-1", type: "mcq", level: 1, q: "A bet pays 100 with probability 0.2 and nothing otherwise. Its expected value is…", choices: ["20", "100", "0.2", "80"], answer: 0, why: "0.2 × 100 + 0.8 × 0 = 20." },
          { id: "dm-2", type: "mcq", level: 2, q: "A premortem asks you to…", choices: ["Imagine the project has already failed and list why, before starting", "Review a project after it failed", "Ignore possible risks", "Predict the profit"], answer: 0, why: "Prospective hindsight makes it easier and safer to voice risks early." },
          { id: "dm-3", type: "mcq", level: 2, q: "Why use the 'outside view' when estimating a project's duration?", choices: ["It uses how long similar past projects took instead of optimistic specifics", "It's quicker", "It impresses others", "It's required by law"], answer: 0, why: "Reference-class data is a better antidote to the planning fallacy than detailed but hopeful plans." },
          { id: "dm-4", type: "mcq", level: 3, q: "You made a careful, well-reasoned decision with the available information, and it turned out badly because of bad luck. What is the right conclusion?", choices: ["Good decision, bad outcome. Don't judge decisions by outcomes alone", "It was a bad decision", "You should never decide again", "Hindsight proves you were wrong"], answer: 0, why: "Outcomes mix decision quality with luck. Review the process and what you knew at the time." },
          { id: "dm-5", type: "short", level: 2, q: "The value of the best alternative you give up when you choose something is its ____ cost.", answers: ["opportunity"], why: "Every choice has an opportunity cost, the next-best use of the same time or money." },
          { id: "dm-6", type: "explain", level: 3, q: "Describe how you would use a premortem and a decision journal for a major personal decision, such as changing jobs.", model: "Before deciding, run a premortem: imagine it is a year later and the move failed, list the reasons and decide how to check or mitigate each. Write a decision journal entry with the options, my reasoning, the key assumptions and my probabilities. Later, review it to separate what was luck from what was judgement and learn for the next decision.", checklist: ["Premortem: imagine failure, list causes, mitigate", "Journal: record reasoning and probabilities beforehand", "Review later, separating luck from judgement"], why: "These two habits are cheap and work in business, health and personal choices alike." }
        ]
      },
      {
        id: "calibration-forecasting", stage: "s4", title: "Calibrated forecasting", summary: "Put numbers on beliefs, score them and update in small steps.", prereqs: ["decision-making"], minutes: 20,
        lesson: lesson(
          "Being able to say how sure you are, and being right about it, is the ultimate test of clear thinking.",
          [
            "Replace vague words with probabilities. 'Likely' means different things to different people (from about 60% to 90%), which makes forecasts unscoreable and misleading. A forecaster is **calibrated** if, among all events she calls '70%', about 70% happen.",
            "The **Brier score** is the squared difference between your forecast probability and the outcome (1 if it happened, 0 if not), averaged over forecasts. Lower is better. Always forecasting 50% gives 0.25. Forecasting 0.8 for something that happens scores (0.8 - 1)² = 0.04.",
            "Tetlock's research on expert judgement (2005) found that average experts forecast barely better than chance, while 'superforecasters' (Tetlock & Gardner, 2015) share habits: they **start from base rates**, **break questions into parts**, **update in small steps** as evidence arrives, seek out dissenting views and keep score.",
            "Updating means moving proportionally to the strength of evidence: weak evidence, small move; strong evidence, big move. Jumping from 60% to 5% on a hint, or ignoring clear evidence, are both calibration errors."
          ],
          { title: "Scoring three forecasts", body: "| Forecast | Prob. | Outcome | Squared error |\n|---|---|---|---|\n| It rains Saturday | 0.8 | rained (1) | (0.8 - 1)² = 0.04 |\n| Team A wins | 0.9 | lost (0) | (0.9 - 0)² = 0.81 |\n| Project ships | 0.6 | shipped (1) | (0.6 - 1)² = 0.16 |\n\nBrier score = (0.04 + 0.81 + 0.16) / 3 ≈ **0.34**. The 0.9 miss is the lesson: ask why you were so sure." },
          ["Vague wording that can't be proven wrong.", "Only recording hits and forgetting the misses."],
          "Give probabilities, keep score, and let the record teach you."
        ),
        items: [
          { id: "cf-1", type: "mcq", level: 1, q: "A forecaster says '70%' about many different events. If she is well calibrated, about how many of them happen?", choices: ["About 70%", "All of them", "About 30%", "Half"], answer: 0, why: "Calibration means stated probabilities match long-run frequencies." },
          { id: "cf-2", type: "mcq", level: 2, q: "You forecast 0.8 for an event, and it happens. What is its squared error in the Brier score?", choices: ["0.04", "0.64", "0.2", "0.8"], answer: 0, why: "(0.8 - 1)² = 0.2² = 0.04." },
          { id: "cf-3", type: "short", level: 2, q: "Always forecasting 50% on yes/no events gives a Brier score of ____.", answers: ["0.25", ".25"], why: "(0.5 - 1)² and (0.5 - 0)² both equal 0.25, so a 50% forecast is the baseline to beat." },
          { id: "cf-4", type: "mcq", level: 2, q: "Which describes how 'superforecasters' typically work?", choices: ["Start from base rates, break problems into parts and update in small steps as evidence arrives", "Trust gut certainty", "Never change their minds", "Avoid numbers"], answer: 0, why: "Their edge is process: outside view first, careful decomposition, frequent small updates and keeping score." },
          { id: "cf-5", type: "mcq", level: 3, q: "You estimate 60% that a project ships on time. New evidence only weakly suggests a delay. The best update is…", choices: ["A modest drop, for example to 55%", "A jump to 5%", "Staying at 60% regardless", "A jump to 100%"], answer: 0, why: "Weak evidence warrants a small move. Overreacting and underreacting are both miscalibration." },
          { id: "cf-6", type: "explain", level: 3, q: "Why is saying 'it's likely' worse than saying 'about 75%'?", model: "Verbal terms mean different probabilities to different people (likely could be 60% or 90%), so listeners are misled and the forecaster can't be shown wrong or right. Numbers force precision and can be scored against outcomes, so you can learn and improve your calibration over time.", checklist: ["Words are ambiguous across people", "Numbers can be scored and checked against outcomes", "Scoring enables learning and calibration"], why: "If you can't be wrong, you can't learn. Numbers make you accountable to reality." }
        ]
      }
    ],
    projects: [
      {
        id: "proj-hunt", stage: "s2", title: "Fallacy and bias hunt",
        brief: "Over one week, collect **five real claims or arguments** from news, social media or conversation. For each one:\n\n1. Restate the argument as premises and a conclusion.\n2. Name any fallacy or bias at work (or say it's sound).\n3. **Steelman** it: write the strongest version of the claim.\n4. State what evidence would actually settle it.",
        deliverable: "A short document with the five claims and your analysis of each.",
        requires: ["informal-fallacies", "correlation-causation"],
        rubric: ["Five distinct, real claims with sources noted", "Each is laid out as premises and a conclusion", "At least one claim is a causal claim, analysed for confounders or reverse causation", "Each has a steelmanned version", "Each names evidence that would change your mind"]
      },
      {
        id: "proj-forecast", stage: "s4", title: "Capstone: a forecasting journal",
        brief: "Make **20 probabilistic predictions** about verifiable events that resolve within four weeks (sports results, weather, prices, local events, whether a project will finish on time).\n\nFor each prediction record: the question (unambiguous, with a deadline), your probability, the base rate you started from, your reasoning and, after it resolves, the outcome.\n\nThen compute your **Brier score** and a simple calibration table (what happened among your 60-70% calls, your 80-90% calls and so on).",
        deliverable: "The journal, your Brier score, a calibration table, and a half-page reflection on what to change.",
        requires: ["calibration-forecasting", "base-rates", "decision-making"],
        rubric: ["20 well-defined questions with deadlines, written before the outcomes were known", "Each has a numeric probability and a base rate considered", "At least two predictions were updated as new evidence arrived, with the reasoning recorded", "Brier score computed correctly", "Calibration table by probability band", "Reflection identifies specific biases or habits to fix"]
      }
    ],
    sources: [
      { title: "Thinking, Fast and Slow", author: "Daniel Kahneman", year: 2011 },
      { title: "Judgment under uncertainty: heuristics and biases", author: "A. Tversky & D. Kahneman, Science", year: 1974 },
      { title: "How to improve Bayesian reasoning without instruction: frequency formats", author: "G. Gigerenzer & U. Hoffrage, Psychological Review", year: 1995 },
      { title: "Expert Political Judgment", author: "Philip Tetlock", year: 2005 },
      { title: "Superforecasting", author: "P. Tetlock & D. Gardner", year: 2015 },
      { title: "Performing a project premortem", author: "Gary Klein, Harvard Business Review", year: 2007 },
      { title: "Timid choices and bold forecasts: a cognitive perspective on risk taking", author: "D. Kahneman & D. Lovallo, Management Science", year: 1993 },
      { title: "Lateral reading and the nature of expertise", author: "S. Wineburg & S. McGrew, Teachers College Record", year: 2019 },
      { title: "Sex bias in graduate admissions: data from Berkeley", author: "P. Bickel, E. Hammel & J. O'Connell, Science", year: 1975 },
      { title: "Why most published research findings are false", author: "J. Ioannidis, PLoS Medicine", year: 2005 },
      { title: "How to Lie with Statistics", author: "Darrell Huff", year: 1954 }
    ]
  });
})(typeof window !== "undefined" ? window : globalThis);
