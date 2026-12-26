// @vitest-environment node
import { readFileSync } from 'fs';
import path from 'path';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';

const PDF_PATH = path.resolve(__dirname, '../../public/assets/2025candr.pdf');

/** Reads one page's text the way the viewer's search does: items joined in order. */
async function readPageText(pageNumber: number): Promise<string> {
  const pdf = await getDocument({ data: new Uint8Array(readFileSync(PDF_PATH)) }).promise;
  const page = await pdf.getPage(pageNumber);
  const { items } = await page.getTextContent();
  return items.map((item) => ('str' in item ? item.str : '')).join('');
}

describe('Covenants & Restrictions PDF', () => {
  it('has searchable text on a page that was scanned', async () => {
    expect(await readPageText(1)).toContain('Supplemental Declaration');
  });

  it('has searchable text in the body of the declaration', async () => {
    expect(await readPageText(8)).toContain('Assessable Property');
  });

  it('keeps words apart where a line wraps, so phrases can be found', async () => {
    expect(await readPageText(6)).toContain('including any improvements located thereon');
  });

  it('includes the backyard fence rule that is printed one letter per line', async () => {
    expect(await readPageText(32)).toContain('All backyard fences shall encompass the entire backyard');
  });
});
