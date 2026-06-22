import React, { useState, useRef } from "react";
import { LinkService } from "../services/link.service.js";
import { useToast } from "../contexts/ToastContext.js";
import {
  UploadCloud,
  FileSpreadsheet,
  Download,
  AlertTriangle,
  Play,
  CheckCircle,
  XCircle,
  RefreshCw,
  Info
} from "lucide-react";

interface ParsedRow {
  originalUrl: string;
  alias?: string;
  expiresAt?: string;
}

export function BulkUpload() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [csvContent, setCsvContent] = useState("");
  const [parsedRows, setParsedRows] = useState<ParsedRow[]>([]);
  const [fileName, setFileName] = useState<string | null>(null);
  
  const [isUploading, setIsUploading] = useState(false);
  const [uploadResult, setUploadResult] = useState<{
    successCount: number;
    errorCount: number;
    errors: string[];
  } | null>(null);

  // Parse CSV helper lines
  const handleParseCsv = (raw: string) => {
    const lines = raw.split(/\r?\n/);
    if (lines.length < 2) {
      showToast("CSV file must have header plus at least one row.", "warning");
      return;
    }

    const headers = lines[0].split(",").map(h => h.trim().toLowerCase());
    const urlIdx = headers.indexOf("originalurl") !== -1 ? headers.indexOf("originalurl") : headers.indexOf("url");
    const aliasIdx = headers.indexOf("alias");
    const expiryIdx = headers.indexOf("expiresat") !== -1 ? headers.indexOf("expiresat") : headers.indexOf("expiry");

    if (urlIdx === -1) {
      showToast("CSV Header missing required column 'originalUrl' or 'url'.", "error");
      return;
    }

    const rows: ParsedRow[] = [];
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const cols = line.split(",").map(col => col.replace(/^["']|["']$/g, "").trim());
      const originalUrl = cols[urlIdx];
      const alias = aliasIdx !== -1 ? cols[aliasIdx] : undefined;
      const expiresAt = expiryIdx !== -1 ? cols[expiryIdx] : undefined;

      if (originalUrl) {
        rows.push({
          originalUrl,
          alias: alias || undefined,
          expiresAt: expiresAt || undefined,
        });
      }
    }

    setParsedRows(rows);
    setCsvContent(raw);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      showToast("Please upload a valid .csv file.", "error");
      return;
    }

    setFileName(file.name);
    setUploadResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      handleParseCsv(text);
    };
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (!file) return;

    if (!file.name.endsWith(".csv")) {
      showToast("Please drop a valid .csv file.", "error");
      return;
    }

    setFileName(file.name);
    setUploadResult(null);

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      handleParseCsv(text);
    };
    reader.readAsText(file);
  };

  const handleUpload = async () => {
    if (!csvContent) {
      showToast("No CSV content mapped.", "warning");
      return;
    }

    setIsUploading(true);
    setUploadResult(null);
    try {
      const res = await LinkService.uploadBulkCsv(csvContent);
      setUploadResult({
        successCount: res.successCount,
        errorCount: res.errorCount,
        errors: res.errors,
      });

      if (res.errorCount > 0) {
        showToast(`Bulk upload complete with partial exceptions (${res.successCount} passed, ${res.errorCount} failed)`, "warning");
      } else {
        showToast(`Successfully registered all ${res.successCount} short link aliases!`, "success");
      }
    } catch {
      // Caught in axios helper
    } finally {
      setIsUploading(false);
    }
  };

  const handleReset = () => {
    setCsvContent("");
    setParsedRows([]);
    setFileName(null);
    setUploadResult(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleDownloadTemplate = () => {
    const csvHeaders = "originalUrl,alias,expiresAt\n";
    const csvRowSample1 = "https://instagram.com/p/your-post,ig-promo,2026-12-31\n";
    const csvRowSample2 = "https://github.com/trending,git-trend,\n";
    
    const content = csvHeaders + csvRowSample1 + csvRowSample2;
    const blob = new Blob([content], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement("a");
    a.href = url;
    a.download = "nanolink_bulk_template.csv";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Bulk CSV template downloaded successfully!", "success");
  };

  return (
    <div className="space-y-8 max-w-4xl mx-auto font-sans">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold font-display tracking-tight text-slate-900 dark:text-white">
          Bulk CSV Pipeline Upload
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Upload multi-row CSV files to register deep-link assets in batches instantly.
        </p>
      </div>

      {/* Grid containing Dropzone and Info instructions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Upload card */}
        <div className="md:col-span-2 space-y-6">
          {!fileName ? (
            /* Drag and Drop Zone */
            <div
              onDragOver={handleDragOver}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className="py-12 px-6 rounded-2xl border-2 border-dashed border-slate-250 dark:border-white/10 hover:border-indigo-500 bg-white dark:bg-slate-900/40 hover:bg-white/90 dark:hover:bg-slate-900/60 shadow-sm flex flex-col items-center justify-center text-center cursor-pointer group transition-all"
            >
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileSelect}
                accept=".csv"
                className="hidden"
              />
              <div className="p-4 rounded-full bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform shadow-lg mb-4">
                <UploadCloud className="w-8 h-8" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white font-display">
                Drag and drop your CSV file here
              </h3>
              <p className="text-xs text-slate-400 mt-2 max-w-xs">
                Supports standard .csv file formats with headers (Max 100 rows per dispatch batch)
              </p>
              <button
                type="button"
                className="mt-6 px-4 py-2 text-xs font-semibold rounded-xl text-indigo-655 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 border border-indigo-200/50 btn-aesthetic-secondary"
              >
                Browse disk files
              </button>
            </div>
          ) : (
            /* Preview State Card */
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-205 dark:border-white/10 shadow-sm space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-white/5">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-450">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate max-w-xs">
                      {fileName}
                    </h4>
                    <p className="text-xs text-slate-400 font-mono">
                      {parsedRows.length} potential rows parsed
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleReset}
                  className="px-3 py-1.5 text-xs font-medium text-slate-500 hover:text-slate-700 bg-slate-50 dark:bg-white/5 border border-slate-200 dark:border-white/10 rounded-lg hover:bg-slate-100 btn-aesthetic-secondary"
                >
                  Clear file
                </button>
              </div>

              {/* Parsed Rows preview */}
              <div className="max-h-72 overflow-y-auto rounded-xl border border-slate-150 dark:border-white/5">
                <table className="w-full text-left text-xs border-collapse font-mono">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-950/40 border-b border-slate-150 dark:border-white/5 text-slate-450 dark:text-slate-500 font-bold uppercase tracking-wider">
                      <th className="p-3">Destination URL (Original)</th>
                      <th className="p-3">Custom Slug</th>
                      <th className="p-3">Expires</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 dark:divide-white/5">
                    {parsedRows.map((row, idx) => (
                      <tr key={idx} className="hover:bg-slate-50/50 dark:hover:bg-white/5">
                        <td className="p-3 font-medium text-slate-700 dark:text-slate-350 truncate max-w-[240px]">
                          {row.originalUrl}
                        </td>
                        <td className="p-3 text-indigo-550 dark:text-indigo-400 font-semibold text-center">
                          {row.alias ? `/${row.alias}` : <span className="text-[10px] text-slate-400 italic">auto-generated</span>}
                        </td>
                        <td className="p-3 text-slate-400 text-center">
                          {row.expiresAt || <span className="text-[10px] italic">never</span>}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Upload execution triggers */}
              {!uploadResult && (
                <button
                  onClick={handleUpload}
                  disabled={isUploading}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-indigo-605 hover:bg-indigo-600 disabled:bg-indigo-500/50 shadow-lg shadow-indigo-600/20 font-sans btn-aesthetic"
                >
                  {isUploading ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Processing Bulk Register Queue...</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4" />
                      <span>Assemble & Deploy Batch ({parsedRows.length} links)</span>
                    </>
                  )}
                </button>
              )}
            </div>
          )}

          {/* Upload summary stats results page */}
          {uploadResult && (
            <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200 dark:border-white/10 shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-emerald-400" />
                <h3 className="text-base font-bold font-display text-slate-955 dark:text-white">
                  Bulk Registration Complete
                </h3>
              </div>

              {/* Bento cards breakdown */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-300/20 text-center">
                  <span className="text-2xl font-bold text-emerald-650 dark:text-emerald-400 font-mono block">
                    {uploadResult.successCount}
                  </span>
                  <span className="text-xs font-semibold text-emerald-500 font-sans">Succeeded</span>
                </div>

                <div className="p-4 rounded-xl bg-rose-50 dark:bg-rose-950/20 border border-rose-300/20 text-center">
                  <span className="text-2xl font-bold text-rose-650 dark:text-rose-400 font-mono block">
                    {uploadResult.errorCount}
                  </span>
                  <span className="text-xs font-semibold text-rose-500 font-sans">Skiptions / Failures</span>
                </div>
              </div>

              {/* Failure logs listings */}
              {uploadResult.errors.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wide font-mono flex items-center gap-1">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
                    <span>Processing Exception Logs</span>
                  </h4>
                  <div className="max-h-40 overflow-y-auto p-4 rounded-xl bg-slate-955 text-rose-400 border border-white/5 font-mono text-[11px] leading-relaxed select-text">
                    {uploadResult.errors.map((err, idx) => (
                      <p key={idx}>{err}</p>
                    ))}
                  </div>
                </div>
              )}

              <button
                onClick={handleReset}
                className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-white/10 hover:bg-slate-100 dark:hover:bg-white/10 text-slate-650 dark:text-slate-350 text-sm font-semibold btn-aesthetic-secondary"
              >
                Upload another CSV list
              </button>
            </div>
          )}
        </div>

        {/* Documentation Sidebar details */}
        <div className="md:col-span-1 space-y-6">
          <div className="p-6 rounded-2xl bg-white dark:bg-slate-900/60 border border-slate-200/50 dark:border-white/10 shadow-sm space-y-4">
            <h3 className="text-base font-bold font-display text-slate-900 dark:text-white flex items-center gap-1.5">
              <Info className="w-4 h-4 text-indigo-400" />
              <span>CSV Specifications</span>
            </h3>

            <div className="text-xs text-slate-500 dark:text-slate-400 space-y-3 font-sans leading-relaxed">
              <p>
                To avoid failures, ensure your spreadsheet header names match the exact definitions below:
              </p>
              <ul className="list-disc pl-4 space-y-1">
                <li>
                  <strong className="font-mono text-slate-700 dark:text-slate-300">originalUrl</strong> (Required): The full long landing URL (including http:// or https://)
                </li>
                <li>
                  <strong className="font-mono text-slate-700 dark:text-slate-300">alias</strong> (Optional): Custom chosen short slug (unique letters/numbers only)
                </li>
                <li>
                  <strong className="font-mono text-slate-700 dark:text-slate-300">expiresAt</strong> (Optional): Date representation in standard YYYY-MM-DD
                </li>
              </ul>
            </div>

            <button
              id="download-template"
              onClick={handleDownloadTemplate}
              className="w-full flex items-center justify-center gap-2 p-2.5 rounded-xl border border-indigo-200 dark:border-indigo-505/20 text-xs font-semibold text-indigo-650 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/20 hover:bg-indigo-100 btn-aesthetic-secondary"
            >
              <Download className="w-3.5 h-3.5 mt-0.5" />
              <span>Get Sample CSV template</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
export default BulkUpload;
