import { R } from './refs.mjs';

// Design guides added in the second batch.
export const extraFamilies = [
  { id: 'mixed', name: 'Mixed methods', title: 'You combine numbers and words', blurb: 'A quantitative and a qualitative part, planned so that each answers what the other cannot.' },
  { id: 'economic', name: 'Health economics', title: 'Is it worth what it costs?', blurb: 'Studies that weigh the costs of care against its health effects, to help decide how to spend limited budgets.' },
];

export const extraDesigns = [
  {
    slug: 'umbrella-review', abbr: 'UR', name: 'Umbrella review (overview of reviews)', family: 'secondary',
    short: 'Bring together several systematic reviews',
    summary: 'A review of systematic reviews. It gathers, appraises and summarizes existing reviews on a broad question instead of searching for primary studies.',
    lede: 'An umbrella review, also called an overview of reviews, collects the systematic reviews that already exist on a topic and summarizes what they found. Use it when many reviews already cover parts of a broad question.',
    facts: [
      { k: 'Answers', v: 'What do all the existing reviews say, and do they agree?' },
      { k: 'Data source', v: 'Published systematic reviews' },
      { k: 'Reporting', v: 'PRIOR (overviews of reviews)' },
      { k: 'Appraisal of included reviews', v: 'AMSTAR 2 or ROBIS' },
    ],
    how: [
      'You follow the same disciplined path as a [systematic review](@design:systematic-review): a protocol, a documented search, screening in pairs, extraction and appraisal. The difference is the unit of analysis. Each included item is a systematic review, not a single study.',
      'The main extra problem is overlap. Several reviews often include the same primary studies, so counting their results separately makes the evidence look stronger than it is. A good umbrella review shows how much the reviews overlap and handles it openly.',
    ],
    keySteps: [
      { t: 'Check that enough reviews exist.', d: 'If there are only one or two reviews, an update of the best one, or a new systematic review, may be more useful.' },
      { t: 'Write and register a protocol.', d: 'PROSPERO accepts overviews of reviews. See [protocol and registration](@sr:protocol).' },
      { t: 'Search for reviews, not trials.', d: 'Add a filter for systematic reviews and search the Cochrane Database of Systematic Reviews. See [the search strategy](@sr:search).' },
      { t: 'Map the overlap.', d: 'Build a table with reviews as columns and primary studies as rows, so readers can see which studies appear in more than one review.' },
      { t: 'Appraise each review.', d: 'Use AMSTAR 2 or ROBIS. Where the reviews report it, carry over their risk of bias judgments for the primary studies.' },
      { t: 'Summarize and say where reviews disagree.', d: 'Explain differences by the reviews\' questions, dates, included studies or methods. See [interpretation](@journey:interpretation).' },
    ],
    strengths: ['Gives a fast, high-level picture of a broad field.', 'Uses work that has already been done.', 'Shows where reviews conflict and why.', 'Useful for guideline groups and for choosing a research gap.'],
    limitations: ['Only as current as the newest review it includes.', 'Overlap between reviews can double count studies.', 'Reviews may use different outcomes or definitions, which makes comparison hard.', 'Cannot fix problems inside the reviews it includes.'],
    biases: [
      { t: 'Double counting', d: 'The same trial counted in several reviews inflates the evidence. Map overlap and avoid pooling reviews that share studies.' },
      { t: 'Out-of-date evidence', d: 'Recent primary studies may not be in any review yet. Note each review\'s search date.' },
      { t: 'Weak reviews', d: 'Low-quality reviews can dominate the count. Appraise each one and give more weight to the stronger reviews.' },
    ],
    insights: [
      { t: 'More reviews do not mean more evidence.', d: 'Five reviews built on the same ten trials hold ten trials of evidence, not fifty.' },
      { t: 'Disagreement between reviews is a finding.', d: 'Explaining why reviews differ is often the most useful part of an umbrella review.' },
    ],
    tips: ['Record each review\'s search date and number of included studies in your extraction form.', 'Decide in the protocol what you will do when reviews overlap, before you see the results.', 'Report with the PRIOR checklist.'],
    pitfalls: ['Adding up results across reviews that share studies.', 'Skipping the appraisal of the included reviews.', 'Choosing an umbrella review when only one or two reviews exist.'],
    refs: [R.aromataris, R.prior, R.amstar2, R.robis, R.cochrane],
  },
  {
    slug: 'ecological', abbr: 'EC', name: 'Ecological study', family: 'analytic',
    short: 'Compare groups or places, not individuals',
    summary: 'Uses data on groups, such as countries, regions or years, to look for links between an exposure and an outcome at the population level.',
    lede: 'In an ecological study the unit of analysis is a group, not a person. You might compare smoking rates and lung cancer rates across countries, or vaccination coverage and disease rates across years.',
    facts: [
      { k: 'Answers', v: 'Do groups with more of an exposure have more of an outcome?' },
      { k: 'Data source', v: 'Routine data: registries, surveys, national statistics' },
      { k: 'Reporting', v: 'STROBE items, adapted' },
      { k: 'Main risk', v: 'Ecological fallacy' },
    ],
    how: [
      'You collect summary measures for each group, such as the average exposure and the rate of disease, and look at how they vary together across places or over time. Analyses range from simple correlations to regression models that adjust for other group-level factors.',
      'Because you never see which individuals were exposed and which became ill, a link between groups does not show a link within people. This is the ecological fallacy, described by Robinson in 1950.',
    ],
    keySteps: [
      { t: 'Choose the unit and say why.', d: 'Countries, districts, hospitals or years. Smaller units give more points but noisier data.' },
      { t: 'Find comparable data for every unit.', d: 'Check that definitions and collection methods match across places and years. See [data gathering](@journey:data-gathering).' },
      { t: 'Plan for group-level confounders.', d: 'Income, age structure and access to care often differ between places. Collect them too.' },
      { t: 'Analyze with methods that fit grouped data.', d: 'Ask a statistician about weighting by population size and about trends over time. See [data analysis](@journey:data-analysis).' },
      { t: 'Word your conclusions at the group level.', d: 'Write "regions with higher X had higher Y", not "people exposed to X develop Y". See [interpretation](@journey:interpretation).' },
    ],
    strengths: ['Quick and cheap, often using public data.', 'Can study exposures that only vary between groups, such as laws, policies or air quality.', 'Good for generating hypotheses and tracking trends.', 'Feasible for students with no access to patients.'],
    limitations: ['Cannot show that the exposure and outcome occur in the same people.', 'Confounding by group-level factors is common and hard to remove.', 'Routine data may be coded differently across places and years.'],
    biases: [
      { t: 'Ecological fallacy', d: 'Assuming that a link between groups holds for individuals. Keep conclusions at the group level.' },
      { t: 'Confounding', d: 'Places differ in many ways at once. Adjust for measured group factors and say which you could not measure.' },
      { t: 'Measurement differences', d: 'Changes in coding or diagnosis over time can create false trends. Check for changes in definitions.' },
    ],
    insights: [
      { t: 'Ecological studies fit questions about places and policies.', d: 'When the exposure is a law, a tax or a city\'s air, the group is the natural unit. There the design is a strength, not a shortcut.' },
      { t: 'A strong group-level link is a reason for a better study.', d: 'Use the finding to argue for a [cohort](@design:cohort) or [case-control](@design:case-control) study, not as the final answer.' },
    ],
    tips: ['Plot the data before modeling. One unusual country can drive a correlation.', 'Cite each data source with its version and download date.', 'Use STROBE items for the parts that apply and explain the rest.'],
    pitfalls: ['Writing conclusions about individuals.', 'Mixing data sources with different definitions without saying so.', 'Ignoring that units are not independent, such as neighboring regions or consecutive years.'],
    refs: [R.morgenstern, R.robinson, R.strobe],
  },
  {
    slug: 'mixed-methods', abbr: 'MM', name: 'Mixed methods study', family: 'mixed',
    short: 'Combine a survey or trial with interviews',
    summary: 'Collects and integrates quantitative and qualitative data in one study, so that numbers show what happens and words explain why.',
    lede: 'A mixed methods study has a quantitative part and a qualitative part, and it brings them together on purpose. The integration is what makes it mixed methods, not just two studies in one paper.',
    facts: [
      { k: 'Answers', v: 'What happens, and why or how does it happen?' },
      { k: 'Common designs', v: 'Convergent, explanatory sequential, exploratory sequential' },
      { k: 'Reporting', v: 'GRAMMS' },
      { k: 'Appraisal', v: 'Mixed Methods Appraisal Tool (MMAT)' },
    ],
    how: [
      'In a **convergent** design you collect both kinds of data at the same time and compare them. In an **explanatory sequential** design a survey or trial comes first, and interviews then explain its results. In an **exploratory sequential** design interviews come first and shape a questionnaire or intervention that you then test.',
      'Integration can happen when you sample (choosing interviewees from survey respondents), when you collect data (using findings from one part to build the other), or when you analyze and report (a joint display table that sets the two sets of findings side by side).',
    ],
    keySteps: [
      { t: 'Say why you need both kinds of data.', d: 'Name what the numbers cannot tell you and what the interviews cannot tell you. See [the research question](@journey:research-question).' },
      { t: 'Choose the design and the order.', d: 'Convergent, explanatory sequential or exploratory sequential. Draw a simple diagram of the steps in your protocol.' },
      { t: 'Plan each part to its own standard.', d: 'Sample size for the quantitative part; sampling and saturation for the qualitative part. See [sampling](@journey:sampling) and the [qualitative guide](@design:qualitative).' },
      { t: 'Plan where the parts will meet.', d: 'Decide in advance how one part will inform the other and how you will show the combined findings.' },
      { t: 'Report the integration, not just the parts.', d: 'A joint display table helps readers see where the findings agree, add to each other or conflict.' },
    ],
    strengths: ['Answers both "how much" and "why" questions.', 'Interviews can explain surprising numbers.', 'Builds better questionnaires and interventions when interviews come first.'],
    limitations: ['Needs skills in both kinds of research, or a team that has them.', 'Takes more time and resources than a single method.', 'Reports can become long; journals with word limits may need two linked papers.'],
    biases: [
      { t: 'Weak integration', d: 'Two parallel studies presented side by side. Plan the meeting points in the protocol.' },
      { t: 'Biases of each part', d: 'Each part keeps the biases of its own design. Appraise each part on its own terms as well as the whole.' },
    ],
    insights: [
      { t: 'Disagreement between the parts is useful.', d: 'When the survey and the interviews point in different directions, explaining why is often the main finding.' },
      { t: 'The order is a choice about purpose.', d: 'Numbers first to explain them; words first to build something you will measure.' },
    ],
    tips: ['Include someone with qualitative experience in the team from the start.', 'Ask survey respondents at the end whether they agree to an interview, if your ethics approval covers it.', 'Use the GRAMMS items when you write up.'],
    pitfalls: ['Adding a few open-ended survey questions and calling the study mixed methods.', 'Never connecting the two parts.', 'Underpowering the quantitative part or rushing the qualitative analysis.'],
    refs: [R.fetters, R.gramms, R.mmat, R.coreq],
  },
  {
    slug: 'economic-evaluation', abbr: 'HE', name: 'Health economic evaluation', family: 'economic',
    short: 'Compare costs and health effects',
    summary: 'Compares two or more options in terms of both their costs and their health consequences, for example as a cost per quality-adjusted life year gained.',
    lede: 'A health economic evaluation asks whether an option gives good value compared with the alternative. It sets the extra cost of one choice against the extra health it brings.',
    facts: [
      { k: 'Answers', v: 'Is the extra benefit worth the extra cost?' },
      { k: 'Common types', v: 'Cost-effectiveness, cost-utility, cost-benefit, cost-minimization' },
      { k: 'Reporting', v: 'CHEERS 2022' },
      { k: 'Key result', v: 'Incremental cost-effectiveness ratio (ICER)' },
    ],
    how: [
      'You compare at least two options, such as a new treatment and usual care. You measure or model the costs and the health effects of each, then calculate the difference in costs divided by the difference in effects. That ratio is the ICER.',
      'Economic evaluations can sit alongside a [randomized trial](@design:rct), using its patients, or use a decision model that combines evidence from many sources. Because many inputs are uncertain, sensitivity analysis is a core part of the method, not an extra.',
    ],
    keySteps: [
      { t: 'Define the perspective.', d: 'Health system, payer or society. It decides which costs count.' },
      { t: 'Choose the comparator and the time horizon.', d: 'Compare with what is really done now, over a period long enough to capture the main costs and effects.' },
      { t: 'Measure costs and outcomes.', d: 'Outcomes may be natural units (cases detected) or quality-adjusted life years (QALYs).' },
      { t: 'Calculate the incremental results.', d: 'Report costs and effects for each option, the differences, and the ICER.' },
      { t: 'Test the uncertainty.', d: 'Change the key inputs and show how the conclusion changes. Ask a health economist to review the model.' },
    ],
    strengths: ['Answers the question that decision makers ask.', 'Makes trade-offs between cost and benefit explicit.', 'Models can combine the best evidence from several sources.'],
    limitations: ['Results depend heavily on assumptions and local prices.', 'Results from one country may not apply to another.', 'Needs specialist skills, especially for decision models.'],
    biases: [
      { t: 'Biased inputs', d: 'An effect size taken from a single favorable study can drive the whole result. Base inputs on systematic reviews where possible.' },
      { t: 'Wrong comparator', d: 'Comparing with an option nobody uses makes the new option look better. Compare with current practice.' },
      { t: 'Funding influence', d: 'Analyses funded by manufacturers more often favor the product. Declare funding and share the model.' },
    ],
    insights: [
      { t: 'Cheaper is not the question; value is.', d: 'An option can cost more and still be good value if the extra health it brings is worth the extra cost.' },
      { t: 'The sensitivity analysis is the real result.', d: 'A conclusion that flips when one input changes slightly is not a firm conclusion.' },
    ],
    tips: ['Use the CHEERS 2022 checklist from the planning stage.', 'Give prices with their year and currency, and say how you adjusted them.', 'Plan the economic part with a health economist before a trial starts, so the needed cost data are collected.'],
    pitfalls: ['Reporting average cost per patient instead of the incremental ratio.', 'Leaving out the sensitivity analysis.', 'Using a time horizon too short to capture long-term costs and benefits.'],
    refs: [R.cheers, R.sanders, R.drummond],
  },
];
