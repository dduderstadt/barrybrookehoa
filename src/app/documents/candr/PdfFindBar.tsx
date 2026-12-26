"use client";
import { useEffect, useRef } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faChevronDown, faChevronUp, faXmark } from "@fortawesome/free-solid-svg-icons";
import type { FindResult } from "./pdfTypes";

const BUTTON_CLASSES =
  "flex h-8 w-8 items-center justify-center rounded hover:bg-brand/20 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand";

interface PdfFindBarProps {
  query: string;
  result: FindResult;
  onQueryChange: (query: string) => void;
  onNext: () => void;
  onPrevious: () => void;
  onClose: () => void;
}

function describeResult({ current, total, isSearching }: FindResult): string {
  if (total > 0) return `${current} of ${total}`;
  return isSearching ? "Searching…" : "No matches";
}

export default function PdfFindBar({ query, result, onQueryChange, onNext, onPrevious, onClose }: PdfFindBarProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div role="search" className="flex flex-wrap items-center gap-1 border-b border-gray-400 p-1 text-sm">
      <input
        ref={inputRef}
        type="text"
        aria-label="Search this document"
        placeholder="Search this document"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Escape") onClose();
          if (event.key !== "Enter") return;
          if (event.shiftKey) onPrevious();
          else onNext();
        }}
        className="h-8 w-52 rounded border border-gray-400 bg-transparent px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
      />
      <button type="button" aria-label="Previous match" title="Previous match" disabled={result.total === 0} onClick={onPrevious} className={BUTTON_CLASSES}>
        <FontAwesomeIcon icon={faChevronUp} aria-hidden="true" />
      </button>
      <button type="button" aria-label="Next match" title="Next match" disabled={result.total === 0} onClick={onNext} className={BUTTON_CLASSES}>
        <FontAwesomeIcon icon={faChevronDown} aria-hidden="true" />
      </button>
      <span role="status" className="min-w-20 px-1">{query && describeResult(result)}</span>
      <button type="button" aria-label="Close search" title="Close search" onClick={onClose} className={`${BUTTON_CLASSES} ml-auto`}>
        <FontAwesomeIcon icon={faXmark} aria-hidden="true" />
      </button>
    </div>
  );
}
