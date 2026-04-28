import { formatCurrency, formatNumber } from '../utils/formatters.js';

export default function SummaryPanel({ summary, hasResults }) {
  return (
    <div className="dashboard-grid">
      <div className="glass-card stat-card">
        <span className="stat-label">Total Volume</span>
        <span className="stat-value">{hasResults ? formatCurrency(summary.total) : '$0.00'}</span>
      </div>
      
      <div className="glass-card stat-card">
        <span className="stat-label">Anomalies</span>
        <span className={`stat-value ${summary.anomalyCount > 0 ? 'stat-accent' : ''}`}>
          {hasResults ? summary.anomalyCount : '0'}
        </span>
      </div>

      <div className="glass-card stat-card">
        <span className="stat-label">Average Amount</span>
        <span className="stat-value text-secondary">
          {hasResults ? formatCurrency(summary.mean) : '$0.00'}
        </span>
      </div>

      <div className="glass-card stat-card">
        <span className="stat-label">Std Deviation</span>
        <span className="stat-value">
          {hasResults ? formatCurrency(summary.stdDev) : '$0.00'}
        </span>
      </div>
    </div>
  );
}
