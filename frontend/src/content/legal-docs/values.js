// Values for the {{placeholders}} in the legal documents in this folder.
// Based on TheroGyan's apps/web/src/lib/legal.ts (LEGAL, version 2026-11-24).
// privacy.md, terms.md and cookies.md are copies of TheroGyan's apps/web/content/legal/*.md.
// Changed at ANAYA's request on 2026-12-02: the company is named "ANAYA Solutions" in the
// opening line of each document, every contact is info@anaya.uk and the website is anaya.uk.
// Product mentions of TheroGyan (and its app address) are unchanged.
export const LEGAL = {
  version: '2026-11-24',
  effective: '24 November 2026',
  company: 'ANAYASD LIMITED',
  companyNumber: '09674951',
  address: '15 Crabbe Crescent, Chesham, England, HP5 3DD',
  icoNumber: '[ICO registration number]',
  site: 'anaya.uk',
  app: 'echoloop.therogyan.com',
  supportEmail: 'info@anaya.uk',
  privacyEmail: 'info@anaya.uk',
  legalEmail: 'info@anaya.uk',
  securityEmail: 'info@anaya.uk',
  grievanceOfficer: '[name], Grievance Officer (India)',
  grievanceEmail: 'info@anaya.uk',
  trialDays: '15',
};

/** Titles and summaries, as in TheroGyan's LEGAL_DOCS. */
export const LEGAL_DOC_META = {
  terms: { title: 'Terms of Service', summary: 'The agreement between your organisation and ANAYA Solutions for using TheroGyan.' },
  privacy: { title: 'Privacy Policy', summary: 'What we collect about customers, website visitors and the people whose comments TheroGyan reads.' },
  cookies: { title: 'Cookie Policy', summary: 'The cookies TheroGyan uses, why, and how to change your choice.' },
};
