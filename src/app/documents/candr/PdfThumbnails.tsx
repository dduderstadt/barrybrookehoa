"use client";
import { useEffect, useRef } from "react";
import type { PDFDocumentProxy, RenderTask } from "pdfjs-dist";

const THUMBNAIL_WIDTH = 100;

interface PdfThumbnailProps {
  pdf: PDFDocumentProxy;
  pageNumber: number;
  isCurrent: boolean;
  onSelect: (pageNumber: number) => void;
}

function PdfThumbnail({ pdf, pageNumber, isCurrent, onSelect }: PdfThumbnailProps) {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Draw the page only once its thumbnail scrolls into view.
  useEffect(() => {
    const button = buttonRef.current;
    const canvas = canvasRef.current;
    if (!button || !canvas) return;

    let isCancelled = false;
    let renderTask: RenderTask | undefined;

    const draw = async () => {
      const page = await pdf.getPage(pageNumber);
      if (isCancelled) return;
      const pixelWidth = THUMBNAIL_WIDTH * window.devicePixelRatio;
      const viewport = page.getViewport({ scale: pixelWidth / page.getViewport({ scale: 1 }).width });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      renderTask = page.render({ canvas, viewport });
      await renderTask.promise;
    };

    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      // A cancelled or failed thumbnail stays blank; its page number still works.
      draw().catch(() => undefined);
    });
    observer.observe(button);

    return () => {
      isCancelled = true;
      observer.disconnect();
      renderTask?.cancel();
    };
  }, [pdf, pageNumber]);

  useEffect(() => {
    if (isCurrent) buttonRef.current?.scrollIntoView({ block: "nearest" });
  }, [isCurrent]);

  return (
    <li>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => onSelect(pageNumber)}
        aria-label={`Go to page ${pageNumber}`}
        aria-current={isCurrent ? "page" : undefined}
        className="flex w-full flex-col items-center gap-1 rounded p-2 text-xs hover:bg-brand/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand aria-[current=page]:bg-brand/30"
      >
        <canvas ref={canvasRef} className="min-h-32 w-[100px] bg-white shadow" />
        {pageNumber}
      </button>
    </li>
  );
}

interface PdfThumbnailsProps {
  pdf: PDFDocumentProxy;
  currentPage: number;
  onSelect: (pageNumber: number) => void;
}

export default function PdfThumbnails({ pdf, currentPage, onSelect }: PdfThumbnailsProps) {
  return (
    <nav aria-label="Page thumbnails" className="w-32 shrink-0 overflow-y-auto border-r border-gray-400">
      <ul>
        {Array.from({ length: pdf.numPages }, (_, index) => (
          <PdfThumbnail
            key={index}
            pdf={pdf}
            pageNumber={index + 1}
            isCurrent={currentPage === index + 1}
            onSelect={onSelect}
          />
        ))}
      </ul>
    </nav>
  );
}
