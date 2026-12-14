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
    short: 'Enter RoB 2 or ROBINS-I judgements and download a traffic-light chart.',
    lede: 'Record your judgements for each study and domain. You get a traffic-light chart to download and a summary of each domain across studies.',
    steps: ['systematic-review/risk-of-bias', 'designs/systematic-review'],
    notes: [
      'Make the judgements with the full RoB 2 or ROBINS-I tool and its signalling questions first. This chart only presents them.',
      'Overall: if you leave it on automatic, the chart shows the worst domain judgement. RoB 2 also lets reviewers judge a study high risk when several domains have some concerns, so set the overall judgement yourself when that applies.',
      'Each judgement has a symbol as well as a colour, so the chart still reads in black and white and for colour-blind readers.',
      'The idea comes from robvis (McGuinness and Higgins, MIT licence). This is a smaller, separate version written for this site.',
    ],
    refs: [R.rob2, R.robinsI, R.robvis],
  },
];

// Projects found on GitHub and what this site did with them.
export const credits = [
  { name: 'sample_size_calculators.js', by: 'Sealed Envelope Ltd', url: 'https://github.com/SealedEnvelope/sample_size_calculators.js', license: 'MIT', use: 'Code reused. The file is copied unchanged into assets/vendor with its copyright and licence notice, and powers the two-group sample size calculator.' },
  { name: 'PRISMA2020', by: 'Neal Haddaway and contributors', url: 'https://github.com/prisma-flowdiagram/PRISMA2020', license: 'MIT', use: 'Idea only. The PRISMA 2020 flow diagram tool here is new code that follows the published PRISMA 2020 template.' },
  { name: 'robvis', by: 'Luke McGuinness and contributors', url: 'https://github.com/mcguinlu/robvis', license: 'MIT', use: 'Idea only. The traffic-light chart here is new code. Domain names follow RoB 2 and ROBINS-I.' },
  { name: 'pico-question-builder', by: 'INRA.AI (Taman Labs LLC)', url: 'https://github.com/inra-ai/pico-question-builder', license: 'MIT', use: 'Idea only. The PICO builder here is new code without AI.' },
  { name: 'statistical-decision-tree', by: 'Valentin Schwind', url: 'https://github.com/valentin-schwind/statistical-decision-tree', license: 'GPL-3.0', use: 'Not used. Its licence would require this whole site to use the GPL, so nothing was copied.' },
  { name: 'flowdoc', by: 'Hsieh-Ting Lin', url: 'https://github.com/htlin222/flowdoc', license: 'MIT', use: 'Not used. It is a command-line tool that needs Node.js, and this site runs only in the browser.' },
];
