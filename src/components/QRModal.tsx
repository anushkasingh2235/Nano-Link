import React, { useEffect, useState } from "react";
import { X, Download, Copy, Check, QrCode } from "lucide-react";
import { useToast } from "../contexts/ToastContext.js";
import { LinkService } from "../services/link.service.js";

interface QRModalProps {
  linkId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function QRModal({ linkId, isOpen, onClose }: QRModalProps) {
  const [data, setData] = useState<{ url: string; qrUrl: string } | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    if (isOpen && linkId) {
      const fetchQR = async () => {
        setIsLoading(true);
        try {
          const res = await LinkService.getQrCode(linkId);
          setData(res);
        } catch (err) {
          showToast("Failed to fetch QR details.", "error");
        } finally {
          setIsLoading(false);
        }
      };
      fetchQR();
    }
  }, [isOpen, linkId, showToast]);

  if (!isOpen) return null;

  const handleCopy = async () => {
    if (!data?.url) return;
    try {
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      showToast("Link address copied to clipboard!", "success");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      showToast("Could not copy link address.", "error");
    }
  };

  const handleDownload = async () => {
    if (!data?.qrUrl) return;
    try {
      showToast("Starting QR Code download...", "info");
      // Load the image into a data url via fetch to enforce file downloads
      const res = await fetch(data.qrUrl);
      const blob = await res.blob();
      const objUrl = URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = objUrl;
      a.download = `nano-link-${linkId}-qr.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(objUrl);
      showToast("QR Code downloaded successfully!", "success");
    } catch (err) {
      // Fallback: open in new tab
      window.open(data.qrUrl, "_blank");
      showToast("Triggered fallback download in new tab.", "info");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm">
      <div className="w-full max-w-md overflow-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-white/10 rounded-2xl shadow-2xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-slate-100 dark:border-white/5">
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-indigo-500/15 text-indigo-505 dark:text-indigo-400">
              <QrCode className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-slate-950 dark:text-white font-display">
              QR Code Assets
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-100 dark:hover:bg-white/15 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 flex flex-col items-center">
          {isLoading ? (
            <div className="py-12 flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-4 border-indigo-500/30 border-t-indigo-600 rounded-full animate-spin" />
              <p className="text-sm font-medium text-slate-400">Generative encoding...</p>
            </div>
          ) : data ? (
            <>
              {/* QR Image Container (Modern grid framing) */}
              <div className="p-4 bg-white rounded-xl shadow-lg border border-slate-105">
                <img
                  src={data.qrUrl}
                  alt="QR Code"
                  referrerPolicy="no-referrer"
                  className="w-48 h-48 block"
                />
              </div>

              {/* Shareable Link details */}
              <div className="mt-6 w-full text-center">
                <p className="text-xs text-slate-400 dark:text-slate-500 font-mono tracking-tight uppercase">
                  Target Destination URL
                </p>
                <p className="mt-1 text-sm font-mono font-medium truncate text-indigo-650 dark:text-indigo-400 max-w-sm mx-auto px-2">
                  {data.url}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-3 mt-6 w-full">
                <button
                  onClick={handleCopy}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl border border-slate-200 dark:border-white/15 text-slate-700 dark:text-slate-350 bg-slate-50 hover:bg-slate-100 dark:bg-slate-950/40 dark:hover:bg-slate-900 btn-aesthetic-secondary"
                >
                  {copied ? (
                    <>
                      <Check className="w-4 h-4 text-emerald-500" />
                      <span className="text-emerald-500">Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4" />
                      <span>Copy link</span>
                    </>
                  )}
                </button>

                <button
                  onClick={handleDownload}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl text-white bg-indigo-600 hover:bg-indigo-505 shadow-md shadow-indigo-600/15 btn-aesthetic"
                >
                  <Download className="w-4 h-4" />
                  <span>Download SVG</span>
                </button>
              </div>
            </>
          ) : (
            <p className="text-sm text-rose-500">Could not retrieve QR code data.</p>
          )}
        </div>
      </div>
    </div>
  );
}
export default QRModal;
