export default function InputPanel({
  rawText,
  uploadedFileName,
  onTextChange,
  onFileSelect,
  onRunDetection,
  onClear,
  isBusy,
}) {
  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    if (file) {
      onFileSelect(file);
    }
  };

  return (
    <div className="input-group">
      <label className="label">Data Input</label>
      <div 
        className="upload-zone mb-3"
        onClick={() => document.getElementById('file-upload').click()}
      >
        <div className="upload-icon">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
        </div>
        <div className="text-sm font-semibold">
          {uploadedFileName ? (
            <span className="text-secondary">{uploadedFileName}</span>
          ) : (
            <span>Upload CSV or Drag & Drop</span>
          )}
        </div>
        <input
          id="file-upload"
          type="file"
          accept=".csv"
          onChange={handleFileChange}
          hidden
        />
      </div>

      <textarea
        className="textarea-custom mb-3"
        placeholder="Or paste values here (one per line)..."
        value={rawText}
        onChange={(e) => onTextChange(e.target.value)}
        spellCheck="false"
      />

      <div className="d-flex gap-2">
        <button
          className="btn-primary flex-grow-1"
          onClick={onRunDetection}
          disabled={isBusy || (!rawText.trim() && !uploadedFileName)}
        >
          {isBusy ? 'Processing...' : 'Run Analysis'}
        </button>
        <button
          className="btn-outline"
          onClick={onClear}
          title="Clear all"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 6h18"></path><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"></path><path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2"></path></svg>
        </button>
      </div>
    </div>
  );
}
