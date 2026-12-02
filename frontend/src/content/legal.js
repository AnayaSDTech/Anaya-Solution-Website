// Legal pages.
// Privacy Policy, Terms of Service and Cookie Policy are verbatim copies of TheroGyan's
// legal documents (src/content/legal-docs/*.md, with {{placeholders}} filled from
// legal-docs/values.js), at ANAYA's request on 2026-12-02: "copy the complete pages,
// including TheroGyan name and every content, don't update anything".
// `markdown` names the file in src/content/legal-docs that holds the text.

import { LEGAL, LEGAL_DOC_META } from './legal-docs/values.js';

const fromTheroGyan = (key) => ({
  title: LEGAL_DOC_META[key].title,
  description: LEGAL_DOC_META[key].summary,
  markdown: key,
  meta: `Version ${LEGAL.version}. Effective ${LEGAL.effective}. ${LEGAL.company}.`,
  metaEmail: LEGAL.legalEmail,
});

export const legalDocs = {
  privacy: fromTheroGyan('privacy'),
  cookies: fromTheroGyan('cookies'),
  terms: fromTheroGyan('terms'),
  // Accessibility Statement removed on 2026-12-02 at ANAYA's request (not legally required for
  // a private company's website). To bring it back: add an entry here with `sections`, a
  // routes/accessibility.jsx that renders <LegalPage>, the route in routes.js, '/accessibility'
  // in react-router.config.js prerender, and the footer link in navigation.js.
};
