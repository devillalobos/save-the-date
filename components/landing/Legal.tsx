import Link from 'next/link';
import '../../app/landing.css';

export default function Legal({ title, updated, children }: { title: string; updated: string; children: React.ReactNode }) {
  return (
    <div className="lp legal">
      <div className="wrap">
        <nav>
          <Link href="/" className="brand">saveourdate</Link>
        </nav>
        <main>
          <h1>{title}</h1>
          <p className="upd">Last updated: {updated}</p>
          {children}
        </main>
      </div>
      <footer>
        <div className="wrap">
          <span>saveourdate</span>
          <span><Link href="/privacy">Privacy</Link> · <Link href="/terms">Terms</Link></span>
        </div>
      </footer>
    </div>
  );
}
