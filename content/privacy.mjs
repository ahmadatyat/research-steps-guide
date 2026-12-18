// The privacy page (work order 01). Plain words. Covers accounts and shared saving, the literature search,
// Google Drive saving and the AI boxes, so one page serves sign-in and the Google Drive app check.
export const privacy = {
  title: 'What happens to your information.',
  lede: 'Short version: without an account, your work stays in your browser. With an account, your project is saved online and only the people in your project can see it. We do not sell anything, show ads or track you.',
  updated: '18 December 2026',
  sections: [
    {
      id: 'without',
      q: 'What is kept if I do not sign in?',
      paras: [
        'Nothing leaves your device. Your ticks, the text you type, your owners and your tool inputs are saved in your browser (its local storage) on this device only.',
        'The Library, the step pages and the tools all work without an account.',
      ],
    },
    {
      id: 'account',
      q: 'What is kept when I sign in?',
      paras: [
        'You sign in with your Google account. We get your **name**, your **email address** and a Google account number. We do not get your Google password, and we cannot read your Gmail or your Google files.',
        'For each project you are in, we keep: the project name and question, the people in it and their roles, the work typed into each step and tool, who changed what and when, reviews, comments and tasks.',
        'All of this is stored with **Supabase**, a database service, on servers in Ireland (the European Union).',
      ],
    },
    {
      id: 'who-sees',
      q: 'Who can see my project?',
      paras: [
        'Only the people in that project. The database checks this on every read and every change, not just the page, so someone outside the project gets nothing even if they try.',
        'Inside a project, everyone can read the work. Leaders and members can change it; a supervisor reviews and approves but does not change the work.',
        'The person who runs this site can reach the database to fix problems. They do not read projects for any other reason.',
      ],
    },
    {
      id: 'patients',
      q: 'Can I put patient details in my project?',
      paras: [
        '**No.** Never type names, record numbers, dates of birth, addresses or anything else that could identify a patient or a participant. This site is for planning and writing your study, not for storing study data. Keep study data in the system your ethics approval names.',
      ],
    },
    {
      id: 'sent',
      q: 'Is anything else sent anywhere?',
      paras: [
        '**Literature search:** when you press Search, your search words go to PubMed, Europe PMC and OpenAlex, and the results come back. Nothing else goes with them.',
        '**Google Drive:** if you choose to save to Google Drive, the site can see only the files it made, not the rest of your Drive.',
        '**AI boxes:** nothing is sent to an AI by this site. The "Use your AI" buttons copy text for you to paste into your own AI, after a check for personal details.',
        'There are no ads, no analytics and no tracking cookies. Sign-in keeps a small token in your browser so you stay signed in.',
      ],
    },
    {
      id: 'delete',
      q: 'How do I take my information out or delete it?',
      paras: [
        'On the Account page: **Leave** a project to stop being part of it. A leader can **Delete the project**, which removes all its work at once.',
        '**Delete my account** removes your sign-in and takes you out of every project. A project where you are the only person is deleted with it. Projects with other people keep the work you did there, because it is part of their project; you can ask a leader to remove it.',
        'To keep a copy first, save the project file from Progress.',
      ],
    },
  ],
};
