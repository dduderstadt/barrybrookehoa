import type { PDFDocumentProxy } from "pdfjs-dist";

const PRINT_DPI = 150;
const PDF_DPI = 72;

function renderPageToBlob(canvas: HTMLCanvasElement): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error("Could not prepare a page for printing"))),
      "image/jpeg",
      0.92,
    ),
  );
}

/**
 * Draws every page to an image in a hidden frame and opens the browser's print dialog.
 * Browsers differ in whether they can print a PDF directly, but all can print images.
 */
export async function printPdf(
  pdf: PDFDocumentProxy,
  onProgress: (pagesReady: number) => void,
  signal: AbortSignal,
): Promise<void> {
  const frame = document.createElement("iframe");
  frame.title = "Print preview";
  frame.className = "fixed right-full bottom-full h-0 w-0 border-0";
  frame.setAttribute("aria-hidden", "true");
  document.body.append(frame);

  const imageUrls: string[] = [];
  const cleanUp = () => {
    imageUrls.forEach((url) => URL.revokeObjectURL(url));
    frame.remove();
  };

  try {
    const printWindow = frame.contentWindow;
    const printDocument = frame.contentDocument;
    if (!printWindow || !printDocument) throw new Error("Could not open the print frame");

    const style = printDocument.createElement("style");
    style.textContent =
      "@page{margin:0}body{margin:0}" +
      "img{display:block;width:100%;height:100vh;object-fit:contain;break-after:page}" +
      "img:last-child{break-after:auto}";
    printDocument.head.append(style);

    const canvas = document.createElement("canvas");
    for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber++) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: PRINT_DPI / PDF_DPI });
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      await page.render({ canvas, viewport, intent: "print" }).promise;
      const url = URL.createObjectURL(await renderPageToBlob(canvas));
      imageUrls.push(url);
      signal.throwIfAborted();

      const image = printDocument.createElement("img");
      image.src = url;
      image.alt = `Page ${pageNumber}`;
      printDocument.body.append(image);
      await image.decode();
      onProgress(pageNumber);
    }

    printWindow.addEventListener("afterprint", cleanUp, { once: true });
    printWindow.focus();
    printWindow.print();
  } catch (error) {
    cleanUp();
    throw error;
  }
}
