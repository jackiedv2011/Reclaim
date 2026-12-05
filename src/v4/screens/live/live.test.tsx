import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { parseCsv } from '@/lib/csv';
import { mergeImport } from '@/ledger/store';
import { AccountSettings } from './AccountSettings';
import { Audits } from './Audits';
import { Plans } from './Plans';
import { Reports } from './Reports';

afterEach(() => { cleanup(); vi.unstubAllGlobals(); });

const env = () => mergeImport(null, {
  sourceLabel: 'may.csv', mode: 'upload',
  parsed: parseCsv([
    'vendor,invoice_number,invoice_date,payment_date,invoice_amount,amount_paid',
    'Alpha,A-1,2025-01-01,2025-01-10,1000,1000',
    'Alpha,A-1,2025-01-01,2025-01-20,1000,1000',
    'Beta,B-1,2025-02-01,2025-02-10,500,500',
  ].join('\n')),
});

describe('V4 live pages', () => {
  it('Audits lists the open audit, its source, and removes a file only after confirming', () => {
    const e = env();
    const onRemoveImport = vi.fn();
    const onOpenProject = vi.fn();
    render(<Audits env={e} projects={[{ id: 'p1', name: 'May books', sourceLabel: 'may.csv', recordCount: 3, openCaseCount: 1, flaggedValue: 1000, updatedAt: Date.UTC(2025, 4, 1) } as never]}
      activeProjectId="p1" sampleSession={false} onOpenProject={onOpenProject} onStartAudit={() => {}} onAddRecords={() => {}} onRunSample={() => {}} onRemoveImport={onRemoveImport} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open May books audit' }));
    expect(onOpenProject).toHaveBeenCalledWith('p1');
    fireEvent.click(screen.getByRole('button', { name: 'Remove may.csv from this audit' }));
    expect(onRemoveImport).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Remove this file' }));
    expect(onRemoveImport).toHaveBeenCalledWith(e.imports[0]!.id);
  });

  it('Reports shows the audit figures and every check', () => {
    render(<Reports env={env()} />);
    expect(screen.getByText('Payment records').nextSibling).toHaveTextContent('3');
    expect(screen.getByRole('heading', { name: 'By check' })).toBeInTheDocument();
  });

  it('Plans lists the three plans and confirms Free in place', () => {
    const onStartAudit = vi.fn();
    render(<Plans onStartAudit={onStartAudit} />);
    expect(screen.getByTestId('plans-growth')).toHaveTextContent('$15 / month');
    fireEvent.click(screen.getByRole('button', { name: 'You’re on Free' }));
    fireEvent.click(screen.getByRole('button', { name: /Upload a ledger/ }));
    expect(onStartAudit).toHaveBeenCalled();
  });

  it('Plans: Growth and Flat continue to checkout, via sign-up for someone without an account', () => {
    const location = { href: '' };
    vi.stubGlobal('location', location);
    render(<Plans onStartAudit={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: /Continue with Growth/ }));
    expect(location.href).toBe(`/signup?next=${encodeURIComponent('/checkout?plan=growth')}`);
    fireEvent.click(screen.getByRole('button', { name: /Continue with Flat/ }));
    expect(location.href).toBe(`/signup?next=${encodeURIComponent('/checkout?plan=flat')}`);
  });

  it('Settings shows a guest only real settings, and changes the theme through the host', () => {
    const onThemeChange = vi.fn();
    render(<AccountSettings env={env()} onClear={() => {}} theme="system" resolvedTheme="light" onThemeChange={onThemeChange} />);
    expect(screen.getByText('You’re in a guest session')).toBeInTheDocument();
    expect(screen.queryByLabelText('Business name')).toBeNull();
    fireEvent.change(screen.getByLabelText('Theme'), { target: { value: 'dark' } });
    expect(onThemeChange).toHaveBeenCalledWith('dark');
    expect(screen.queryByText(/Proof before|Business hours|Monthly/)).toBeNull();
  });
});
