// The Paper page: which finished tasks belong in which part of the paper.
// Section names, their order and the word targets are the ones in the approved preview v2.
// Each item is [step key, subtask id, heading]. The build fails if a step or subtask does not exist.
export const paperSections = [
  { id: 'title', name: 'Title', target: 20, journey: [['writing', 'abstract-title', 'Title']], review: [['question', 'picos', 'Question to name in the title']] },
  { id: 'abstract', name: 'Abstract', target: 250, journey: [['interpretation', 'main-finding', 'Main finding']], review: [['reporting', 'conclusions', 'Conclusions']] },
  { id: 'introduction', name: 'Introduction', target: 600,
    journey: [['research-question', 'problem', 'The problem'], ['literature-review', 'gap', 'The gap'], ['research-question', 'primary', 'Primary question'], ['research-question', 'objectives', 'Objectives and hypothesis'], ['writing', 'introduction', 'The gap and the aim']],
    review: [['question', 'need', 'Why this review is needed'], ['question', 'existing-reviews', 'What earlier reviews found'], ['question', 'picos', 'Review question']] },
  { id: 'methods', name: 'Methods', target: 1200,
    journey: [['study-design', 'note', 'Study design'], ['sampling', 'populations', 'Population'], ['sampling', 'eligibility', 'Who could take part'], ['sampling', 'method', 'Sampling method'], ['sampling', 'write-up', 'Sample size'], ['data-collection-tools', 'variables', 'Variables'], ['data-collection-tools', 'validated', 'Tools used'], ['analysis-plan', 'primary-analysis', 'Main analysis'], ['analysis-plan', 'secondary', 'Other analyses'], ['analysis-plan', 'missing', 'Missing data'], ['ethics', 'letter', 'Ethics approval'], ['registration-pilot', 'register', 'Registration'], ['data-analysis', 'deviations', 'Changes from the plan']],
    review: [['question', 'criteria', 'Inclusion and exclusion criteria'], ['protocol', 'register', 'Registration'], ['search', 'strings-saved', 'Search strings'], ['search', 'other-sources', 'Other sources'], ['screening', 'tool', 'Screening'], ['extraction', 'form', 'Data extraction'], ['risk-of-bias', 'tool', 'Risk-of-bias tool'], ['synthesis', 'measure-model', 'Effect measure and model'], ['reporting', 'deviations', 'Changes from the protocol']] },
  { id: 'results', name: 'Results', target: 900,
    journey: [['data-gathering', 'recruitment-log', 'Who took part'], ['data-analysis', 'table-one', 'Table 1'], ['data-analysis', 'primary-analysis', 'Main result'], ['data-analysis', 'effect-sizes', 'Effect sizes with 95% confidence intervals'], ['data-analysis', 'exploratory', 'Exploratory results']],
    review: [['screening', 'flow', 'Study flow'], ['risk-of-bias', 'chart', 'Risk of bias'], ['synthesis', 'pool', 'Pooled result'], ['synthesis', 'heterogeneity', 'Heterogeneity'], ['synthesis', 'narrative', 'Narrative synthesis'], ['certainty', 'table', 'Summary of findings']] },
  { id: 'discussion', name: 'Discussion', target: 1000,
    journey: [['writing', 'discussion', 'First sentence of the discussion'], ['interpretation', 'compare-studies', 'Compared with other studies'], ['interpretation', 'limitations', 'Limitations'], ['interpretation', 'bias', 'Bias'], ['interpretation', 'meaning', 'What it means']],
    review: [['certainty', 'wording', 'How sure we are'], ['synthesis', 'sensitivity', 'Sensitivity analyses'], ['reporting', 'conclusions', 'Conclusions']] },
  { id: 'declarations', name: 'Declarations', target: 300,
    journey: [['team', 'roles', 'Author contributions'], ['journal-submission', 'declarations', 'Funding, conflicts and data'], ['journal-submission', 'ai-disclosure', 'AI use']],
    review: [['reporting', 'supplements', 'Supplementary files']] },
];
// Which set of reporting items (content/detail.mjs) fits a design. Other designs get a link to their guideline.
export const paperChecklist = {
  rct: 'CONSORT 2025', cohort: 'STROBE', 'case-control': 'STROBE', 'cross-sectional': 'STROBE', ecological: 'STROBE', 'systematic-review': 'PRISMA 2020',
};
