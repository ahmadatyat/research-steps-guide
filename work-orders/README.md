# Work orders

This folder holds work orders written in HQ (a Claude project). Claude Code builds from them.

**Rule:** Claude Code must never edit, rename or delete files in this folder. Only HQ changes them.

## Layout

- `active/` holds orders not yet done. When listed, the newest number comes first.
- `done/` holds finished orders, each with its report-back.
- File names: `NN-short-title.md` (for example, `01-new-frame.md`).

## What each order contains

1. Facts
2. Task
3. Done means
4. Limits
5. Stop and ask when
6. Report-back (filled in by Claude Code)

Any order with a draft (preview, sample, design, text) follows the rule "Approved drafts are built exactly" in the root `CLAUDE.md`: the result must be the exact approved draft.

## Models

- MAIN RULE (2026-12-19): Opus is the model for everything: the lead
  agent (orchestrator), builders and sub-agents. Fable is brought in,
  or suggested to Ahmad, only when a task is really hard for Opus to
  understand. Size, length or importance alone is not a reason. When
  that happens, the lead says in one line why Opus is struggling and
  Ahmad decides; it never switches to Fable on its own. If Ahmad
  starts a session on Fable himself, that is his choice. Either way
  the lead thinks and assigns; builders and sub-agents are Opus.
  Never switch models silently.
