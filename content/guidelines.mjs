import { R } from './refs.mjs';

export const guidelines = [
  { design: '[Randomized controlled trial](@design:rct)', reporting: 'CONSORT 2025; TIDieR to describe the intervention', protocol: 'SPIRIT 2025', appraisal: 'Cochrane RoB 2', refs: [R.consort2025, R.spirit2025, R.rob2, R.tidier] },
  { design: 'Pilot or feasibility trial', reporting: 'CONSORT extension for pilot and feasibility trials', protocol: 'SPIRIT 2025', appraisal: 'Cochrane RoB 2 (for the randomized parts)', refs: [R.consortPilot] },
  { design: '[Quasi-experimental study](@design:quasi-experimental)', reporting: 'TREND (non-randomized evaluations); STROBE items are often used too; TIDieR to describe the intervention', protocol: '–', appraisal: 'ROBINS-I version 2; JBI checklist for quasi-experimental studies', refs: [R.robinsI2, R.robinsI, R.jbi, R.tidier] },
  { design: '[Cohort study](@design:cohort)', reporting: 'STROBE (cohort checklist)', protocol: '–', appraisal: 'Newcastle-Ottawa Scale; ROBINS-E (exposures); JBI or CASP checklists', refs: [R.strobe, R.strobeEE, R.casp] },
  { design: '[Case-control study](@design:case-control)', reporting: 'STROBE (case-control checklist)', protocol: '–', appraisal: 'Newcastle-Ottawa Scale; JBI or CASP checklists', refs: [R.strobe] },
  { design: '[Cross-sectional study](@design:cross-sectional)', reporting: 'STROBE (cross-sectional checklist); CROSS for surveys; CHERRIES for online surveys', protocol: '–', appraisal: 'JBI checklist for analytical cross-sectional studies; AXIS', refs: [R.strobe, R.cross, R.cherries, R.jbi] },
  { design: 'Study using routinely collected health data, including a retrospective chart review', reporting: 'RECORD (an extension of STROBE)', protocol: '–', appraisal: 'The tool for the underlying design (cohort, case-control or cross-sectional)', refs: [R.record, R.strobe] },
  { design: '[Systematic review and meta-analysis](@design:systematic-review)', reporting: 'PRISMA 2020 (with PRISMA-S for the search)', protocol: 'PRISMA-P; register on PROSPERO', appraisal: 'AMSTAR 2; ROBIS', refs: [R.prisma2020, R.prismaS, R.prismaP, R.amstar2] },
  { design: '[Scoping review](@design:scoping-review)', reporting: 'PRISMA-ScR', protocol: 'JBI scoping review guidance; register on OSF', appraisal: 'Not usually appraised for risk of bias', refs: [R.prismaScR, R.arksey] },
  { design: '[Diagnostic accuracy study](@design:diagnostic-accuracy)', reporting: 'STARD 2015', protocol: '–', appraisal: 'QUADAS-2', refs: [R.stard, R.quadas2] },
  { design: '[Prediction model study](@design:prediction-model)', reporting: 'TRIPOD+AI', protocol: '–', appraisal: 'PROBAST+AI', refs: [R.tripodAI, R.probastAi] },
  { design: '[Case report](@design:case-report)', reporting: 'CARE', protocol: '–', appraisal: 'JBI checklist for case reports', refs: [R.care, R.jbi] },
  { design: '[Case series](@design:case-series)', reporting: 'No single standard; CARE items and the Murad et al. framework are often used', protocol: '–', appraisal: 'JBI checklist for case series; Murad et al. tool', refs: [R.muradCase] },
  { design: '[Qualitative study](@design:qualitative)', reporting: 'COREQ (interviews and focus groups) or SRQR', protocol: '–', appraisal: 'CASP qualitative checklist; JBI checklist', refs: [R.coreq, R.srqr, R.casp] },
  { design: '[Clinical audit or quality improvement](@design:clinical-audit)', reporting: 'SQUIRE 2.0', protocol: '–', appraisal: 'Local audit standards', refs: [R.squire] },
  { design: '[Health economic evaluation](@design:economic-evaluation)', reporting: 'CHEERS 2022', protocol: '–', appraisal: 'CHEC list; Drummond checklist', refs: [R.cheers, R.drummond] },
  { design: '[Umbrella review](@design:umbrella-review)', reporting: 'PRIOR', protocol: 'Register on PROSPERO', appraisal: 'AMSTAR 2 or ROBIS for the included reviews', refs: [R.prior, R.robis] },
  { design: '[Mixed methods study](@design:mixed-methods)', reporting: 'GRAMMS', protocol: '–', appraisal: 'Mixed Methods Appraisal Tool (MMAT)', refs: [R.gramms, R.mmat] },
  { design: '[Ecological study](@design:ecological)', reporting: 'STROBE items, adapted to group-level data', protocol: '–', appraisal: 'No widely agreed tool; judge confounding and the ecological fallacy', refs: [R.morgenstern] },
];
