"use client";
import { useEffect, useRef, useState } from "react";
// The "legacy" build is the one PDF.js provides for older phones and browsers.
// It must be imported before pdf_viewer.mjs, which relies on it being loaded.
import { getDocument, GlobalWorkerOptions, type PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";
import { EventBus, FindState, LinkTarget, PDFFindController, PDFLinkService, PDFViewer } from "pdfjs-dist/legacy/web/pdf_viewer.mjs";
import "pdfjs-dist/legacy/web/pdf_viewer.css";
import PdfFindBar from "./PdfFindBar";
import PdfProperties from "./PdfProperties";
import PdfThumbnails from "./PdfThumbnails";
import PdfToolbar, { type PdfToolbarActions } from "./PdfToolbar";
import { printPdf } from "./printPdf";
import type { FindResult, ViewerState } from "./pdfTypes";

GlobalWorkerOptions.workerSrc = new URL(
  "pdfjs-dist/legacy/build/pdf.worker.min.mjs",
  import.meta.url,
).toString();

const DEFAULT_ZOOM = "page-width";

const INITIAL_STATE: ViewerState = {
  page: 1,
  pageCount: 0,
  scale: 1,
  scaleValue: DEFAULT_ZOOM,
  scrollMode: 0,
  spreadMode: 0,
};

const NO_MATCHES: FindResult = { current: 0, total: 0, isSearching: false };

interface MatchesCount {
  current: number;
  total: number;
}

interface PdfSource {
  url: string;
  fileName: string;
}

export default function PdfViewer({ url, fileName }: PdfSource) {
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<PDFViewer | null>(null);
  const eventBusRef = useRef<EventBus | null>(null);
  const dragRef = useRef<{ x: number; y: number } | null>(null);
  const printControllerRef = useRef<AbortController | null>(null);

  const [source, setSource] = useState<PdfSource>({ url, fileName });
  const [pdf, setPdf] = useState<PDFDocumentProxy | null>(null);
  const [state, setState] = useState<ViewerState>(INITIAL_STATE);
  const [message, setMessage] = useState("Loading document…");
  const [printedPages, setPrintedPages] = useState<number | null>(null);
  const [isDark, setIsDark] = useState(false);
  const [isHandTool, setIsHandTool] = useState(false);
  const [areThumbnailsOpen, setAreThumbnailsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [findResult, setFindResult] = useState<FindResult>(NO_MATCHES);
  const [arePropertiesOpen, setArePropertiesOpen] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const controller = new AbortController();
    const { signal } = controller;
    const update = (changes: Partial<ViewerState>) => setState((current) => ({ ...current, ...changes }));

    // PDF.js adds its own elements next to this one, so each document starts from a new one.
    const pagesElement = document.createElement("div");
    pagesElement.className = "pdfViewer";
    container.replaceChildren(pagesElement);

    const eventBus = new EventBus();
    const linkService = new PDFLinkService({ eventBus, externalLinkTarget: LinkTarget.BLANK });
    const findController = new PDFFindController({ eventBus, linkService });
    // abortSignal removes the viewer's listeners on clean-up. PDF.js supports it but leaves it
    // out of its published types, so the options are built separately from the call.
    const viewerOptions = {
      container,
      viewer: pagesElement,
      eventBus,
      linkService,
      findController,
      abortSignal: signal,
    };
    const viewer = new PDFViewer(viewerOptions);
    linkService.setViewer(viewer);
    viewerRef.current = viewer;
    eventBusRef.current = eventBus;

    eventBus.on("pagesinit", () => {
      viewer.currentScaleValue = DEFAULT_ZOOM;
    });
    eventBus.on("pagechanging", ({ pageNumber }: { pageNumber: number }) => update({ page: pageNumber }));
    eventBus.on("scalechanging", ({ scale, presetValue }: { scale: number; presetValue?: string }) =>
      update({ scale, scaleValue: presetValue ?? String(scale) }),
    );
    eventBus.on("scrollmodechanged", ({ mode }: { mode: number }) => update({ scrollMode: mode }));
    eventBus.on("spreadmodechanged", ({ mode }: { mode: number }) => update({ spreadMode: mode }));

    eventBus.on("updatefindmatchescount", ({ matchesCount }: { matchesCount: MatchesCount }) =>
      setFindResult((current) => ({ ...current, ...matchesCount })),
    );
    eventBus.on("updatefindcontrolstate", ({ state: findState, matchesCount }: { state: number; matchesCount: MatchesCount }) =>
      setFindResult({ ...matchesCount, isSearching: findState === FindState.PENDING }),
    );

    // Keep "page width" and "page fit" correct when the space changes size.
    const resizeObserver = new ResizeObserver(() => {
      if (viewer.pagesCount > 0 && Number.isNaN(Number(viewer.currentScaleValue))) {
        viewer.currentScaleValue = `${viewer.currentScaleValue}`;
      }
      viewer.update();
    });
    resizeObserver.observe(container);

    const loadingTask = getDocument({
      url: source.url,
      cMapUrl: "/pdfjs/cmaps/",
      iccUrl: "/pdfjs/iccs/",
      standardFontDataUrl: "/pdfjs/standard_fonts/",
      wasmUrl: "/pdfjs/wasm/",
    });
    loadingTask.promise
      .then((loaded) => {
        if (signal.aborted) return;
        viewer.setDocument(loaded);
        linkService.setDocument(loaded);
        setPdf(loaded);
        setState({ ...INITIAL_STATE, pageCount: loaded.numPages });
        setMessage("");
      })
      .catch((error: unknown) => {
        if (signal.aborted) return;
        const needsPassword = error instanceof Error && error.name === "PasswordException";
        setMessage(
          needsPassword
            ? "This PDF is password protected. Please download it to view it."
            : "This document could not be opened. Please try downloading it instead.",
        );
      });

    return () => {
      controller.abort();
      printControllerRef.current?.abort();
      resizeObserver.disconnect();
      viewer.cleanup();
      container.replaceChildren();
      viewerRef.current = null;
      eventBusRef.current = null;
      void loadingTask.destroy();
      if (source.url.startsWith("blob:")) URL.revokeObjectURL(source.url);
    };
  }, [source]);

  const withViewer = (action: (viewer: PDFViewer) => void) => {
    if (viewerRef.current) action(viewerRef.current);
  };

  const find = (text: string, direction: "new" | "next" | "previous") => {
    eventBusRef.current?.dispatch("find", {
      type: direction === "new" ? "" : "again",
      query: text,
      caseSensitive: false,
      entireWord: false,
      highlightAll: true,
      findPrevious: direction === "previous",
      matchDiacritics: false,
    });
  };

  const closeSearch = () => {
    setIsSearchOpen(false);
    setQuery("");
    setFindResult(NO_MATCHES);
    eventBusRef.current?.dispatch("findbarclose", {});
  };

  const print = async () => {
    if (!pdf) return;
    const controller = new AbortController();
    printControllerRef.current = controller;
    setPrintedPages(0);
    try {
      await printPdf(pdf, setPrintedPages, controller.signal);
    } catch {
      if (!controller.signal.aborted) setMessage("Printing failed. Please download the document and print it.");
    } finally {
      setPrintedPages(null);
    }
  };

  const actions: PdfToolbarActions = {
    goToPage: (page) => withViewer((viewer) => { viewer.currentPageNumber = page; }),
    previousPage: () => withViewer((viewer) => viewer.previousPage()),
    nextPage: () => withViewer((viewer) => viewer.nextPage()),
    zoomIn: () => withViewer((viewer) => viewer.increaseScale()),
    zoomOut: () => withViewer((viewer) => viewer.decreaseScale()),
    setZoom: (value) => withViewer((viewer) => { viewer.currentScaleValue = value; }),
    rotate: (degrees) => withViewer((viewer) => { viewer.pagesRotation = (viewer.pagesRotation + degrees + 360) % 360; }),
    setScrollMode: (mode) => withViewer((viewer) => { viewer.scrollMode = mode; }),
    setSpreadMode: (mode) => withViewer((viewer) => { viewer.spreadMode = mode; }),
    setHandTool: setIsHandTool,
    toggleThumbnails: () => setAreThumbnailsOpen((isOpen) => !isOpen),
    toggleSearch: () => (isSearchOpen ? closeSearch() : setIsSearchOpen(true)),
    toggleDarkTheme: () => setIsDark((current) => !current),
    toggleFullScreen: () => {
      if (document.fullscreenElement) void document.exitFullscreen();
      else void rootRef.current?.requestFullscreen();
    },
    openFile: (file) => {
      closeSearch();
      setPdf(null);
      setState(INITIAL_STATE);
      setMessage("Loading document…");
      setSource({ url: URL.createObjectURL(file), fileName: file.name });
    },
    print: () => void print(),
    showProperties: () => setArePropertiesOpen(true),
  };

  const status = printedPages === null ? message : `Preparing page ${printedPages} of ${state.pageCount} to print…`;

  return (
    <div
      ref={rootRef}
      className={`flex h-[60vh] min-h-96 flex-col border border-gray-400 ${isDark ? "bg-neutral-800 text-white" : "bg-gray-100 text-black"}`}
    >
      <PdfToolbar
        state={state}
        actions={actions}
        downloadUrl={source.url}
        fileName={source.fileName}
        isReady={pdf !== null}
        isPrinting={printedPages !== null}
        isDark={isDark}
        isHandTool={isHandTool}
        areThumbnailsOpen={areThumbnailsOpen}
        isSearchOpen={isSearchOpen}
        canFullScreen={document.fullscreenEnabled}
      />
      {isSearchOpen && (
        <PdfFindBar
          query={query}
          result={findResult}
          onQueryChange={(text) => {
            setQuery(text);
            setFindResult({ ...NO_MATCHES, isSearching: true });
            find(text, "new");
          }}
          onNext={() => find(query, "next")}
          onPrevious={() => find(query, "previous")}
          onClose={closeSearch}
        />
      )}
      <p role="status" className={status ? "p-4 text-center" : "sr-only"}>{status}</p>
      <div className="flex min-h-0 flex-grow">
        {pdf && areThumbnailsOpen && (
          <PdfThumbnails pdf={pdf} currentPage={state.page} onSelect={actions.goToPage} />
        )}
        <div className="relative flex-grow">
          {/* PDF.js requires the scrolling element to be absolutely positioned. */}
          <div
            ref={containerRef}
            tabIndex={0}
            role="region"
            aria-label="Document pages"
            className={`absolute inset-0 overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand ${isHandTool ? "cursor-grab select-none active:cursor-grabbing" : ""}`}
            onPointerDown={(event) => {
              if (!isHandTool || event.pointerType !== "mouse" || event.button !== 0) return;
              event.currentTarget.setPointerCapture(event.pointerId);
              dragRef.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerMove={(event) => {
              if (!dragRef.current) return;
              event.currentTarget.scrollBy(dragRef.current.x - event.clientX, dragRef.current.y - event.clientY);
              dragRef.current = { x: event.clientX, y: event.clientY };
            }}
            onPointerUp={() => { dragRef.current = null; }}
            onPointerCancel={() => { dragRef.current = null; }}
          />
        </div>
      </div>
      {pdf && arePropertiesOpen && (
        <PdfProperties pdf={pdf} fileName={source.fileName} onClose={() => setArePropertiesOpen(false)} />
      )}
    </div>
  );
}
