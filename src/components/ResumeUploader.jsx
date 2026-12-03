import React, { useState, useRef } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  Trash2,
  RefreshCw,
  ChevronDown,
  ChevronUp,
  Loader2,
  ClipboardPaste,
  Eraser,
} from 'lucide-react';

// Configure PDF.js worker locally via Vite asset bundling
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB
const MIN_PASTE_CHARS = 10;

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function readTxtFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () =>
      resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Could not read the text file.'));
    reader.readAsText(file);
  });
}

/**
 * Reconstructs readable lines from PDF.js text items by grouping items that
 * share roughly the same vertical Y coordinate, then sorting left-to-right.
 */
function reconstructPageLines(items) {
  const rows = [];
  const yTolerance = 3.5;

  for (const item of items) {
    if (!('str' in item) || !item.str.trim()) continue;
    const x = Array.isArray(item.transform) ? item.transform[4] : 0;
    const y = Array.isArray(item.transform) ? item.transform[5] : 0;

    let row = rows.find((r) => Math.abs(r.y - y) <= yTolerance);
    if (!row) {
      row = { y, cells: [] };
      rows.push(row);
    }
    row.cells.push({ x, str: item.str });
  }

  // PDF coordinates start from bottom-left, so higher Y is higher on the page
  rows.sort((a, b) => b.y - a.y);

  return rows
    .map((row) => {
      row.cells.sort((a, b) => a.x - b.x);
      return row.cells
        .map((c) => c.str.trim())
        .join(' ')
        .replace(/\s+/g, ' ')
        .trim();
    })
    .filter(Boolean)
    .join('\n');
}

async function extractPdfText(file, onProgress) {
  const arrayBuffer = await file.arrayBuffer();
  const loadingTask = pdfjsLib.getDocument({ data: arrayBuffer });
  const pdf = await loadingTask.promise;

  const pageTexts = [];
  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const pageLines = reconstructPageLines(content.items);
    if (pageLines) {
      pageTexts.push(pageLines);
    }

    const pct = 25 + Math.round((pageNumber / pdf.numPages) * 70);
    onProgress(pct);
  }

  return {
    text: pageTexts.join('\n\n').trim(),
    numPages: pdf.numPages,
  };
}

