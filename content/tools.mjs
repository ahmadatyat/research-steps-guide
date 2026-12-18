import { R } from './refs.mjs';

// Interactive tools. Each runs in the browser only (assets/tools.js).
export const tools = [
  {
    slug: 'sample-size', abbr: 'N', name: 'Sample size calculator',
    short: 'Two-group trials (binary or continuous outcome) and single proportions for surveys.',
    lede: 'Get a first estimate of how many participants you need. Use it to plan and to talk to your statistician, not to replace them.',
    steps: ['journey/sampling', 'designs/rct', 'designs/cross-sectional', 'designs/quasi-experimental'],
    notes: [
      'The two-group calculators use the open-source formulas from Sealed Envelope (MIT licence), copied unchanged into this site. They give the number per group for a 1:1 trial with a normal approximation.',
      'The single proportion calculator uses the standard formula n = z²·p(1 − p) / d², with an optional finite population correction (Cochran, 1977).',
      'Base your expected values on published studies or a pilot, and write down where each number came from. Reviewers and ethics committees ask.',
      'These formulas do not cover cluster designs, more than two groups, survival outcomes, or regression models. For those, ask a statistician or use dedicated software.',
    ],
    refs: [R.sealedEnvelope, R.cochranSampling, R.hulley],
  },
  {
    slug: 'prisma-flow', abbr: 'PF', name: 'PRISMA 2020 flow diagram',
    short: 'Type your numbers and download a PRISMA 2020 flow diagram as an SVG image.',
    lede: 'Fill in the counts from your search and screening. The diagram updates as you type, checks that the numbers add up, and downloads as an image you can put in your manuscript.',
    steps: ['systematic-review/screening', 'systematic-review/reporting', 'designs/systematic-review', 'designs/scoping-review'],
    notes: [
      'This follows the PRISMA 2020 flow diagram for new systematic reviews that searched databases, registers and, optionally, other sources (Page et al., 2021).',
      'The idea comes from the PRISMA2020 R package and Shiny app (Haddaway et al., 2022, MIT licence). This tool is a smaller, separate version written for this site, so use theirs if you need an updated review or interactive diagram.',
      'Keep a screening log from the start, so the numbers come from your records and not from memory.',
    ],
    refs: [R.prisma2020, R.prisma2020app],
  },
  {
    slug: 'pico', abbr: 'Q', name: 'PICO question builder',
    short: 'Turn an idea into a structured PICO, PECO or PCC question and a search skeleton.',
    lede: 'Fill in each part of your question. You get a one-sentence question, a table you can paste into your protocol, and a first draft of the free-text search.',
    steps: ['journey/research-question', 'journey/literature-review', 'systematic-review/question', 'systematic-review/search'],
    notes: [
      'Separate synonyms with commas. Each part becomes a block of terms joined with OR, and the blocks are joined with AND.',
      'The skeleton uses free-text words only. Add subject headings such as MeSH, and test the search with a librarian, before you use it for a review.',
      'By default the outcome is left out of the search, because outcomes are often not described in titles and abstracts. The Cochrane Handbook gives the same advice.',
      'The idea comes from the open-source PICO Question Builder by INRA.AI (MIT licence). This version is written for this site, works without AI and keeps your text in your browser.',
    ],
    refs: [R.cochrane, R.mesh, R.inraPico],
  },
  {
    slug: 'risk-of-bias', abbr: 'RB', name: 'Risk-of-bias traffic-light chart',
    short: 'Enter RoB 2 or ROBINS-I (2016 version) judgements and download a traffic-light chart.',
    lede: 'Record your judgements for each study and domain. You get a traffic-light chart to download and a summary of each domain across studies.',
    steps: ['systematic-review/risk-of-bias', 'designs/systematic-review'],
    notes: [
      'Make the judgements with the full tool and its signalling questions first. This chart only presents them.',
      'The non-randomised chart uses the domain names of ROBINS-I (2016 version). The current tool is ROBINS-I version 2, released in 2025. If you used version 2, check its domain names before you label the chart.',
      'Overall: if you leave it on automatic, the chart shows the worst domain judgement. RoB 2 also lets reviewers judge a study high risk when several domains have some concerns, so set the overall judgement yourself when that applies.',
      'Each judgement has a symbol as well as a colour, so the chart still reads in black and white and for colour-blind readers.',
      'The idea comes from robvis (McGuinness and Higgins, MIT licence). This is a smaller, separate version written for this site.',
    ],
    refs: [R.rob2, R.robinsI, R.robinsI2, R.robvis],
  },
  {
    slug: 'literature-search', abbr: '⌕', name: 'Literature search',
    net: true,
    short: 'Search PubMed, Europe PMC and OpenAlex at once, save what you want and export it for Zotero or Rayyan.',
    lede: 'Type your search once. You get PubMed, Europe PMC and OpenAlex results side by side with duplicates merged, one-tap links to run the same search in Google Scholar and other databases, and a saved list you can export.',
    steps: ['journey/literature-review', 'systematic-review/search', 'designs/systematic-review', 'designs/scoping-review', 'designs/umbrella-review'],
    notes: [
      'Your search words go straight from your browser to PubMed (the US National Library of Medicine), Europe PMC and OpenAlex when you press Search. Nothing goes to researchsteps., and your saved list stays in this browser.',
      'Each source shows its first 20 records, ranked by its own relevance order. For a full search, open it in each database and record the date, the exact string and the number of hits, as PRISMA-S asks.',
      'Google Scholar, the Cochrane Library, ClinicalTrials.gov and Epistemonikos do not let other websites show their results, so they open in a new tab with the same words. Google Scholar alone is not enough for a systematic review: its results cannot be repeated exactly and its search box is limited.',
      'The article type filter uses PubMed publication types. Europe PMC and OpenAlex show every type, so check each record before you include it.',
      'Duplicates are merged by DOI, then PubMed ID, then title. A systematic review still needs a proper duplicate removal step in your reference manager.',
    ],
    refs: [R.prismaS, R.bramer, R.gusenbauer, R.eutils, R.europePmc, R.openAlex],
  },
  {
    slug: 'two-by-two', abbr: '2×2', name: '2×2 table calculator',
    short: 'Sensitivity, specificity, risk ratio, odds ratio, NNT and agreement between two reviewers (kappa) from four counts, with 95% confidence intervals.',
    lede: 'Type the four counts from your table. Pick what kind of study it is, and you get the measures that design can give, each with a 95% confidence interval and a sentence on what it means.',
    steps: ['designs/diagnostic-accuracy', 'designs/cohort', 'designs/case-control', 'designs/rct', 'journey/data-analysis', 'systematic-review/screening'],
    notes: [
      'Proportions (sensitivity, specificity, predictive values, risks) use the Wilson score interval, which behaves well near 0% and 100%.',
      'Risk ratios, odds ratios and likelihood ratios use the usual log method. If any cell is zero, 0.5 is added to every cell for those ratios, and the result says so.',
      'A case-control study cannot give risks, risk ratios or NNT, because the researchers chose how many cases and controls to take. The tool shows only the odds ratio for that design.',
      'Predictive values depend on how common the disease is. In a case-control style diagnostic study they are wrong unless you enter the real prevalence, which the tool lets you do.',
      'These are crude (unadjusted) measures. Confounding needs a regression model, which this tool does not do.',
      'Agreement mode gives Cohen\'s kappa for two reviewers making the same yes or no decision, such as screening. Its confidence interval uses Cohen\'s large-sample standard error, so treat it as approximate below about 50 decisions. The labels (slight, fair, moderate, substantial, almost perfect) are Landis and Koch\'s rule of thumb.',
    ],
    refs: [R.altmanCI, R.wilson, R.simel, R.altmanNNT, R.cohenKappa, R.landisKoch],
  },
  {
    slug: 'overlap', abbr: '∩', name: 'Review overlap (CCA) calculator',
    short: 'How much the systematic reviews in an umbrella review repeat the same primary studies.',
    lede: 'Type how many reviews you have, how many different primary studies they include, and how many inclusions in all. You get the corrected covered area and what it means for your umbrella review.',
    steps: ['designs/umbrella-review'],
    notes: [
      'Build the citation matrix first: one row per primary study, one column per review, a mark where a review includes a study. r is the number of rows, c the number of columns, N the number of marks.',
      'High overlap means the same trials are counted again and again. Do not add up results across reviews; pick one review per outcome (for example the most recent or the highest quality) and say why.',
      'The CCA is one number for the whole set. Overlap can differ by outcome or by pair of reviews, so report the matrix too.',
    ],
    refs: [R.pieper2014],
  },
  {
    slug: 'cost-effect', abbr: '$', name: 'Cost-effectiveness calculator',
    short: 'Incremental cost, incremental effect, the ICER, dominance and net monetary benefit at your threshold.',
    lede: 'Type the mean cost and mean effect per patient for the new option and its comparator. You get the incremental results, which quadrant you are in, and whether the new option is worth it at the threshold you choose.',
    steps: ['designs/economic-evaluation'],
    notes: [
      'Use mean costs and effects per patient from the same population and time horizon, discounted the same way. The tool does not discount for you.',
      'An ICER is only meaningful when the new option costs more and does more (or costs less and does less). When one option is cheaper and better, it dominates, and the tool says so instead of giving a ratio.',
      'Net monetary benefit = threshold × incremental effect − incremental cost. Above zero means the new option is worth it at that threshold. Unlike the ICER, it never flips sign in a confusing way.',
      'This is a point estimate. Real evaluations test uncertainty with one-way and probabilistic sensitivity analyses; the "cost change" row gives a first one-way check only.',
    ],
    refs: [R.drummond, R.cheers, R.stinnett],
  },
  {
    slug: 'timeline', abbr: 'TL', name: 'Research timeline planner',
    short: 'Spread your steps between a start date and a deadline and get a dated plan you can copy.',
    lede: 'Pick the pathway, your start date and your deadline. The planner gives each step a share of the time, with the long steps (ethics, data gathering, peer review) getting more. Change any step\'s weeks to fit your project.',
    steps: ['journey/protocol', 'journey/research-question', 'systematic-review/protocol'],
    notes: [
      'The starting shares are rough guides for a student project, not rules. Ask your ethics committee how long their review takes, because that is often the slowest step.',
      'Peer review and journal decisions are outside your control. Leave room for a second round of revisions.',
      'Steps overlap in real projects: you often write the methods while data comes in. Treat the dates as checkpoints, not walls.',
      'The plan is saved in this browser only. Copy it into your protocol or a shared document so the team can see it.',
    ],
    refs: [],
  },
];

