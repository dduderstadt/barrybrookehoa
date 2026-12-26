/** Values match ScrollMode in pdfjs-dist/web/pdf_viewer. */
export const SCROLL_MODES = [
  { value: 3, label: "Page scrolling" },
  { value: 0, label: "Vertical scrolling" },
  { value: 1, label: "Horizontal scrolling" },
  { value: 2, label: "Wrapped scrolling" },
] as const;

/** Values match SpreadMode in pdfjs-dist/web/pdf_viewer. */
export const SPREAD_MODES = [
  { value: 0, label: "Single page" },
  { value: 1, label: "Dual page" },
  { value: 2, label: "Dual page with cover" },
] as const;

/** Zoom choices, using the scale names and numbers that PDF.js understands. */
export const ZOOM_OPTIONS = [
  { value: "page-actual", label: "Actual size" },
  { value: "page-fit", label: "Page fit" },
  { value: "page-width", label: "Page width" },
  { value: "0.5", label: "50%" },
  { value: "0.75", label: "75%" },
  { value: "1", label: "100%" },
  { value: "1.25", label: "125%" },
  { value: "1.5", label: "150%" },
  { value: "2", label: "200%" },
  { value: "3", label: "300%" },
  { value: "4", label: "400%" },
] as const;

export interface ViewerState {
  page: number;
  pageCount: number;
  /** Current zoom as a number, where 1 is 100%. */
  scale: number;
  /** The named or numeric zoom choice in use, such as "page-width" or "1.5". */
  scaleValue: string;
  scrollMode: number;
  spreadMode: number;
}

export interface FindResult {
  /** The highlighted match, counting from 1. */
  current: number;
  total: number;
  isSearching: boolean;
}
