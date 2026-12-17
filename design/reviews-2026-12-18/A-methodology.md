# Audit A: Research methodology (researchsteps)

Reviewer angle: research methodology. Read-only review of `ahmadatyat/research-steps-guide` at commit `9359fc3` (cloned at `/home/claude/research-steps-guide`). Date: 2026-12-18.

Goal tested against: a group of medical students goes from only an idea or a question to a submitted, published medical paper, as easily and simply as possible.

How to read the tags:
- **[source Sx]** means the claim comes from the numbered source in the source list at the end.
- **(inferred)** means I concluded it myself from reading the site and the sources. It is not a quote from any guideline.

Short verdict (inferred): the site's content is unusually good for a student guide. It is accurate, well referenced and current on most major guidelines (SPIRIT 2025, CONSORT 2025, PRISMA 2020, Declaration of Helsinki 2024, TRIPOD+AI). The weak points are not the advice inside each step. They are (1) **the order of steps 04 to 07**, (2) **missing "before you start" and "after you submit" steps**, (3) **a few deliverables that best practice treats as separate documents but the site hides inside other steps** (statistical analysis plan, data management plan, declarations), and (4) **almost no guidance on using AI properly**, even though the owner wants AI built in.

---

## 1. Best-practice workflow, idea to publication

One line per step. Phases are numbered 0 to 8. "Output" is what the group should hold at the end of the step.

### Phase 0: Set up the team (before the question)
0.1 Form the group and find a supervisor. Agree who does what. Output: team list with roles. (inferred, consistent with S3: authorship "ideally" decided "when planning the work")
0.2 Agree authorship and contributions in writing, using the ICMJE four criteria and CRediT role names. Revisit at milestones. [S3, S23]
0.3 Learn the integrity basics: no fabrication, falsification or plagiarism, honest authorship, and good record keeping. Do research-ethics or GCP training if the institution needs it. [S37]

### Phase 1: The question
1.1 Start from a real problem and ask "who would act differently if we knew the answer?". Avoiding questions that are not needed is the first defence against research waste. [S28; FINER from Hulley, already cited by the site]
1.2 Do a quick scan for existing systematic reviews and registered studies (PubMed, PROSPERO, ClinicalTrials.gov, WHO ICTRP). [S15, S17]
1.3 Frame the question with PICO, PECO, PCC or SPIDER, and test it against FINER. [Hulley, cited in site refs; S6]
1.4 Write one primary question, the primary outcome with its time point, secondary objectives and, if analytic, a hypothesis. [S7 SPIRIT 2025 items on objectives and outcomes]

