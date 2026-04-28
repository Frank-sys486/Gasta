export default function ControlPanel({
  threshold,
  onThresholdChange,
  filter,
  onFilterChange,
  disabled,
}) {
  return (
    <div className="input-group mt-4">
      <div className="label mb-3">Analysis Settings</div>
      
      <div className="glass-card p-3 mb-3">
        <div className="d-flex justify-content-between mb-2">
          <span className="text-sm font-semibold">Sensitivity (Z-Threshold)</span>
          <span className="text-primary font-bold">{threshold}σ</span>
        </div>
        <input
          type="range"
          className="slider-custom"
          min="1"
          max="5"
          step="0.1"
          value={threshold}
          onChange={(e) => onThresholdChange(parseFloat(e.target.value))}
          disabled={disabled}
        />
        <div className="d-flex justify-content-between mt-1 text-dim text-xs">
          <span>Loose</span>
          <span>Strict</span>
        </div>
      </div>

      <div className="label mb-2">Result Filter</div>
      <div className="d-flex flex-column gap-2">
        <button
          className={`btn-outline text-start py-2 px-3 ${filter === 'all' ? 'border-primary text-primary' : ''}`}
          onClick={() => onFilterChange('all')}
        >
          All Transactions
        </button>
        <button
          className={`btn-outline text-start py-2 px-3 ${filter === 'flagged' ? 'border-accent text-accent' : ''}`}
          onClick={() => onFilterChange('flagged')}
        >
          Anomalies Only
        </button>
      </div>
    </div>
  );
}
