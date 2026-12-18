// The working part of every step: its named output and its one list of subtasks.
// The entries live in three files so each stays readable:
//   kit-journey-a.mjs  research journey, steps 00 to 08
//   kit-journey-b.mjs  research journey, steps 09 to 17
//   kit-review.mjs     systematic review pathway, steps 01 to 09
// Each entry:
//   weeks:    [low, high] typical weeks for the step, used for the time left.
//   ask:      the one question the "Where am I?" page asks about the step.
//   output:   { name, d } the one document the step makes.
//   subtasks: 6 to 10 items, each { id, k, t, d, ex?, box, q?/in? or url?/label? }.
//             id is a permanent storage key. k is Do, Search, Write, Check or Ask.
//             Search items with q open PubMed (in: 'pubmed') or Google Scholar (in: 'scholar'); {topic} is filled from the user's topic.
//   must:     earlier steps that have to be done first, with the reason (used to warn about out-of-order work).
// A step is done when every subtask is ticked. scripts/rules.mjs checks the rules.
import { kitJourneyA } from './kit-journey-a.mjs';
import { kitJourneyB } from './kit-journey-b.mjs';
import { kitReview } from './kit-review.mjs';

export const kit = { ...kitJourneyA, ...kitJourneyB, ...kitReview };
