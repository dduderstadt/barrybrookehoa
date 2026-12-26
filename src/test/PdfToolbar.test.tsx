import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PdfToolbar, { type PdfToolbarActions } from '@/app/documents/candr/PdfToolbar';
import type { ViewerState } from '@/app/documents/candr/pdfTypes';

const baseState: ViewerState = {
  page: 2,
  pageCount: 43,
  scale: 1.2,
  scaleValue: 'page-width',
  scrollMode: 0,
  spreadMode: 0,
};

function renderToolbar({ state = {}, isReady = true }: { state?: Partial<ViewerState>; isReady?: boolean } = {}) {
  const actions = {
    goToPage: vi.fn(),
    previousPage: vi.fn(),
    nextPage: vi.fn(),
    zoomIn: vi.fn(),
    zoomOut: vi.fn(),
    setZoom: vi.fn(),
    rotate: vi.fn(),
    setScrollMode: vi.fn(),
    setSpreadMode: vi.fn(),
    setHandTool: vi.fn(),
    toggleThumbnails: vi.fn(),
    toggleSearch: vi.fn(),
    toggleDarkTheme: vi.fn(),
    toggleFullScreen: vi.fn(),
    openFile: vi.fn(),
    print: vi.fn(),
    showProperties: vi.fn(),
  } satisfies PdfToolbarActions;
  render(
    <PdfToolbar
      state={{ ...baseState, ...state }}
      actions={actions}
      downloadUrl="/assets/example.pdf"
      fileName="example.pdf"
      isReady={isReady}
      isPrinting={false}
      isDark={false}
      isHandTool={false}
      areThumbnailsOpen={false}
      isSearchOpen={false}
      canFullScreen
    />,
  );
  return actions;
}

describe('PdfToolbar', () => {
  it('shows the current page and page count', () => {
    renderToolbar();
    expect(screen.getByLabelText('Enter a page number')).toHaveValue('2');
    expect(screen.getByText('/ 43')).toBeVisible();
  });

  it('goes to a typed page number', async () => {
    const actions = renderToolbar();
    const input = screen.getByLabelText('Enter a page number');
    await userEvent.clear(input);
    await userEvent.type(input, '17{Enter}');
    expect(actions.goToPage).toHaveBeenCalledExactlyOnceWith(17);
  });

  it.each(['0', '44', 'abc'])('ignores the invalid page number %s', async (value) => {
    const actions = renderToolbar();
    const input = screen.getByLabelText('Enter a page number');
    await userEvent.clear(input);
    await userEvent.type(input, `${value}{Enter}`);
    expect(actions.goToPage).not.toHaveBeenCalled();
    expect(input).toHaveValue('2');
  });

  it('disables page buttons at the ends of the document', () => {
    renderToolbar({ state: { page: 43 } });
    expect(screen.getByRole('button', { name: 'Next page' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
  });

  it('changes the zoom from the list', async () => {
    const actions = renderToolbar();
    await userEvent.selectOptions(screen.getByLabelText('Zoom document'), 'Page fit');
    expect(actions.setZoom).toHaveBeenCalledWith('page-fit');
  });

  it('shows a percentage when the zoom is not one of the listed choices', () => {
    renderToolbar({ state: { scale: 1.32, scaleValue: '1.32' } });
    expect(screen.getByLabelText('Zoom document')).toHaveDisplayValue('132%');
  });

  it('links Download to the open document', () => {
    renderToolbar();
    const link = screen.getByRole('link', { name: 'Download' });
    expect(link).toHaveAttribute('href', '/assets/example.pdf');
    expect(link).toHaveAttribute('download', 'example.pdf');
  });

  it('opens a file chosen by the visitor', async () => {
    const actions = renderToolbar();
    const file = new File(['%PDF-'], 'mine.pdf', { type: 'application/pdf' });
    await userEvent.upload(screen.getByTestId('open-file-input'), file);
    expect(actions.openFile).toHaveBeenCalledWith(file);
  });

  it.each([
    ['Last page', 'goToPage', 43],
    ['Rotate clockwise', 'rotate', 90],
    ['Rotate counterclockwise', 'rotate', -90],
    ['Hand tool', 'setHandTool', true],
    ['Horizontal scrolling', 'setScrollMode', 1],
    ['Dual page with cover', 'setSpreadMode', 2],
  ] as const)('runs %s from the menu and closes it', async (label, action, argument) => {
    const actions = renderToolbar();
    await userEvent.click(screen.getByRole('button', { name: 'More actions' }));
    await userEvent.click(screen.getByRole('button', { name: label }));
    expect(actions[action]).toHaveBeenCalledWith(argument);
    expect(screen.queryByRole('button', { name: label })).not.toBeInTheDocument();
  });

  it('closes the menu with Escape', async () => {
    renderToolbar();
    const toggle = screen.getByRole('button', { name: 'More actions' });
    await userEvent.click(toggle);
    await userEvent.keyboard('{Escape}');
    expect(toggle).toHaveAttribute('aria-expanded', 'false');
    expect(toggle).toHaveFocus();
  });

  it('still allows downloading before the document is ready', () => {
    renderToolbar({ isReady: false });
    expect(screen.getByRole('button', { name: 'Print' })).toBeDisabled();
    expect(screen.getByRole('link', { name: 'Download' })).toBeVisible();
  });
});
