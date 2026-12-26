"use client";
import { useEffect, useRef, useState } from "react";
import { PDFDateString, type PDFDocumentProxy } from "pdfjs-dist/legacy/build/pdf.mjs";

interface PdfPropertiesProps {
  pdf: PDFDocumentProxy;
  fileName: string;
  onClose: () => void;
}

interface PropertyRow {
  label: string;
  value: string;
}

/** Turns a PDF date such as "D:20250102030405Z" into a readable local date. */
function formatPdfDate(value: unknown): string {
  return (typeof value === "string" && PDFDateString.toDateObject(value)?.toLocaleString()) || "-";
}

async function readProperties(pdf: PDFDocumentProxy, fileName: string): Promise<PropertyRow[]> {
  const [{ info }, { length }] = await Promise.all([pdf.getMetadata(), pdf.getDownloadInfo()]);
  const details = info as Record<string, unknown>;
  const text = (key: string) => (details[key] ? String(details[key]) : "-");

  return [
    { label: "File name", value: fileName },
    { label: "File size", value: `${(length / 1024 / 1024).toFixed(1)} MB` },
    { label: "Title", value: text("Title") },
    { label: "Author", value: text("Author") },
    { label: "Subject", value: text("Subject") },
    { label: "Keywords", value: text("Keywords") },
    { label: "Creator", value: text("Creator") },
    { label: "Created", value: formatPdfDate(details.CreationDate) },
    { label: "Modified", value: formatPdfDate(details.ModDate) },
    { label: "PDF producer", value: text("Producer") },
    { label: "PDF version", value: text("PDFFormatVersion") },
    { label: "Page count", value: String(pdf.numPages) },
  ];
}

export default function PdfProperties({ pdf, fileName, onClose }: PdfPropertiesProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [rows, setRows] = useState<PropertyRow[]>([]);

  useEffect(() => {
    dialogRef.current?.showModal();
  }, []);

  useEffect(() => {
    let isCurrent = true;
    readProperties(pdf, fileName)
      .then((result) => isCurrent && setRows(result))
      .catch(() => isCurrent && setRows([{ label: "File name", value: fileName }]));
    return () => {
      isCurrent = false;
    };
  }, [pdf, fileName]);

  return (
    <dialog
      ref={dialogRef}
      onClose={onClose}
      aria-label="Document properties"
      className="w-[min(90vw,28rem)] rounded-lg p-6 text-sm text-black shadow-xl backdrop:bg-black/40"
    >
      <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-4 gap-y-2">
        {rows.map(({ label, value }) => (
          <div key={label} className="contents">
            <dt className="whitespace-nowrap font-medium">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>
      <form method="dialog" className="mt-6 text-right">
        <button className="rounded border border-gray-500 px-4 py-2 hover:bg-gray-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand">
          Close
        </button>
      </form>
    </dialog>
  );
}
