// Teams: who can do what. The team page and step pages read this, and backend/supabase/schema.sql
// enforces the same rules in the database once accounts are connected.
export const roles = [
  {
    id: 'leader', name: 'Leader', who: 'Runs the project day to day: usually the student or researcher who owns it.',
    can: [
      'Add and remove members, and change anyone\'s role',
      'Give each step and each task to people, each with a role on it (responsible, helper, checker or advisor) and a job, plus a due date',
      'Set the study design, so steps the design does not need drop out',
      'Add team tasks, and choose which ones need your approval before they move between Not started, In progress, Stuck and Done',
      'Approve or decline a move that a member asked for',
      'Start any step and send it for review',
      'Mark a step done without review when the team has no supervisor',
      'Share the team file and invite codes',
    ],
    cannot: ['Approve a step: only a supervisor can, so a review is never self-marked'],
  },
  {
    id: 'member', name: 'Member', who: 'Does the work on the steps and tasks they are given.',
    can: [
      'Start the steps they are responsible for or helping on, and send them for review with their written work attached',
      'Move the tasks they are on between Not started, In progress, Stuck and Done (a task that needs approval waits for the leader)',
      'Comment on any step',
      'Share the team file so the leader can merge their changes',
    ],
    cannot: ['Change members or roles', 'Give out steps or tasks, or set due dates', 'Approve a step'],
  },
  {
    id: 'supervisor', name: 'Supervisor', who: 'A doctor, senior researcher or methods expert who checks the work.',
    can: [
      'Approve a step, or ask for changes with a note',
      'Score the work against the step\'s checklist when reviewing',
      'Add expert notes that stay pinned on the step',
      'Reopen an approved step if something changes',
      'Sign off the whole project once every step it needs is approved',
      'Share the team file',
    ],
    cannot: ['Change members or roles', 'Give out steps: the leader runs the plan'],
  },
];

// Step states, in order. "done" is for teams without a supervisor.
export const statuses = [
  { id: 'todo', label: 'Not started' },
  { id: 'doing', label: 'In progress' },
  { id: 'review', label: 'Waiting for review' },
  { id: 'changes', label: 'Changes asked' },
  { id: 'approved', label: 'Approved' },
  { id: 'done', label: 'Done (no review)' },
];

export const parts = [
  { id: 'responsible', name: 'Responsible', d: 'Owns this step or task and sends it for review.' },
  { id: 'helper', name: 'Helper', d: 'Works on it with the responsible person, and can also send it.' },
  { id: 'checker', name: 'Checker', d: 'Reads the work before it goes to the supervisor.' },
  { id: 'advisor', name: 'Advisor', d: 'Is asked for input, for example a statistician.' },
];
