import { useEffect, useState } from 'react';
import Icon from '@/components/ui/Icon';
import { getTheme, setTheme } from '@/lib/theme';
import { cx } from '@/lib/utils';
import styles from './ThemeToggle.module.css';

/**
 * Dark / light theme switch. Both icons are rendered and CSS shows the right
 * one from html[data-theme], so the button is correct on first paint (the
 * pre-rendered HTML doesn't know the visitor's saved theme).
 * @param {{ withLabel?: boolean, className?: string }} props
 */
export default function ThemeToggle({ withLabel = false, className }) {
  const [theme, setThemeState] = useState('dark');

  useEffect(() => {
    setThemeState(getTheme());
    const onChange = (e) => setThemeState(e.detail);
    window.addEventListener('anaya:themechange', onChange);
    return () => window.removeEventListener('anaya:themechange', onChange);
  }, []);

  const next = theme === 'light' ? 'dark' : 'light';
  const label = `Switch to ${next} theme`;

  return (
    <button
      type="button"
      className={cx(styles.toggle, withLabel && styles.withLabel, className)}
      onClick={() => setTheme(getTheme() === 'light' ? 'dark' : 'light')}
      aria-label={withLabel ? undefined : label}
      title={label}
    >
      <span className={styles.icons} aria-hidden="true">
        <Icon name="Moon" size={18} className={styles.moon} />
        <Icon name="Sun" size={18} className={styles.sun} />
      </span>
      {withLabel && (
        <span>
          <span className={styles.darkText}>Light theme</span>
          <span className={styles.lightText}>Dark theme</span>
        </span>
      )}
    </button>
  );
}
