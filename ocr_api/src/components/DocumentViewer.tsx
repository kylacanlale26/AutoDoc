import { useEffect, useState } from 'react';
import {
  FileText,
  Image as ImageIcon,
  Maximize2,
  PenTool,
  RotateCw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type { ExtractedSignature } from '../types/ocr';

interface DocumentViewerProps {
  previewUrl: string | null;
  fileName: string;
  mimeType: string;
  fileSizeBytes: number;
  signatures?: ExtractedSignature[];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function DocumentViewer({
  previewUrl,
  fileName,
  mimeType,
  fileSizeBytes,
  signatures = [],
}: DocumentViewerProps) {
  const [zoom, setZoom] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [imageError, setImageError] = useState(false);
  const [showSignatureBoxes, setShowSignatureBoxes] = useState(true);

  useEffect(() => {
    setImageError(false);
  }, [previewUrl]);

  const isPdf = mimeType === 'application/pdf';
  const validSignatures = signatures.filter(
    (s) =>
      s.boundingBox &&
      s.boundingBox.xmax > s.boundingBox.xmin &&
      s.boundingBox.ymax > s.boundingBox.ymin,
  );

  return (
    <div className="flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between gap-4 px-4 py-3 border-b border-slate-200 bg-slate-50/70">
        <div className="min-w-0">
          <div className="flex items-center gap-2 text-sm font-medium text-slate-900 truncate">
            {isPdf ? (
              <FileText className="w-4 h-4 text-slate-500 shrink-0" />
            ) : (
              <ImageIcon className="w-4 h-4 text-slate-500 shrink-0" />
            )}
            <span className="truncate">{fileName}</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5 tabular-nums">
            <span>{mimeType || 'Unknown format'}</span>
            <span aria-hidden="true">·</span>
            <span>{formatBytes(fileSizeBytes)}</span>
          </div>
        </div>

        {!isPdf && previewUrl && !imageError && (
          <div className="flex items-center gap-1 shrink-0">
            {validSignatures.length > 0 && (
              <button
                type="button"
                onClick={() => setShowSignatureBoxes((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 mr-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  showSignatureBoxes
                    ? 'bg-blue-50 text-blue-700 border border-blue-200'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 border border-transparent'
                }`}
                title="Toggle signature region boxes"
              >
                <PenTool className="w-3.5 h-3.5" />
                Signatures ({validSignatures.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))))}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
              title="Zoom out"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <span className="text-xs font-mono text-slate-600 tabular-nums w-11 text-center">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
              title="Zoom in"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
              title="Rotate 90 degrees"
              aria-label="Rotate 90 degrees"
            >
              <RotateCw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoom(1);
                setRotation(0);
              }}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 rounded-md transition-colors focus-visible:outline-2 focus-visible:outline-blue-600"
              title="Reset view"
              aria-label="Reset view"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      <div className="relative bg-slate-100/80 min-h-[380px] max-h-[540px] overflow-auto flex items-center justify-center p-4">
        {!previewUrl ? (
          <div className="text-center py-12 px-6">
            <FileText className="w-10 h-10 text-slate-400 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-700">No document preview available</p>
            <p className="text-xs text-slate-500 mt-1">
              Upload a PDF, PNG, or JPEG file or select a sample document above.
            </p>
          </div>
        ) : isPdf ? (
          <div className="w-full max-w-md bg-white border border-slate-200 rounded-xl p-8 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-blue-50 border border-blue-100 flex items-center justify-center mx-auto">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-semibold text-slate-900 break-all">{fileName}</p>
              <p className="text-xs text-slate-500 tabular-nums">
                PDF Document · {formatBytes(fileSizeBytes)} · Ready for OCR & Verification
              </p>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed pt-1">
              Click <span className="font-semibold text-slate-900">Run OCR & Verify</span> to extract printed text, handwriting, tables, and signatures from all pages.
            </p>
          </div>
        ) : imageError ? (
          <div className="flex flex-col items-center justify-center text-center py-12 px-6 bg-slate-50 border border-slate-200 rounded-lg w-full max-w-sm">
            <ImageIcon className="w-10 h-10 text-slate-400 mb-3" />
            <p className="text-sm font-medium text-slate-800">{fileName}</p>
            <p className="text-xs text-slate-500 mt-1">
              Image preview unavailable, but file data can still be processed.
            </p>
          </div>
        ) : (
          <div className="flex items-center justify-center min-w-full min-h-full">
            <div
              className="relative inline-block transition-transform duration-150 origin-center"
              style={{
                transform: `scale(${zoom}) rotate(${rotation}deg)`,
              }}
            >
              <img
                src={previewUrl}
                alt={`Document scan preview: ${fileName}`}
                referrerPolicy="no-referrer"
                onError={() => setImageError(true)}
                className="block w-auto h-auto max-w-full max-h-[480px] rounded shadow-sm"
              />
              {showSignatureBoxes &&
                validSignatures.map((sig) => (
                  <div
                    key={sig.id}
                    title={`Signature: ${sig.signerName}`}
                    style={{
                      top: `${sig.boundingBox.ymin / 10}%`,
                      left: `${sig.boundingBox.xmin / 10}%`,
                      width: `${(sig.boundingBox.xmax - sig.boundingBox.xmin) / 10}%`,
                      height: `${(sig.boundingBox.ymax - sig.boundingBox.ymin) / 10}%`,
                    }}
                    className="absolute border-2 border-blue-600 bg-blue-500/10 rounded-xs pointer-events-none"
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