### Phase 2: Design and plan
2.1 Do a focused literature review and keep a reference library and an evidence table. [S6 for search methods]
2.2 Choose the design from the question, then pick the reporting guideline **and any extension** that fits (for example RECORD for chart reviews, CROSS or CHERRIES for surveys, TIDieR for interventions). [S1, S32, S33, S34, S35]
2.3 Write eligibility criteria, pick the sampling method and calculate the sample size with a statistician. For prediction models, use the Riley criteria rather than "10 events per variable". [S31]
2.4 Define every variable (data dictionary) and draft the data collection tools. Prefer validated instruments. [S1 via STROBE item 7–8; site refs Boynton, Artino]
2.5 Write a statistical analysis plan (SAP) before seeing data. For trials, follow the 55-item SAP guideline. [S21, S7]
2.6 Write a data management plan: where the data live, who can access them, pseudonymisation, backups, retention and future sharing (FAIR). [S22, S4 for data sharing plans in trials]
2.7 Optional: plan patient and public involvement and how you will report it. [S36]
2.8 Make a timeline and a budget, and look for funding. (inferred; SPIRIT 2025 protocol sections include funding and roles [S7])
2.9 Put it all into one protocol (SPIRIT 2025 for trials, PRISMA-P for reviews, the design's reporting guideline as a skeleton for other designs). [S7, S12]

### Phase 3: Approvals and registration
3.1 Submit the full protocol, consent documents **and the data collection tools** to the research ethics committee (IRB). Collect no data before approval. [S18; CIOMS 2016, cited in site refs]
3.2 Get other permissions: site or hospital access, data-owner approval, and regulatory approval for drugs or devices. (inferred)
3.3 Register: trials in a public registry **at or before first patient consent**; systematic reviews on PROSPERO before the review work starts; scoping reviews on OSF (PROSPERO does not accept them); other designs optionally on OSF. [S4, S15, S16]
3.4 Pilot the procedures and tools under the approval, revise them, then lock version 1. Send an amendment to the committee if you change the protocol. (inferred: piloting on people is itself human research)

### Phase 4: Conduct
4.1 Train every data collector on the same written procedure. [site ref STROBE E&E]
4.2 Recruit and consent, and keep a screening and recruitment log for the flow diagram. [S8, S9]
4.3 Enter data with validation, check them weekly, store them securely, and log every protocol deviation. [S22]
4.4 Clean a copy of the data with a script or log, then lock the dataset before the main analysis. (inferred, consistent with S21)

### Phase 5: Analysis and interpretation
5.1 Run the analysis exactly as the SAP says. Report effect sizes with 95% confidence intervals, not only p-values. [S21; ASA statement, already in site refs]
5.2 Label any analysis not in the plan as exploratory, and record each deviation with its reason. [S21]
5.3 Interpret through chance, bias and confounding, and match the wording to the design. [site refs Hill, Grimes]

### Phase 6: Writing
6.1 Choose a target journal early. Check scope and trustworthiness (Think. Check. Submit., DOAJ, indexing) and avoid predatory journals. [S26, S27]
6.2 Write in IMRaD with the reporting checklist open, and fill in the page numbers. [S1]
6.3 Prepare the declarations: ethics approval number, consent, funding, conflicts of interest (ICMJE form), data sharing statement (required for trials), author contributions (CRediT) and **AI-use disclosure**. [S2, S3, S4, S23, S24, S25]
6.4 Do internal checks before submission: every number matches, every reference has been read and is not retracted, a similarity check is run, and **every author approves the final version**. [S3]

### Phase 7: Submission and peer review
7.1 Decide on a preprint. ICMJE does not treat a preprint as prior publication, but the journal must be told and given the link. [S5]
7.2 Submit to one journal at a time with a cover letter and the checklist. [S5]
7.3 Answer every reviewer comment point by point and revise. If rejected, use the comments, reformat and submit to the next journal on the list. (inferred; site content already covers most of this)
7.4 After acceptance: proofs, licence, fees and waivers. (inferred)

### Phase 8: After publication
8.1 Trials: post results in the registry. ICMJE does not count registry results as prior publication. [S5, S40]
8.2 Share a plain-language summary with participants, present the work, update ORCID, and share data and code as the approval allows. [S22]
8.3 If an error is found, ask the journal for a correction. (inferred; ICMJE has a section on corrections [S2])

---

## 2. Difference table: best practice vs the site today

File references point to the clone at `/home/claude/research-steps-guide`. "journey.mjs:19" means line 19 of `content/journey.mjs`.

Gap key: **Fine** (matches best practice) · **Weak** (present but thin, hidden or late) · **Missing** · **Wrong** (contradicts best practice or itself).

| # | Best-practice step | What the site has now (file reference) | Gap |
|---|---|---|---|
| 0.1 | Form team, find supervisor | Supervisor email template (`borrowed.mjs:154`), Teams roles (`teams.mjs`), but no step for it; the journey starts at the question (`journey.mjs:19`) | **Weak** |
| 0.2 | Authorship agreement at the start | Template says "at the first team meeting" (`borrowed.mjs:173`) but is attached to step 04 Protocol and step 14 Sharing. The Writing plan says "Agree the author order" (`workspace.mjs:211`). The full authorship guidance sits in step 14 (`journey.mjs:723`) | **Weak**: correct content, shown too late |
| 0.3 | Integrity basics and training | One tip on ethics or GCP training (`journey.mjs:262`). Gift and ghost authorship are covered (`journey.mjs:732`). No fabrication, falsification or record-keeping guidance | **Missing** |
| 1.1 | Real problem, worth answering | Step 01 actions and insights (`journey.mjs:33–43`) | **Fine** |
| 1.2 | Check reviews and registries | `journey.mjs:48`, `workspace.mjs:26–27` | **Fine** |
| 1.3 | PICO / FINER | `journey.mjs:35–36`, PICO tool | **Fine** |
| 1.4 | Primary outcome and time point | `journey.mjs:37–38`; rubric `workspace.mjs:32` | **Fine** |
| 2.1 | Focused literature review | Step 02 (`journey.mjs:75`); built-in PubMed / Europe PMC / OpenAlex search | **Fine** |
| 2.2 | Design and reporting guideline, with extensions | Step 03 (`journey.mjs:128`); guideline table (`guidelines.mjs`) lacks RECORD (chart reviews), CROSS (surveys) and TIDieR (interventions); CHERRIES is named without a reference | **Weak** |
| 2.3 | Sampling and sample size | Step 06 (`journey.mjs:287`) is good, but it comes **after** Protocol and Ethics. Prediction models rely on the 10-EPV rule (`journey.mjs:310`); the site itself admits it has no Riley-style tool (`guides.mjs:147`) | **Wrong order**; **Weak** for prediction models |
| 2.4 | Variables and tools drafted | Step 07 (`journey.mjs:342`) comes **after** Ethics, yet the Ethics plan says to submit "the data collection forms" (`workspace.mjs:~105`) | **Wrong** (contradicts itself) |
| 2.5 | Statistical analysis plan as its own document | One line in the protocol action (`journey.mjs:194`); a pitfall (`journey.mjs:212`); table shells as a tip (`journey.mjs:477`). No SAP template, no SAP guideline cited | **Weak** |
| 2.6 | Data management plan (FAIR, retention, sharing) | Spread across Ethics (`journey.mjs:249`), Data gathering (`journey.mjs:413`) and Sharing (`journey.mjs:728`). No single plan or template | **Weak** |
| 2.7 | Patient and public involvement | Not mentioned anywhere (grep of `content/`) | **Missing** (low priority) |
| 2.8 | Timeline, budget, funding | Timeline tool and budget template (`borrowed.mjs:189`); funding hardly mentioned | **Fine / Weak** |
| 2.9 | Protocol | Step 04 (`journey.mjs:179`), SPIRIT 2025, PRISMA-P | **Fine** in content; placed too early (before sampling and tools) |
| 3.1 | Ethics with the full package | Step 05 (`journey.mjs:233`), Helsinki 2024, CIOMS | **Fine** in content; **Wrong order** (see 2.3, 2.4) |
| 3.2 | Other permissions (site, data owner, regulator) | Only the RCT note on regulators (`journey.mjs:273`) | **Weak** |
| 3.3 | Registration rules | `journey.mjs:197`, `fit.mjs` (OSF for scoping), Pro notes on ICMJE | **Fine** |
| 3.4 | Pilot under approval, then lock | Piloting is in step 07 (`journey.mjs:359`), which sits after Ethics, so this works by accident. But the plan does not say a pilot on people needs approval (`workspace.mjs:~144`) | **Weak** (inferred) |
| 4.1–4.3 | Training, recruitment log, data QC and security | Step 08 (`journey.mjs:396`) | **Fine** |
| 4.3 | Form platform | "Build the form in a tool you can use offline, such as Google Forms" (`workspace.mjs:~140`) | **Wrong**: see section 4 |
| 4.4 | Clean, then lock the dataset | Raw-data and script advice (`journey.mjs:414`, `419`); no "lock before analysis" | **Weak** |
| 5.1–5.3 | Analysis and interpretation | Steps 09–10 (`journey.mjs:450`, `506`) | **Fine** (strong) |
| 6.1 | Choose journal early; avoid predatory journals | Writing says "Pick a target journal before writing" (`journey.mjs:570`), but journal choice is step 12, after Writing (`journey.mjs:612`) | **Weak** (order) |
| 6.2 | IMRaD and checklist | Step 11 (`journey.mjs:557`) | **Fine** |
| 6.3 | Declarations, including AI disclosure | Declarations list (`journey.mjs:630`) has ethics, consent, funding, COI, data availability, contributions and ORCID, but **not AI use**. AI is one tip (`journey.mjs:586`) with no detail on where to disclose (ICMJE: cover letter plus acknowledgments or methods) | **Weak**; AI part **Missing** |
| 6.4 | Pre-submission checks, all authors approve | Checklists (`journey.mjs:602–607`, `652–657`); retractions (`journey.mjs:110`); plagiarism (`journey.mjs:592`) | **Fine** |
| 7.1 | Preprint rules | `journey.mjs:726` | **Fine** |
| 7.2 | One journal at a time, cover letter | `journey.mjs:637`, template (`borrowed.mjs:203`) | **Fine** |
| 7.3 | Revise; resubmit after rejection | Step 13 (`journey.mjs:662`) is good; "after rejection" is one insight line (`journey.mjs:685`), with no plan for reformatting and choosing the next journal | **Weak** |
| 7.4 | Acceptance: proofs, licence, fees | Fees are mentioned at submission (`journey.mjs:627`); nothing after acceptance | **Missing** (low) |
| 8.1 | Registry results posting | RCT note only (`journey.mjs:748`) | **Fine** for this audience |
| 8.2 | Lay summary, talks, ORCID, data sharing | Step 14 (`journey.mjs:710`) | **Fine** |
| 8.3 | Corrections after publication | Not mentioned | **Missing** (low) |
| SR | Systematic review pathway (9 steps) | `systematic-review.mjs`; matches Cochrane, PRISMA 2020, PRISMA-S and GRADE | **Fine**; see section 4 for ROBINS-I v2 |

---

## 3. Gaps to fill, ranked

### High priority

1. **Fix the step order: Design → Sampling → Tools (draft) → Protocol → Ethics → Registration → Pilot.** Today, Ethics (05) comes before Sampling (06) and Tools (07). But the committee reviews the sample size and the forms, and the site's own Ethics plan says to submit the forms. A beginner who follows the numbers will submit an incomplete package. This also affects the `must` rules in `workspace.mjs` and the phase ranges in `borrowed.mjs:135`. *Reason:* it is the main path, it contradicts itself, and an incomplete ethics package costs weeks. [S7, S18] (inferred)
2. **Add a "Step 0: Team, supervisor and authorship" step.** Move the authorship agreement and the supervisor email there. *Reason:* the goal is groups of students. ICMJE says authorship should ideally be decided when planning the work [S3], and authorship conflict is a common reason student groups break up (inferred).
3. **Add AI-use guidance and an AI disclosure item.** Explain what AI may and may not do at each step: no authorship; humans responsible; writing help disclosed in the acknowledgments; AI used in data collection, analysis or figures described in the methods; disclosure in the cover letter; every reference checked. Name GAMER as the reporting guideline. [S3, S24, S25] *Reason:* the owner plans to connect Claude, ChatGPT and Gemini, so the site will encourage AI use. Without these rules it could steer students into undisclosed use or invented references (inferred).
4. **Make the statistical analysis plan its own deliverable** (a short SAP template with table shells, kept separate from the protocol). [S21] *Reason:* students most often lose control at analysis, and the site's own rubric depends on "the primary analysis matches the protocol" (inferred).

### Medium priority

5. **Make the data management plan its own deliverable** (template: storage, access, coding key, backup, retention, sharing). [S22, S4] *Reason:* today it is spread across three steps, and ethics committees ask for it in one place (inferred).
6. **Add the missing reporting-guideline extensions** to `guidelines.mjs`: RECORD (retrospective chart reviews), CROSS (surveys), CHERRIES with its reference, and TIDieR (any intervention). [S32–S35] *Reason:* chart reviews and surveys are probably the most common student designs (inferred).
7. **Update the appraisal tools:** PROBAST → PROBAST+AI (2025), and ROBINS-I → ROBINS-I version 2 (released 2025). [S29, S30]
8. **Move journal choice before Writing,** or split step 12 into "Choose a journal" (before Writing) and "Submit". *Reason:* the Writing step tells users to pick a journal first, but the journal step comes after it. [S26] (inferred)
9. **Add a prediction-model sample size route** (the Riley criteria), or at least link to it. [S31]
10. **Make pilots part of the approval:** state that a pilot on people needs ethics cover, and that amendments go to the committee before changes. (inferred)

### Low priority

11. Patient and public involvement (GRIPP2), as an optional note. [S36]
12. Other permissions besides ethics (site access, data owner). (inferred)
13. After acceptance (proofs, licence, fees) and after publication (corrections), as short notes. [S2] (inferred)
14. "Rejected? Next steps" box in Peer review: reformat, the next journal on the shortlist, a new cover letter. (inferred)
15. Integrity basics (fabrication, falsification, plagiarism, record keeping) as a short box in Step 0. [S37]

---

## 4. Content that is wrong or outdated

| Where | What it says | Problem | Fix |
|---|---|---|---|
| Step order, `journey.mjs` steps 04–07; `workspace.mjs` `must` rules | Ethics (05) before Sampling (06) and Tools (07) | Contradicts the Ethics plan ("Submit the protocol, the data collection forms and the consent form together") and the protocol rubric ("The sample size is justified") | Reorder as in gap 1 (inferred) |
| `workspace.mjs` ~line 140 | "Build the form in a tool you can use offline, such as Google Forms" | Google Forms is not an offline tool. Consumer form tools may also not be approved for identifiable health data at many institutions | Say: "KoboToolbox or REDCap work offline; use only a platform your institution approves for health data" (inferred) |
| `refs.mjs:40` (`helsinki2024`) | Citation text says JAMA 2025, but the link is `pubmed.ncbi.nlm.nih.gov/39616449/` | When fetched, that PubMed ID showed an editorial in *Medical Science Monitor*, not the JAMA statement. I could not confirm it a second way, so verify it | Link to the JAMA article: JAMA 2025;333(1):71–74, doi 10.1001/jama.2024.21972 [S18] |
| `pro.mjs:1–12` | Pro fast track uses CONSORT 2010 item numbers "which most journals still print" | CONSORT 2025 was published in April 2025 [S8]. By late 2026, staying on 2010 numbers is likely out of date (inferred) | Switch to CONSORT 2025 numbering, and keep 2010 as a footnote |
| `guidelines.mjs:13`, `designs.mjs:400` | Appraisal: "PROBAST" | Updated by PROBAST+AI, BMJ 2025;388:e082505 [S29] | Replace and add the reference |
| `systematic-review.mjs:242,250`; `guidelines.mjs:6`; `refs.mjs:32` | ROBINS-I (2016) | ROBINS-I version 2 was released in 2025 and covers immortal time bias [S30] | Name V2; keep the 2016 paper as background |
| `journey.mjs:310` | 10 events per variable for regression | Correct as a hedged rule of thumb for association models. For prediction models it is outdated [S31] | Add one line for prediction models pointing to the Riley criteria |
| `guidelines.mjs:9` | "CHERRIES for online surveys" | No reference; CROSS is missing | Add CHERRIES [S34] and CROSS [S33] |

Watch list (not wrong today): STROBE is still the 2007 statement [S9]; STARD is still 2015, with STARD-AI added in 2025 [S10]; PRISMA-ScR has an update in progress (inferred from search results). Re-check these every six months.

Checked and found correct: SPIRIT 2025 and CONSORT 2025 references; Declaration of Helsinki 2024 wording; ICMJE trial registration "before first enrolment"; PROSPERO not accepting scoping reviews; AI "cannot be authors"; ICMJE authorship criteria; preprint guidance.

---

## 5. Recommendations, limitations, success criteria

### Actionable recommendations (in order)
1. **Reorder and renumber the journey** to: 00 Team and authorship → 01 Question → 02 Literature → 03 Design and guideline → 04 Sample → 05 Variables and tools (draft) → 06 Analysis and data plans (SAP and DMP) → 07 Protocol → 08 Ethics and permissions → 09 Registration and pilot → 10 Data gathering → 11 Analysis → 12 Interpretation → 13 Choose journal → 14 Write → 15 Submit → 16 Peer review → 17 Share. Update `fit.mjs`, `workspace.mjs` (`must`), `borrowed.mjs` (phases and timeline weights), and `pro.mjs` to match. (inferred)
2. **Give every step one named output document** (question sheet, evidence table, design note, sample size sheet, data dictionary, SAP, DMP, protocol, approval letter, registration ID, locked dataset, results tables, manuscript, submission pack, response letter, lay summary). This fits the owner's earlier wish for about 10 subtasks per step, each with a box to receive the work. (inferred; the request comes from the owner's saved memory about the site)
3. **Add three templates:** SAP (with table shells), data management plan, and AI-use disclosure statement. [S21, S22, S25]
4. **Add an "AI at this step" box to every step,** with allowed uses, required checks and where to disclose. This is also where Claude, ChatGPT or Gemini could plug in later. [S3, S24, S25] (inferred)
5. **Apply the fixes in section 4** and add the missing references (RECORD, CROSS, CHERRIES, TIDieR, PROBAST+AI, ROBINS-I v2, Riley, Gamble SAP, FAIR, GAMER, COPE AI).
6. **Add a 6-monthly "guideline currency" check** against EQUATOR to the HQ backlog. (inferred)

