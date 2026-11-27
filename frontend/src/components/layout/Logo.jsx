import { Link } from 'react-router';
import styles from './Logo.module.css';
import { withBase } from '@/lib/base';

/**
 * ANAYA Solutions logo linking to the home page.
 * Both versions are rendered and CSS shows the one for the current theme, so
 * the logo is right on first paint and never flickers when the theme changes.
 */
export default function Logo({ height = 32, className }) {
  const width = Math.round((height * 228) / 60);
  return (
    <Link to="/" className={`${styles.logo} ${className ?? ''}`} aria-label="ANAYA Solutions — home">
      <img className={styles.onDark} src={withBase('/images/brand/anaya-logo.svg')} alt="" width={width} height={height} />
      <img className={styles.onLight} src={withBase('/images/brand/anaya-logo-light-bg.svg')} alt="" width={width} height={height} />
    </Link>
  );
}
