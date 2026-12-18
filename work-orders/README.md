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

## Models

- The lead agent (orchestrator) runs on Fable or Opus: Ahmad picks
  which when he starts the session (Fable costs more of his usage, so
  Opus is a normal choice, not a fallback). If he did not say, use the
  model the session is running on and do not stop to ask. Either way
  the lead thinks and assigns; builders and sub-agents are Opus.
  Never switch models silently.