### Limitations of this review
- I read the content files (`journey.mjs`, `systematic-review.mjs`, `workspace.mjs`, `fit.mjs`, `refs.mjs`, `guidelines.mjs`, `teams.mjs`, part of `pro.mjs`, the templates in `borrowed.mjs`, and `PLANS.md`). I skimmed `designs.mjs` and `guides.mjs`. I did **not** read the 17 design guides line by line, and I did not open the built pages, tools or scripts.
- I did not test the site in a browser. Functionality and UI belong to the other audits.
- Guideline versions were checked on the web on 2026-12-18. Some pages were cached copies. PubMed could not be queried directly (blocked host), so one link (Helsinki) is flagged for checking rather than confirmed wrong.
- "Best practice" here is international (ICMJE, EQUATOR, Cochrane, WHO, COPE). Local ethics committee rules and national data-protection law vary and were not reviewed.
- The step order and the priorities are my judgement (marked inferred). They are not taken from any single guideline.

### Measurable success criteria for the overhaul
1. **Order:** 0 steps whose `must` rules or plan text refer to an output from a later step (checked by a script over `workspace.mjs`).
2. **Coverage:** each of the 9 phases (0–8) in section 1 maps to at least one site step, and the high and medium gaps in section 3 are closed (target 10 of 10).
3. **Outputs:** 100% of journey steps name one output document, with a template or a work box for it.
4. **Currency:** every row in `guidelines.mjs` and every tool in the SR pathway matches the current EQUATOR or Cochrane version on the check date, with 0 outdated names (PROBAST, ROBINS-I v1, CONSORT 2010 numbering).
5. **References:** 100% of the links in `refs.mjs` resolve to the record named in their text (manual check of all 90+ entries, or a script against DOIs).
6. **AI:** every step has an "AI at this step" box, and the declarations list includes AI disclosure that matches ICMJE and COPE.
7. **User test (inferred target):** a group of 3–5 students with only a question reaches a supervisor-approved protocol and an ethics-ready package using only the site, and in a 10-question test after one week at least 80% can say what goes to the ethics committee and in what order.

