import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PdfFindBar from '@/app/documents/candr/PdfFindBar';
import type { FindResult } from '@/app/documents/candr/pdfTypes';

function renderFindBar(query: string, result: FindResult) {
  const handlers = { onQueryChange: vi.fn(), onNext: vi.fn(), onPrevious: vi.fn(), onClose: vi.fn() };
  render(<PdfFindBar query={query} result={result} {...handlers} />);
  return handlers;
}

describe('PdfFindBar', () => {
  it('shows which match is highlighted and steps through matches', async () => {
    const handlers = renderFindBar('fence', { current: 2, total: 5, isSearching: false });
    expect(screen.getByRole('status')).toHaveTextContent('2 of 5');
    await userEvent.click(screen.getByRole('button', { name: 'Next match' }));
    await userEvent.click(screen.getByRole('button', { name: 'Previous match' }));
    expect(handlers.onNext).toHaveBeenCalledOnce();
    expect(handlers.onPrevious).toHaveBeenCalledOnce();
  });

  it('says when nothing matches', () => {
    renderFindBar('zebra', { current: 0, total: 0, isSearching: false });
    expect(screen.getByRole('status')).toHaveTextContent('No matches');
    expect(screen.getByRole('button', { name: 'Next match' })).toBeDisabled();
  });

  it('supports Enter, Shift+Enter and Escape', async () => {
    const handlers = renderFindBar('fence', { current: 1, total: 5, isSearching: false });
    expect(screen.getByLabelText('Search this document')).toHaveFocus();
    await userEvent.keyboard('{Enter}');
    expect(handlers.onNext).toHaveBeenCalledOnce();
    await userEvent.keyboard('{Shift>}{Enter}{/Shift}');
    expect(handlers.onPrevious).toHaveBeenCalledOnce();
    await userEvent.keyboard('{Escape}');
    expect(handlers.onClose).toHaveBeenCalledOnce();
  });
});
