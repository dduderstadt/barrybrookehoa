"use client";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import type { IconDefinition } from "@fortawesome/free-solid-svg-icons";
import {
  faAnglesDown,
  faAnglesUp,
  faArrowPointer,
  faCheck,
  faChevronDown,
  faChevronUp,
  faCircleInfo,
  faDownload,
  faEllipsisVertical,
  faExpand,
  faFolderOpen,
  faHand,
  faMagnifyingGlass,
  faMagnifyingGlassMinus,
  faMagnifyingGlassPlus,
  faMoon,
  faPrint,
  faRotateLeft,
  faRotateRight,
  faSun,
  faTableCellsLarge,
} from "@fortawesome/free-solid-svg-icons";
import { SCROLL_MODES, SPREAD_MODES, ZOOM_OPTIONS, type ViewerState } from "./pdfTypes";

const BUTTON_CLASSES =
  "flex h-9 w-9 shrink-0 items-center justify-center rounded hover:bg-brand/20 disabled:opacity-40 disabled:hover:bg-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand aria-expanded:bg-brand/30 aria-pressed:bg-brand/30";

export interface PdfToolbarActions {
  goToPage: (page: number) => void;
  previousPage: () => void;
  nextPage: () => void;
  zoomIn: () => void;
  zoomOut: () => void;
  setZoom: (value: string) => void;
  rotate: (degrees: 90 | -90) => void;
  setScrollMode: (mode: number) => void;
  setSpreadMode: (mode: number) => void;
  setHandTool: (isOn: boolean) => void;
  toggleThumbnails: () => void;
  toggleSearch: () => void;
  toggleDarkTheme: () => void;
  toggleFullScreen: () => void;
  openFile: (file: File) => void;
  print: () => void;
  showProperties: () => void;
}

interface PdfToolbarProps {
  state: ViewerState;
  actions: PdfToolbarActions;
  downloadUrl: string;
  fileName: string;
  isReady: boolean;
  isPrinting: boolean;
  isDark: boolean;
  isHandTool: boolean;
  areThumbnailsOpen: boolean;
  isSearchOpen: boolean;
  canFullScreen: boolean;
}

interface IconButtonProps {
  label: string;
  icon: IconDefinition;
  onClick: () => void;
  disabled?: boolean;
  isPressed?: boolean;
}

function IconButton({ label, icon, onClick, disabled = false, isPressed }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      aria-pressed={isPressed}
      disabled={disabled}
      onClick={onClick}
      className={BUTTON_CLASSES}
    >
      <FontAwesomeIcon icon={icon} aria-hidden="true" />
    </button>
  );
}

interface MenuButtonProps {
  label: string;
  icon?: IconDefinition;
  onClick: () => void;
  disabled?: boolean;
  isSelected?: boolean;
}

function MenuButton({ label, icon, onClick, disabled = false, isSelected }: MenuButtonProps) {
  return (
    <button
      type="button"
      aria-pressed={isSelected}
      disabled={disabled}
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-2 text-left hover:bg-brand/20 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
    >
      <span className="w-5 text-center">
        {icon && <FontAwesomeIcon icon={icon} aria-hidden="true" />}
      </span>
      <span className="flex-grow">{label}</span>
      {isSelected && <FontAwesomeIcon icon={faCheck} aria-hidden="true" />}
    </button>
  );
}

interface PageNumberInputProps {
  page: number;
  pageCount: number;
  onSubmit: (page: number) => void;
}

function PageNumberInput({ page, pageCount, onSubmit }: PageNumberInputProps) {
  // While the visitor types, show their draft; otherwise follow the page on screen.
  const [draft, setDraft] = useState<string | null>(null);

  const submit = () => {
    const requested = Number(draft);
    if (draft && Number.isInteger(requested) && requested >= 1 && requested <= pageCount) {
      onSubmit(requested);
    }
    setDraft(null);
  };

  return (
    <input
      type="text"
      inputMode="numeric"
      aria-label="Enter a page number"
      value={draft ?? String(page)}
      disabled={pageCount === 0}
      onChange={(event) => setDraft(event.target.value)}
      onKeyDown={(event) => event.key === "Enter" && submit()}
      onBlur={submit}
      className="h-8 w-11 rounded border border-gray-400 bg-transparent text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
    />
  );
}

