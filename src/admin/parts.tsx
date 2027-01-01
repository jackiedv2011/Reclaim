import type { ReactNode } from 'react'

/** A page's title row, as every page of the workspace has. */
export const Head = ({ title, sub, children }: { title: string; sub?: ReactNode; children?: ReactNode }) => (
  <header className="phead">
    <div className="trow">
      <h1>{title}</h1>
      {children && <div className="acts">{children}</div>}
    </div>
    {sub && <p className="hv-meta">{sub}</p>}
  </header>
)

/** Home's figure card. A link when it opens the list behind the number. */
export function Figure({ label, value, sub, href, live = false }: { label: string; value: ReactNode; sub: ReactNode; href?: string; live?: boolean }) {
  const inside = (
    <>
      <span className="lbl">{live && <i className="adm-live" aria-hidden="true" />}{label}</span>
      <span className="val">{value}</span>
      <span className="sub">{sub}</span>
    </>
  )
  return href ? <a className="h-card hv-fig" href={href}>{inside}</a> : <div className="h-card hv-fig adm-still">{inside}</div>
}

export const Section = ({ title, cap, children, action, className = '' }: { title: string; cap?: ReactNode; children: ReactNode; action?: ReactNode; className?: string }) => (
  <section className={`h-card hv-card ${className}`}>
    <h2 className="hv-h2">{title}{action}</h2>
    {cap ? <p className="hv-cap">{cap}</p> : <div className="adm-gap" />}
    {children}
  </section>
)

/** A table that scrolls inside itself on a narrow screen. */
export const TableBox = ({ children }: { children: ReactNode }) => <div className="adm-scroll">{children}</div>
