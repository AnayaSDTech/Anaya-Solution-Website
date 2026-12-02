import { Fragment } from 'react';
import { Link } from 'react-router';
import PageHero from './PageHero';
import Section from '@/components/ui/Section';
import Icon from '@/components/ui/Icon';
import { site, isSupplied } from '@/content/site';
import { Markdown } from '@/lib/markdown';
import styles from './LegalPage.module.css';

/** Inline text: **bold**, `code` and [text](href). Internal links (/...) use the router. */
function Inline({ text }) {
  const parts = String(text).split(/(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
    if (part.startsWith('`') && part.endsWith('`')) return <code key={i}>{part.slice(1, -1)}</code>;
    const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (link) {
      const [, label, href] = link;
      if (href.startsWith('/')) return <Link key={i} to={href}>{label}</Link>;
      const external = /^https?:/.test(href);
      return (
        <a key={i} href={href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
          {label}
          {external && <span className="visually-hidden"> (opens in a new tab)</span>}
        </a>
      );
    }
    return <Fragment key={i}>{part}</Fragment>;
  });
}

/** One content block: paragraph string, list, table, sub-heading or note. */
function Block({ block }) {
  if (typeof block === 'string') return <p><Inline text={block} /></p>;
  if (block.subheading) return <h3>{block.subheading}</h3>;
  if (block.note) {
    return (
      <p className={styles.note}>
        <Icon name="FileText" size={18} />
        <span><Inline text={block.note} /></span>
      </p>
    );
  }
  if (block.list) {
    return (
      <ul className={styles.list}>
        {block.list.map((item) => (
          <li key={item}><Inline text={item} /></li>
        ))}
      </ul>
    );
  }
  if (block.table) {
    return (
      <div className={styles.tableWrap} role="region" aria-label="Table" tabIndex={0}>
        <table className={styles.table}>
          <thead>
            <tr>{block.table.head.map((h) => <th key={h} scope="col">{h}</th>)}</tr>
          </thead>
          <tbody>
            {block.table.rows.map((row) => (
              <tr key={row[0]}>
                {row.map((cell, i) => (i === 0 ? <th key={i} scope="row"><Inline text={cell} /></th> : <td key={i}><Inline text={cell} /></td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }
  return null;
}

// The verbatim legal documents (src/content/legal-docs/*.md), bundled as text at build time.
const MARKDOWN = import.meta.glob('../../content/legal-docs/*.md', { query: '?raw', import: 'default', eager: true });
const markdownFor = (name) => MARKDOWN[`../../content/legal-docs/${name}.md`] ?? '';

/** A document copied from TheroGyan: rendered from its Markdown, title line removed (as in the original). */
function MarkdownLegalPage({ doc, slug }) {
  const source = markdownFor(doc.markdown).replace(/^# .*\r?\n/, '');
  return (
    <>
      <PageHero
        title={doc.title}
        size="compact"
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: doc.title, to: slug },
        ]}
      />
      <Section tone="paper" container="narrow" alt>
        <article className={`${styles.body} ${styles.md} ${styles.page}`}>
          <p className={styles.meta}>
            {doc.meta} <a href={`mailto:${doc.metaEmail}`}>{doc.metaEmail}</a>
          </p>
          <Markdown source={source} classNames={{ table: styles.tableWrap, note: styles.mdNote }} />
        </article>
      </Section>
    </>
  );
}

/**
 * Legal document layout. Approved text is supplied as `sections` (each with
 * `blocks`, or plain `paragraphs`); until then a clear "being finalised"
 * notice is shown instead of placeholder text.
 */
export default function LegalPage({ doc, slug }) {
  if (doc.markdown) return <MarkdownLegalPage doc={doc} slug={slug} />;
  const hasText = doc.sections?.length > 0;
  return (
    <>
      <PageHero
        title={doc.title}
        size="compact"
        breadcrumbs={[
          { label: 'Home', to: '/' },
          { label: doc.title, to: slug },
        ]}
        lead={doc.lastUpdated ? `Last updated ${doc.lastUpdated}` : undefined}
      />
      <Section tone="paper" container="narrow" alt>
        <div className={`${styles.body} ${styles.page}`}>
          {doc.intro && <p className={styles.intro}><Inline text={doc.intro} /></p>}

          {hasText ? (
            doc.sections.map((s) => (
              <section key={s.heading} className={styles.section}>
                <h2>{s.heading}</h2>
                {(s.blocks ?? s.paragraphs ?? []).map((b, i) => (
                  <Block key={i} block={b} />
                ))}
              </section>
            ))
          ) : (
            <div className={styles.notice} role="note">
              <Icon name="FileText" size={22} />
              <p>
                Our full {doc.title.toLowerCase()} is being finalised and will be published here shortly. If you
                have any questions in the meantime, please contact us at{' '}
                <a href={`mailto:${site.email}`}>{site.email}</a>.
              </p>
            </div>
          )}

          {slug === '/legal/terms' && (
            <section className={styles.section} aria-labelledby="company-info">
              <h2 id="company-info">Company information</h2>
              <p>
                {site.name} is a trading name of {site.legalName}, company number {site.companyNumber}
                {isSupplied(site.registeredIn) ? `, registered in ${site.registeredIn}` : ''}.
                {isSupplied(site.registeredOffice) ? ` Registered office: ${site.registeredOffice}.` : ''}
              </p>
              <p>
                Email: <a href={`mailto:${site.email}`}>{site.email}</a> · Phone:{' '}
                <a href={site.phone.href}>{site.phone.display}</a>
              </p>
            </section>
          )}
        </div>
      </Section>
    </>
  );
}
