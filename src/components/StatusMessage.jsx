export default function StatusMessage({ error, isLoading, uploadedFileName, hasResults, summary }) {
  if (isLoading) {
    return (
      <div className="glass-card mt-4 p-3 border-primary">
        <div className="d-flex align-items-center gap-3">
          <div className="spinner-border spinner-border-sm text-primary" role="status"></div>
          <span className="text-sm font-semibold">Analyzing dataset...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="glass-card mt-4 p-3 border-accent bg-accent-glow">
        <div className="d-flex align-items-center gap-2 text-accent">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          <span className="text-sm font-bold">Analysis Failed</span>
        </div>
        <p className="mt-2 text-xs text-dim mb-0">{error}</p>
      </div>
    );
  }

  if (hasResults) {
    return (
      <div className="glass-card mt-4 p-3 border-secondary bg-secondary-glow">
        <div className="d-flex align-items-center gap-2 text-secondary">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
          <span className="text-sm font-bold">Analysis Complete</span>
        </div>
        <p className="mt-1 text-xs text-dim mb-0">
          Scanned {uploadedFileName || 'manual input'}. {summary.anomalyCount} outliers found.
        </p>
      </div>
    );
  }

  return null;
}
