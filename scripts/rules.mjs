// Checks the rules every step has to keep (work order 02). Run: npm run rules
//  1. No step refers to a later step's output: `must` names only earlier steps, and the subtask text
//     (title, how-to, box label) and the `must` reasons never name a later step's output.
//  2. Every step names one output, has one list of 6 to 10 subtasks, and no leftover "What to do" or checklist.
//  3. No outdated names in the content.
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { journey } from '../content/journey.mjs';
import { systematicReview } from '../content/systematic-review.mjs';
import { kit } from '../content/workspace.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// Words that name each step's output. A step may use its own words and those of earlier steps.
const WORDS = {
  'journey/team': ['authorship agreement'],
  'journey/research-question': ['question sheet'],
  'journey/literature-review': ['evidence table'],
  'journey/study-design': ['design note'],
  'journey/sampling': ['sample size sheet'],
  'journey/data-collection-tools': ['data dictionary', 'data collection form'],
  'journey/analysis-plan': ['statistical analysis plan', 'SAP', 'data management plan', 'DMP'],
  'journey/protocol': ['protocol'],
  'journey/ethics': ['approval letter', 'ethics approval'],
  'journey/registration-pilot': ['registration number', 'registration ID', 'pilot'],
  'journey/data-gathering': ['locked dataset'],
  'journey/data-analysis': ['results tables'],
  'journey/interpretation': ['key messages'],
  'journey/choose-journal': ['journal shortlist', 'target journal'],
  'journey/writing': ['manuscript'],
  'journey/journal-submission': ['submission pack', 'cover letter'],
  'journey/peer-review': ['response letter'],
  'journey/dissemination': ['lay summary'],
  'systematic-review/question': ['review question sheet'],
  'systematic-review/protocol': ['protocol'],
  'systematic-review/search': ['search record', 'search strategy'],
  'systematic-review/screening': ['flow counts', 'PRISMA flow'],
  'systematic-review/extraction': ['extraction table', 'extraction form'],
  'systematic-review/risk-of-bias': ['risk-of-bias table'],
  'systematic-review/synthesis': ['forest plot', 'synthesis results'],
  'systematic-review/certainty': ['summary of findings'],
  'systematic-review/reporting': ['review manuscript'],
};
const has = (text, word) => new RegExp(`(^|[^A-Za-z])${word.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')}(s|es)?([^A-Za-z]|$)`, /^[A-Z]+$/.test(word) ? '' : 'i').test(text);

let bad = 0;
const fail = (msg) => { bad++; console.log('  FAIL ' + msg); };

console.log('1. Steps that refer to a later step\'s output');
let forward = 0;
for (const pw of [journey, systematicReview]) {
  const keys = pw.steps.map((s) => `${pw.base}/${s.slug}`);
  keys.forEach((key, i) => {
    const k = kit[key];
    if (!k) return;
    let hit = false;
    for (const [m] of k.must || []) if (keys.indexOf(m) < 0 || keys.indexOf(m) >= i) { hit = true; fail(`${key}: must rule points at ${m}, which is not an earlier step`); }
    const texts = [...(k.subtasks || []).flatMap((s) => [[`subtask ${s.id} title`, s.t], [`subtask ${s.id} how-to`, s.d], [`subtask ${s.id} box`, s.box]]), ...(k.must || []).map(([m, why]) => [`must reason for ${m}`, why])];
    for (const later of keys.slice(i + 1)) for (const word of WORDS[later] || []) {
      // "review manuscript" belongs to the last review step only when the whole phrase is used.
      for (const [where, text] of texts) if (text && has(text, word)) { hit = true; fail(`${key}: ${where} names "${word}", the output of ${later}`); }
    }
    if (hit) forward++;
  });
}
console.log(`  ${forward} step(s) refer to a later step's output.`);

console.log('2. One output, one list, 6 to 10 subtasks');
let shape = 0, steps = 0;
for (const pw of [journey, systematicReview]) for (const s of pw.steps) {
  const key = `${pw.base}/${s.slug}`, k = kit[key];
  steps++;
  const problems = [];
  if (!k) problems.push('no entry in the kit');
  else {
    if (!k.output || typeof k.output.name !== 'string' || !k.output.name || !k.output.d) problems.push('no single named output');
    const n = (k.subtasks || []).length;
    if (n < 6 || n > 10) problems.push(`${n} subtasks`);
    if (k.plan || k.rubric) problems.push('still has a plan or rubric list');
    const ids = (k.subtasks || []).map((x) => x.id);
    if (new Set(ids).size !== ids.length) problems.push('repeated subtask id');
    if ((k.subtasks || []).some((x) => !x.t || !x.d || !x.box)) problems.push('a subtask without title, how-to or box');
    const fact = (s.facts || []).find((f) => f.k === 'Output');
    if (!fact || fact.v !== k.output?.name) problems.push('the Output fact does not match the output name');
  }
  if (s.actions || s.checklist) problems.push('still has a second list (actions or checklist)');
  if (problems.length) { shape++; fail(`${key}: ${problems.join('; ')}`); }
  else console.log(`  ok   ${key}: ${k.subtasks.length} subtasks, output "${k.output.name}"`);
}
console.log(`  ${steps - shape} of ${steps} steps name one output, have one list and at most 10 subtasks.`);

console.log('3. Outdated names in content/');
const files = readdirSync(join(root, 'content')).filter((f) => f.endsWith('.mjs') && f !== 'refs.mjs');
const OUT = [
  ['PROBAST without +AI', /PROBAST(?!\+AI)/g],
  ['ROBINS-I named without version 2', /(?<!2016 )ROBINS-I(?! version 2| \(2016|: a tool)/g],
  ['CONSORT 2010 numbering as current', /CONSORT 2010(?! checklist numbers| numbers are different| statement| extension)/g],
  ['Google Forms as an offline tool', /offline[^.]*Google Forms|Google Forms[^.]*offline/gi],
];
let outdated = 0;
for (const [name, re] of OUT) {
  let n = 0;
  for (const f of files) {
    const lines = readFileSync(join(root, 'content', f), 'utf8').split('\n');
    lines.forEach((line, i) => { const m = line.match(re); if (m) { n += m.length; fail(`${name}: content/${f}:${i + 1}`); } });
  }
  outdated += n;
  console.log(`  ${name}: ${n}`);
}
console.log(`  Outdated names in all: ${outdated}`);

console.log(bad ? `\n${bad} problem(s).` : '\nAll rules hold.');
process.exit(bad ? 1 : 0);