export default function ResumeUploader({
  fileMeta,
  extractedText,
  isExtracting,
  onExtractingChange,
  onFileExtracted,
  onClearFile,
}) {
  const inputRef = useRef(null);
  const [inputMode, setInputMode] = useState('upload'); // 'upload' | 'paste'
  const [pastedDraft, setPastedDraft] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [progress, setProgress] = useState(0);
  const [showPreview, setShowPreview] = useState(false);

  const processSelectedFile = async (file) => {
    if (!file) return;
    setErrorMessage('');

    const lowerName = file.name.toLowerCase();
    const isPdf =
      lowerName.endsWith('.pdf') || file.type === 'application/pdf';
    const isTxt =
      lowerName.endsWith('.txt') || file.type === 'text/plain';

    if (!isPdf && !isTxt) {
      onClearFile();
      setErrorMessage(
        'Unsupported file type. Please upload a PDF (.pdf) or plain text (.txt) resume, or switch to Paste Resume Text.'
      );
      return;
    }

    if (file.size === 0) {
      onClearFile();
      setErrorMessage(
        'The selected file is empty (0 bytes). Please choose a valid resume file.'
      );
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      onClearFile();
      setErrorMessage(
        `File exceeds the 5 MB limit (${formatFileSize(
          file.size
        )}). Please upload a smaller file.`
      );
      return;
    }

    onExtractingChange(true);
    setProgress(20);

    try {
      let text = '';
      let pageCount = null;

      if (isTxt) {
        text = await readTxtFile(file);
        setProgress(90);
      } else {
        const result = await extractPdfText(file, setProgress);
        text = result.text;
        pageCount = result.numPages;
      }

      const trimmed = text.trim();
      if (!trimmed || trimmed.length < MIN_PASTE_CHARS) {
        onClearFile();
        setProgress(0);
        setErrorMessage(
          isPdf
            ? 'No selectable text could be extracted from this PDF. It may be a scanned or image-only PDF. Please export a text-based PDF, upload a .txt file, or switch to "Paste Text".'
            : 'The uploaded text file does not contain enough readable resume text.'
        );
        return;
      }

      setProgress(100);
      onFileExtracted({
        fileMeta: {
          name: file.name,
          size: formatFileSize(file.size),
          typeLabel: isPdf ? 'PDF Document' : 'Plain Text (.txt)',
          pageCount,
        },
        text: trimmed,
      });
    } catch {
      onClearFile();
      setProgress(0);
      setErrorMessage(
        'Unable to read this file. The PDF may be password-protected, corrupted, or malformed. You can also switch to "Paste Text" directly.'
      );
    } finally {
      onExtractingChange(false);
    }
  };

  const handleModeSwitch = (nextMode) => {
    if (nextMode === inputMode) return;
    setInputMode(nextMode);
    setErrorMessage('');
    setProgress(0);
    setShowPreview(false);

    if (nextMode === 'paste') {
      const trimmed = pastedDraft.trim();
      if (trimmed.length >= MIN_PASTE_CHARS) {
        onFileExtracted({
          fileMeta: {
            name: 'Pasted Resume Text',
            size: `${trimmed.split(/\s+/).length} words`,
            typeLabel: 'Direct Text Input',
          },
          text: trimmed,
        });
      } else {
        onClearFile();
      }
    } else {
      onClearFile();
    }
  };

  const handlePastedChange = (value) => {
    setPastedDraft(value);
    setErrorMessage('');
    const trimmed = value.trim();
    if (trimmed.length >= MIN_PASTE_CHARS) {
      onFileExtracted({
        fileMeta: {
          name: 'Pasted Resume Text',
          size: `${trimmed.split(/\s+/).length} words`,
          typeLabel: 'Direct Text Input',
        },
        text: trimmed,
      });
    } else {
      onClearFile();
    }
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
    e.target.value = '';
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processSelectedFile(file);
    }
  };

  const openFilePicker = () => {
    inputRef.current?.click();
  };

  const handleRemove = () => {
    setErrorMessage('');
    setProgress(0);
    setShowPreview(false);
    setPastedDraft('');
    onClearFile();
  };

  return (
    <section className="card" aria-labelledby="upload-card-title">
      <div className="card-header">
        <div>
          <h2 id="upload-card-title" className="card-title">
            <FileText size={18} aria-hidden="true" />
            <span>Your Resume</span>
          </h2>
          <p className="card-subtitle">
            Upload a text-selectable PDF/TXT file (up to 5 MB) or paste resume text directly.
          </p>
        </div>
      </div>

      {/* Mode Switcher */}
      <div className="mode-tabs" role="tablist" aria-label="Resume input method">
        <button
          type="button"
          role="tab"
          aria-selected={inputMode === 'upload'}
          className={`mode-tab ${inputMode === 'upload' ? 'active' : ''}`}
          onClick={() => handleModeSwitch('upload')}
        >
          <UploadCloud size={15} aria-hidden="true" />
          <span>Upload File</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={inputMode === 'paste'}
          className={`mode-tab ${inputMode === 'paste' ? 'active' : ''}`}
          onClick={() => handleModeSwitch('paste')}
        >
          <ClipboardPaste size={15} aria-hidden="true" />
          <span>Paste Text</span>
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".pdf,.txt,application/pdf,text/plain"
        className="sr-only"
        onChange={handleInputChange}
        aria-label="Upload resume file"
      />

      {errorMessage && (
        <div
          className="alert alert-error"
          role="alert"
          style={{ marginBottom: '14px' }}
        >
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: '2px' }} />
          <span>{errorMessage}</span>
        </div>
      )}

      {inputMode === 'paste' ? (
        <div className="form-group">
          <div className="form-label">
            <label htmlFor="paste-resume-textarea">Paste Resume Content</label>
            {pastedDraft && (
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={handleRemove}
                style={{ minHeight: '28px', padding: '2px 8px' }}
              >
                <Eraser size={13} aria-hidden="true" />
                <span>Clear</span>
              </button>
            )}
          </div>
          <textarea
            id="paste-resume-textarea"
            className="textarea"
            style={{ minHeight: '245px' }}
            placeholder="Paste your resume text here (Skills, Projects, Education, Experience)..."
            value={pastedDraft}
            onChange={(e) => handlePastedChange(e.target.value)}
          />
          <div className="form-helper">
            <span>
              Useful fallback for .docx files or scanned PDFs.
            </span>
            <span>
              {pastedDraft.trim().length >= MIN_PASTE_CHARS ? (
                <span className="status-pill excellent" style={{ padding: '2px 8px' }}>
                  <CheckCircle2 size={12} aria-hidden="true" />
                  <span>Ready ({pastedDraft.trim().split(/\s+/).length} words)</span>
                </span>
              ) : (
                `${pastedDraft.trim().length} / ${MIN_PASTE_CHARS}+ chars`
              )}
            </span>
          </div>
        </div>
      ) : (
        <>
          {!fileMeta && !isExtracting && (
            <div
              role="button"
              tabIndex={0}
              className={`dropzone ${isDragging ? 'dragging' : ''}`}
              onClick={openFilePicker}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  openFilePicker();
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              aria-label="Drag and drop resume file here, or press Enter to browse"
            >
              <div className="dropzone-icon" aria-hidden="true">
                <UploadCloud size={24} />
              </div>
              <p className="dropzone-title">
                Drop your resume here, or click to browse
              </p>
              <p className="dropzone-subtitle">
                PDF or TXT • Max file size 5 MB • Processed locally in browser
              </p>
            </div>
          )}

          {isExtracting && (
            <div className="file-summary-card" aria-live="polite">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <Loader2 size={18} className="spin" aria-hidden="true" />
                <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>
                  Extracting resume text locally...
                </span>
              </div>
              <div className="progress-track">
                <div className="progress-fill" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          {fileMeta && !isExtracting && (
            <div className="file-summary-card">
              <div className="file-summary-row">
                <div className="file-meta-info">
                  <div className="file-icon-box" aria-hidden="true">
                    <FileText size={20} />
                  </div>
                  <div>
                    <div className="file-name">{fileMeta.name}</div>
                    <div className="file-details">
                      {fileMeta.typeLabel} • {fileMeta.size}
                      {fileMeta.pageCount
                        ? ` • ${fileMeta.pageCount} ${
                            fileMeta.pageCount === 1 ? 'page' : 'pages'
                          }`
                        : ''}
                    </div>
                  </div>
                </div>

                <span className="status-pill excellent">
                  <CheckCircle2 size={14} aria-hidden="true" />
                  <span>Text Extracted</span>
                </span>
              </div>

              <div className="progress-track" aria-hidden="true">
                <div className="progress-fill" style={{ width: '100%' }} />
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '10px',
                  flexWrap: 'wrap',
                }}
              >
                <button
                  type="button"
                  className="preview-toggle-btn"
                  onClick={() => setShowPreview((prev) => !prev)}
                  aria-expanded={showPreview}
                >
                  {showPreview ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  <span>
                    {showPreview ? 'Hide Extracted Text' : 'Show Extracted Text'}
                  </span>
                </button>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={openFilePicker}
                  >
                    <RefreshCw size={14} aria-hidden="true" />
                    <span>Replace</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={handleRemove}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    <span>Remove</span>
                  </button>
                </div>
              </div>

              {showPreview && (
                <div
                  className="extracted-preview-box"
                  aria-label="Extracted resume text preview"
                >
                  {extractedText}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </section>
  );
}
