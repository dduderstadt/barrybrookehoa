import { render, screen } from '@testing-library/react';
import Announcements from '@/app/Announcements';
import { ANNOUNCEMENTS } from '@/lib/constants';

const older = { title: 'Placeholder older', date: '2026-01-01', body: 'Older placeholder body.' };
const newer = { title: 'Placeholder newer', date: '2026-03-15', body: 'Newer placeholder body.' };

describe('Announcements', () => {
  it('shows the title, date, and body of an announcement', () => {
    render(<Announcements announcements={[older]} />);
    expect(screen.getByRole('heading', { level: 2, name: 'Announcements' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Placeholder older' })).toBeInTheDocument();
    expect(screen.getByText('January 1, 2026')).toBeInTheDocument();
    expect(screen.getByText('Older placeholder body.')).toBeInTheDocument();
  });

  it('lists the newest announcement first', () => {
    render(<Announcements announcements={[older, newer]} />);
    const titles = screen.getAllByRole('heading', { level: 3 }).map((heading) => heading.textContent);
    expect(titles).toEqual(['Placeholder newer', 'Placeholder older']);
  });

  it('renders nothing when there are no announcements', () => {
    const { container } = render(<Announcements announcements={[]} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('has a real YYYY-MM-DD date on every published announcement', () => {
    for (const { title, date } of ANNOUNCEMENTS) {
      const parsed = new Date(date);
      const normalized = Number.isNaN(parsed.getTime()) ? 'invalid' : parsed.toISOString().slice(0, 10);
      expect(normalized, `Check the date on "${title}"`).toBe(date);
    }
  });
});