---

## Sources

- S1 EQUATOR Network, library of reporting guidelines: https://www.equator-network.org/
- S2 ICMJE Recommendations (updated January 2026): https://www.icmje.org/recommendations/
- S3 ICMJE, Defining the role of authors and contributors (includes AI): https://www.icmje.org/recommendations/browse/roles-and-responsibilities/defining-the-role-of-authors-and-contributors.html
- S4 ICMJE, Clinical trial registration and data sharing statements: https://www.icmje.org/recommendations/browse/publishing-and-editorial-issues/clinical-trial-registration.html
- S5 ICMJE, Overlapping publications (preprints, duplicate submission, registry results): https://www.icmje.org/recommendations/browse/publishing-and-editorial-issues/overlapping-publications.html
- S6 Cochrane Handbook for Systematic Reviews of Interventions, version 6.5 (2024): https://www.cochrane.org/authors/handbooks-and-manuals/handbook/current
- S7 SPIRIT 2025 Statement, JAMA 2025;334(5):435-443: https://pubmed.ncbi.nlm.nih.gov/40294593/
- S8 CONSORT 2025 statement: https://pubmed.ncbi.nlm.nih.gov/40228833/
- S9 STROBE on EQUATOR: https://www.equator-network.org/reportingguidelines/strobe/
- S10 STARD 2015 and STARD-AI (Nature Medicine, 2025) on EQUATOR: https://www.equator-network.org/reporting-guidelines/stard/
- S11 PRISMA 2020, BMJ 2021;372:n71: https://doi.org/10.1136/bmj.n71
- S12 PRISMA-P 2015: https://doi.org/10.1186/2046-4053-4-1
- S13 CARE on EQUATOR: https://www.equator-network.org/reporting-guidelines/care/
- S14 SRQR: https://doi.org/10.1097/ACM.0000000000000388
- S15 PROSPERO relaunch, CRD York, March 2025: https://www.york.ac.uk/crd/news/2025/prosperoupdate/
- S16 Cornell evidence-synthesis guide (PROSPERO "does not accept scoping reviews"): https://guides.library.cornell.edu/evidence-synthesis/protocol
- S17 ClinicalTrials.gov: https://clinicaltrials.gov/ and WHO ICTRP: https://www.who.int/clinical-trials-registry-platform
- S18 WMA Declaration of Helsinki 2024, JAMA 2025;333(1):71-74: https://jamanetwork.com/journals/jama/fullarticle/2825290
- S21 Gamble C et al. Guidelines for the content of statistical analysis plans in clinical trials. JAMA 2017;318(23):2337-2343: https://doi.org/10.1001/jama.2017.18556
- S22 Wilkinson MD et al. The FAIR Guiding Principles. Sci Data 2016: https://www.nature.com/articles/sdata201618
- S23 CRediT (ANSI/NISO Z39.104-2022): https://credit.niso.org/
- S24 COPE position: Authorship and AI tools: https://publicationethics.org/guidance/cope-position/authorship-and-ai-tools
- S25 GAMER statement (BMJ Evid Based Med 2025), on EQUATOR: https://www.equator-network.org/reporting-guidelines/reporting-guideline-for-the-use-of-generative-artificial-intelligence-tools-in-medical-research-the-gamer-statement/
- S26 Think. Check. Submit.: https://thinkchecksubmit.org/ and DOAJ: https://doaj.org/
- S27 Grudniewicz A et al. Predatory journals: no definition, no defence. Nature 2019: https://media.nature.com/original/magazine-assets/d41586-019-03759-y/d41586-019-03759-y.pdf
- S28 Glasziou P, Chalmers I. Is 85% of health research really "wasted"? (BMJ blog, about Lancet 2009): https://blogs.bmj.com/bmj/2016/01/14/paul-glasziou-and-iain-chalmers-is-85-of-health-research-really-wasted/
- S29 Moons KGM et al. PROBAST+AI. BMJ 2025;388:e082505: https://ora.ox.ac.uk/objects/uuid:8b15c087-459b-43fa-ad03-1f66ed6ba370
- S30 Cochrane, Version 2 of the ROBINS-I tool (released 2025): https://www.cochrane.org/events/version-2-robins-i-tool
- S31 Riley RD et al. Calculating the sample size required for developing a clinical prediction model. BMJ 2020;368:m441: https://ora.ox.ac.uk/objects/uuid:58ce49ea-e020-433b-98ce-e89f40179714
- S32 RECORD statement (routinely collected data), PLoS Med 2015: https://pubmed.ncbi.nlm.nih.gov/26440803/
- S33 CROSS checklist for survey studies, J Gen Intern Med 2021: https://www.equator-network.org/reporting-guidelines/a-consensus-based-checklist-for-reporting-of-survey-studies-cross/
- S34 CHERRIES (internet e-surveys), JMIR 2004: https://pubmed.ncbi.nlm.nih.gov/15471760/
- S35 TIDieR, BMJ 2014;348:g1687: https://pubmed.ncbi.nlm.nih.gov/24609605/
- S36 GRIPP2 (patient and public involvement reporting), BMJ 2017;358:j3453: https://radar.brookes.ac.uk/radar/file/e0fff3b2-12d5-4e48-a75a-09c7a470bd21/1/bmj.j3453.full.pdf
- S37 ALLEA European Code of Conduct for Research Integrity, revised 2023: https://allea.org/code-of-conduct/
- S40 WHO ICTRP, Reporting on findings: https://www.who.int/tools/clinical-trials-registry-platform/reporting-on-findings
- Also relied on, as already cited in the site's `refs.mjs`: Hulley (FINER), CIOMS 2016, ASA p-value statement, Hill, Grimes and Schulz, STROBE explanation and elaboration.
