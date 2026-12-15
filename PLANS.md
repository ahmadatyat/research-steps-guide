# Setup steps and plans

What is built, what still needs the site owner, and what is planned only.

## 1. Google Drive saving (built, switched off until set up)

The "Your project file" section on the My progress page can save everything to the user's own Google Drive:

- a folder called `researchsteps`
- `researchsteps-data.json`, the full progress (plans, scores, written work, where-am-I answers, self-tests), which "Load from Google Drive" restores on any device
- a Google Doc called `researchsteps – my project` with each step, its state, the self-scores and the written work, readable by a supervisor or by Claude's Google Drive connector

It uses Google's own sign-in in the browser and only the `drive.file` permission, so the site can see only the files it made, nothing else in the user's Drive. No server is involved; the site stays a static GitHub Pages site. Until the steps below are done, the page says Drive is not switched on and offers a backup file instead (download and restore work now).

### Steps for the site owner (free, about 20 minutes)

1. Publish the site first (GitHub Pages), because Google needs the real web address. This is the one step that waits on the decision to publish.
2. Go to console.cloud.google.com, signed in with the Google account that should own the app, and create a project, for example "researchsteps".
3. APIs and Services > Library: enable the **Google Drive API**.
4. APIs and Services > OAuth consent screen (Google Auth Platform): choose **External**, give the app name "researchsteps", a support email, and the site's address.
5. Data access (scopes): add only `https://www.googleapis.com/auth/drive.file`.
6. Audience: while in **Testing**, add up to 100 test users by email (team members, supervisors). Only they can sign in.
7. Clients: create an **OAuth client ID** of type **Web application**. Under "Authorised JavaScript origins" add the site origin, for example `https://<username>.github.io` (no path). No redirect URI is needed.
8. Copy the client ID (it ends in `.apps.googleusercontent.com`) into `assets/config.js` as `googleClientId`, rebuild, and push. The client ID is public by design; there is no secret to keep.
9. To let anyone sign in, press **Publish app** on the consent screen. `drive.file` is a non-sensitive permission, so Google asks only for basic verification (app name, logo, home page, privacy policy link), not a security review. A short privacy policy page will be needed for this.

### Success measures

- A test user can save, open the Google Doc, clear the browser, and load the progress back.
- The sign-in screen lists only "See, edit, create and delete only the specific Google Drive files you use with this app".

## 2. Using a Claude subscription (works now, by copy and Drive)

The site never asks for an API key. Two routes work today with a normal Claude plan:

- Every step's "Your work and score" box has **Copy a review request for Claude**: it copies the step's criteria, the user's own scores and their work into one message to paste at claude.ai. The progress page has the same for the whole project.
- If the work is saved to Google Drive and Claude's Google Drive connector is on, Claude can open the project Doc directly from the link in the request.

## 3. A researchsteps connector for Claude (planned only, not built)

Claude's custom connectors use remote MCP servers. Pro, Max, Team and Enterprise plans can add one (Free allows one) under Settings > Connectors > Add custom connector, by pasting the server's address. The server must be reachable on the public internet over HTTPS, so it cannot run inside a static GitHub Pages site.

Plan, if wanted later:

- **Server**: a small remote MCP server on free hosting in the owner's own account (for example a serverless worker), reading the same `researchsteps-data.json` from the user's Drive.
- **Sign-in**: OAuth, so each user connects their own Drive and sees only their own project.
- **Tools it would offer Claude**: `get_progress` (where the user is, what is done), `get_step_work` (the work and self-scores for one step), `save_feedback` (write Claude's review back into the step so it shows on the site).
- **What it needs from the owner**: a hosting account, the same Google Cloud project as above with the server's address added, and a decision to publish both. Cost can stay at zero on free tiers at small scale, but that depends on the host chosen.
- **Why not now**: it adds a server to maintain and real user data passing through it; the copy and Drive routes above already give Claude the same information without that.
