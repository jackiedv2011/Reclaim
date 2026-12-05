// Page title row (28 / 400 top-left, sub-line on the same baseline, actions right) and the underline tab row.
import type { ReactNode } from 'react';

export function PageTitle({ title, sub, actions }: { title: ReactNode; sub?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="trow">
      <h1>{title}</h1>
      {sub && <span className="sub">{sub}</span>}
      {actions && <div className="acts">{actions}</div>}
    </div>
  );
}

export type TabDef = { id: string; label: string; count?: number; href: string };

export function Tabs({ tabs, current }: { tabs: TabDef[]; current: string }) {
  return (
    <nav className="tabs">
      {tabs.map((t) => (
        <a key={t.id} href={t.href} className={t.id === current ? 'on' : ''} aria-current={t.id === current ? 'page' : undefined}>
          {t.label}
          {!!t.count && <span className="ct">{t.count}</span>}
        </a>
      ))}
    </nav>
  );
}