export default function PdfToolbar({
  state,
  actions,
  downloadUrl,
  fileName,
  isReady,
  isPrinting,
  isDark,
  isHandTool,
  areThumbnailsOpen,
  isSearchOpen,
  canFullScreen,
}: PdfToolbarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isMenuOpen) return;
    const closeOnOutsideClick = (event: PointerEvent) => {
      if (event.target instanceof Node && !menuRef.current?.contains(event.target)) setIsMenuOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setIsMenuOpen(false);
      menuButtonRef.current?.focus();
    };
    document.addEventListener("pointerdown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [isMenuOpen]);

  const fromMenu = (action: () => void) => () => {
    action();
    setIsMenuOpen(false);
  };

  const isPresetZoom = ZOOM_OPTIONS.some(({ value }) => value === state.scaleValue);
  const zoomPercent = `${Math.round(state.scale * 100)}%`;

  return (
    <div
      role="group"
      aria-label="Document controls"
      className="flex flex-wrap items-center justify-between gap-x-2 border-b border-gray-400 p-1 text-sm"
    >
      <div className="flex items-center gap-1">
        <IconButton label="Thumbnails" icon={faTableCellsLarge} onClick={actions.toggleThumbnails} disabled={!isReady} isPressed={areThumbnailsOpen} />
        <IconButton label="Search" icon={faMagnifyingGlass} onClick={actions.toggleSearch} disabled={!isReady} isPressed={isSearchOpen} />
        <IconButton label="Previous page" icon={faChevronUp} onClick={actions.previousPage} disabled={!isReady || state.page <= 1} />
        <PageNumberInput page={state.page} pageCount={state.pageCount} onSubmit={actions.goToPage} />
        <span className="whitespace-nowrap">/ {state.pageCount}</span>
        <IconButton label="Next page" icon={faChevronDown} onClick={actions.nextPage} disabled={!isReady || state.page >= state.pageCount} />
      </div>

      <div className="flex items-center gap-1">
        <IconButton label="Zoom out" icon={faMagnifyingGlassMinus} onClick={actions.zoomOut} disabled={!isReady} />
        <select
          aria-label="Zoom document"
          value={isPresetZoom ? state.scaleValue : "custom"}
          disabled={!isReady}
          onChange={(event) => actions.setZoom(event.target.value)}
          className="h-8 rounded border border-gray-400 bg-transparent px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {!isPresetZoom && <option value="custom" className="text-black">{zoomPercent}</option>}
          {ZOOM_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value} className="text-black">{label}</option>
          ))}
        </select>
        <IconButton label="Zoom in" icon={faMagnifyingGlassPlus} onClick={actions.zoomIn} disabled={!isReady} />
      </div>

      <div className="flex items-center gap-1">
        <IconButton
          label={isDark ? "Switch to the light theme" : "Switch to the dark theme"}
          icon={isDark ? faSun : faMoon}
          onClick={actions.toggleDarkTheme}
        />
        {canFullScreen && <IconButton label="Full screen" icon={faExpand} onClick={actions.toggleFullScreen} />}
        <IconButton label="Open file" icon={faFolderOpen} onClick={() => fileInputRef.current?.click()} />
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,.pdf"
          hidden
          data-testid="open-file-input"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) actions.openFile(file);
          }}
        />
        <a href={downloadUrl} download={fileName} aria-label="Download" title="Download" className={BUTTON_CLASSES}>
          <FontAwesomeIcon icon={faDownload} aria-hidden="true" />
        </a>
        <IconButton label="Print" icon={faPrint} onClick={actions.print} disabled={!isReady || isPrinting} />

        <div ref={menuRef} className="relative">
          <button
            ref={menuButtonRef}
            type="button"
            aria-label="More actions"
            title="More actions"
            aria-expanded={isMenuOpen}
            disabled={!isReady}
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={BUTTON_CLASSES}
          >
            <FontAwesomeIcon icon={faEllipsisVertical} aria-hidden="true" />
          </button>
          {isMenuOpen && (
            <div
              role="group"
              aria-label="More actions"
              className={`absolute right-0 top-full z-20 mt-1 max-h-[50vh] w-64 divide-y divide-gray-400 overflow-y-auto rounded border border-gray-400 shadow-lg ${isDark ? "bg-neutral-800" : "bg-white"}`}
            >
              <div>
                <MenuButton label="First page" icon={faAnglesUp} onClick={fromMenu(() => actions.goToPage(1))} disabled={state.page <= 1} />
                <MenuButton label="Last page" icon={faAnglesDown} onClick={fromMenu(() => actions.goToPage(state.pageCount))} disabled={state.page >= state.pageCount} />
              </div>
              <div>
                <MenuButton label="Rotate clockwise" icon={faRotateRight} onClick={fromMenu(() => actions.rotate(90))} />
                <MenuButton label="Rotate counterclockwise" icon={faRotateLeft} onClick={fromMenu(() => actions.rotate(-90))} />
              </div>
              <div>
                <MenuButton label="Text selection tool" icon={faArrowPointer} onClick={fromMenu(() => actions.setHandTool(false))} isSelected={!isHandTool} />
                <MenuButton label="Hand tool" icon={faHand} onClick={fromMenu(() => actions.setHandTool(true))} isSelected={isHandTool} />
              </div>
              <div>
                {SCROLL_MODES.map(({ value, label }) => (
                  <MenuButton key={value} label={label} onClick={fromMenu(() => actions.setScrollMode(value))} isSelected={state.scrollMode === value} />
                ))}
              </div>
              <div>
                {SPREAD_MODES.map(({ value, label }) => (
                  <MenuButton key={value} label={label} onClick={fromMenu(() => actions.setSpreadMode(value))} isSelected={state.spreadMode === value} />
                ))}
              </div>
              <div>
                <MenuButton label="Show properties" icon={faCircleInfo} onClick={fromMenu(actions.showProperties)} />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