// Projects found on GitHub and what this site did with them.
export const credits = [
  { name: 'sample_size_calculators.js', by: 'Sealed Envelope Ltd', url: 'https://github.com/SealedEnvelope/sample_size_calculators.js', license: 'MIT', use: 'Code reused. The file is copied unchanged into assets/vendor with its copyright and licence notice, and powers the two-group sample size calculator.' },
  { name: 'PRISMA2020', by: 'Neal Haddaway and contributors', url: 'https://github.com/prisma-flowdiagram/PRISMA2020', license: 'MIT', use: 'Idea only. The PRISMA 2020 flow diagram tool here is new code that follows the published PRISMA 2020 template.' },
  { name: 'robvis', by: 'Luke McGuinness and contributors', url: 'https://github.com/mcguinlu/robvis', license: 'MIT', use: 'Idea only. The traffic-light chart here is new code. Domain names follow RoB 2 and ROBINS-I (2016 version).' },
  { name: 'pico-question-builder', by: 'INRA.AI (Taman Labs LLC)', url: 'https://github.com/inra-ai/pico-question-builder', license: 'MIT', use: 'Idea only. The PICO builder here is new code without AI.' },
  { name: 'statistical-decision-tree', by: 'Valentin Schwind', url: 'https://github.com/valentin-schwind/statistical-decision-tree', license: 'GPL-3.0', use: 'Not used. Its licence would require this whole site to use the GPL, so nothing was copied.' },
  { name: 'flowdoc', by: 'Hsieh-Ting Lin', url: 'https://github.com/htlin222/flowdoc', license: 'MIT', use: 'Not used. It is a command-line tool that needs Node.js, and this site runs only in the browser.' },
  { name: 'NCBI E-utilities (PubMed)', by: 'US National Library of Medicine', url: 'https://www.ncbi.nlm.nih.gov/books/NBK25497/', license: 'NCBI terms of use', use: 'Search results. The literature search asks PubMed directly from your browser when you press Search.' },
  { name: 'Europe PMC REST API', by: 'EMBL-EBI and the Europe PMC funders', url: 'https://europepmc.org/RestfulWebService', license: 'Europe PMC terms of use', use: 'Search results and free full-text links in the literature search.' },
  { name: 'OpenAlex API', by: 'OurResearch', url: 'https://docs.openalex.org/', license: 'CC0 (data)', use: 'Search results and open-access links in the literature search.' },
];
