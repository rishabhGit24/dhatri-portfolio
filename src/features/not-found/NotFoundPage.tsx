import { Link } from 'react-router-dom';

import { SiteHeader } from '@/components/layout/SiteHeader/SiteHeader';
import styles from './NotFoundPage.module.css';

export function NotFoundPage() {
  return (
    <div>
      <SiteHeader />
      <main className={styles.main}>
        <h1 className={styles.title}>Oops, this page wandered off.</h1>
        <Link to="/" className={styles.link}>
          Take me home
        </Link>
      </main>
    </div>
  );
}
