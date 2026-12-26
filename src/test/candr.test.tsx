import { render, screen } from '@testing-library/react';
import CandrPage from '@/app/documents/candr/page';

// PDF.js needs a real browser, so the page is tested without the viewer itself.
vi.mock('next/dynamic', () => ({
  default: () => function MockPdfViewer({ url, fileName }: { url: string; fileName: string }) {
    return <a href={url}>{fileName}</a>;
  },
}));

describe('Covenants & Restrictions page', () => {
  it('shows the covenants document in the viewer', () => {
    render(<CandrPage />);
    expect(screen.getByRole('heading', { name: 'Covenants & Restrictions' })).toBeVisible();
    expect(screen.getByRole('link', { name: '2025candr.pdf' })).toHaveAttribute('href', '/assets/2025candr.pdf');
  });

  it('back arrow links to the Documents hub', () => {
    render(<CandrPage />);
    expect(screen.getByRole('link', { name: 'Back to Documents' })).toHaveAttribute('href', '/documents');
  });
});
