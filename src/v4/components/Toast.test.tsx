/**
 * QA Q33: a reversible toast stays for --toast-time so Undo can be reached. The token is declared on `.v4` (tokens.css),
 * not on <html>; reading it from the root gave nothing and every toast closed at once.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import { StoreContext, type Store, type Toast as ToastData } from '../store';
import { Toast } from './Toast';

function mount(toast: ToastData, time: string) {
  const closeToast = vi.fn();
  const store = { toast, closeToast } as unknown as Store;
  render(
    <div className="v4" style={{ '--toast-time': time } as React.CSSProperties}>
      <StoreContext.Provider value={store}><Toast /></StoreContext.Provider>
    </div>
  );
  return closeToast;
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { cleanup(); vi.useRealTimers(); });

describe('Toast', () => {
  it('keeps an Undo toast open until --toast-time has passed', () => {
    const closeToast = mount({ id: 1, message: 'Acme marked needs info', undo: () => {} }, '7000ms');
    act(() => { vi.advanceTimersByTime(6900); });
    expect(closeToast).not.toHaveBeenCalled();
    expect(screen.getByRole('button', { name: 'Undo' })).toBeTruthy();
    act(() => { vi.advanceTimersByTime(200); });
    expect(closeToast).toHaveBeenCalledTimes(1);
  });

  it('reads the time from the .v4 token rather than a fixed number', () => {
    const closeToast = mount({ id: 2, message: 'Saved', undo: () => {} }, '3000ms');
    act(() => { vi.advanceTimersByTime(2900); });
    expect(closeToast).not.toHaveBeenCalled();
    act(() => { vi.advanceTimersByTime(200); });
    expect(closeToast).toHaveBeenCalledTimes(1);
  });
});
