import { useEffect, useState } from 'react';
import InputPanel from './components/InputPanel.jsx';
import ControlPanel from './components/ControlPanel.jsx';
import SummaryPanel from './components/SummaryPanel.jsx';
import StatusMessage from './components/StatusMessage.jsx';
import AnomalyChart from './components/AnomalyChart.jsx';
import { parseCsvText, parsePastedNumbers } from './utils/parseData.js';
import { detectAnomalies } from './utils/detectAnomalies.js';
import { formatCurrency, formatNumber } from './utils/formatters.js';

const INITIAL_SUMMARY = {
  total: 0,
  anomalyCount: 0,
  mean: 0,
  stdDev: 0,
  threshold: 2,
};

export default function App() {
  const [rawText, setRawText] = useState('');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedRecords, setUploadedRecords] = useState([]);
  const [datasetRecords, setDatasetRecords] = useState([]);
  const [inputSource, setInputSource] = useState('manual');
  const [threshold, setThreshold] = useState(2);
  const [filter, setFilter] = useState('all');
  const [results, setResults] = useState([]);
  const [summary, setSummary] = useState(INITIAL_SUMMARY);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!datasetRecords.length) {
      setResults([]);
      setSummary((current) => ({ ...INITIAL_SUMMARY, threshold: current.threshold || threshold }));
      return;
    }

    const next = detectAnomalies(datasetRecords, threshold);
    setResults(next.results);
    setSummary(next.summary);
  }, [datasetRecords, threshold]);

  const hasResults = results.length > 0;
  const flaggedResults = results
    .filter((entry) => entry.anomaly)
    .sort((left, right) => Math.abs(right.zScore) - Math.abs(left.zScore))
    .slice(0, 10);

  const handleRunDetection = () => {
    if (inputSource === 'csv' && uploadedRecords.length) {
      setError('');
      setDatasetRecords(uploadedRecords);
      return;
    }

    const parsed = parsePastedNumbers(rawText);
    if (parsed.error) {
      setError(parsed.error);
      setDatasetRecords([]);
      return;
    }

    setError('');
    setDatasetRecords(parsed.records);
  };

  const handleClear = () => {
    setRawText('');
    setUploadedFileName('');
    setUploadedRecords([]);
    setDatasetRecords([]);
    setInputSource('manual');
    setThreshold(2);
    setFilter('all');
    setResults([]);
    setSummary(INITIAL_SUMMARY);
    setError('');
    setIsLoading(false);
  };

  const handleFileSelect = async (file) => {
    if (!file) return;

    setIsLoading(true);
    setError('');

    try {
      const csvText = await file.text();
      const parsed = parseCsvText(csvText);

      if (parsed.error) throw new Error(parsed.error);

      setUploadedFileName(file.name);
      setUploadedRecords(parsed.records);
      setInputSource('csv');
      setRawText(parsed.values.join('\n'));
      setDatasetRecords([]);
      setResults([]);
      setSummary((current) => ({ ...INITIAL_SUMMARY, threshold: current.threshold || threshold }));
    } catch (caughtError) {
      setUploadedFileName(file.name);
      setUploadedRecords([]);
      setInputSource('manual');
      setRawText('');
      setDatasetRecords([]);
      setResults([]);
      setSummary((current) => ({ ...INITIAL_SUMMARY, threshold: current.threshold || threshold }));
      setError(caughtError.message || 'Unable to parse the CSV file.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-logo">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
          <span className="brand-name">Gasta</span>
        </div>

        <InputPanel
          rawText={rawText}
          uploadedFileName={uploadedFileName}
          onTextChange={(nextValue) => {
            setRawText(nextValue);
            setInputSource('manual');
          }}
          onFileSelect={handleFileSelect}
          onRunDetection={handleRunDetection}
          onClear={handleClear}
          isBusy={isLoading}
        />

        <ControlPanel
          threshold={threshold}
          onThresholdChange={setThreshold}
          filter={filter}
          onFilterChange={setFilter}
          disabled={!hasResults}
        />

        <StatusMessage
          error={error}
          isLoading={isLoading}
          uploadedFileName={uploadedFileName}
          hasResults={hasResults}
          summary={summary}
        />
      </aside>

      <main className="main-content">
        <header className="mb-5">
          <h1 className="text-3xl font-bold mb-2">Anomaly Detection Dashboard</h1>
          <p className="text-muted">Real-time financial transaction monitoring and risk assessment.</p>
        </header>

        <SummaryPanel summary={summary} hasResults={hasResults} />

        <div className="main-grid">
          <div className="chart-container">
            <section className="glass-card">
              <div className="chart-header">
                <h2 className="chart-title font-display">Transaction Overview</h2>
                <span className={`badge ${hasResults ? 'badge-active' : 'badge-idle'}`}>
                  {hasResults ? `${results.length} records` : 'Ready'}
                </span>
              </div>
              <AnomalyChart results={results} filter={filter} summary={summary} />
            </section>
          </div>

          <div className="flagged-container">
            <section className="glass-card">
              <h2 className="chart-title font-display mb-4">Risk Queue</h2>
              
              <div className="review-list">
                {flaggedResults.length ? (
                  flaggedResults.map((entry) => (
                    <article className="review-card-mini" key={entry.index}>
                      <div className="review-header">
                        <span className="text-accent font-bold">Z-SCORE: {formatNumber(entry.zScore, 2)}</span>
                        <span className="text-dim">#{entry.index + 1}</span>
                      </div>
                      <div className="review-amount">{formatCurrency(entry.value)}</div>
                      <div className="review-meta">{entry.category}</div>
                    </article>
                  ))
                ) : (
                  <div className="text-center py-5 text-dim">
                    <p>{hasResults ? 'No high-risk transactions detected.' : 'Load data to begin analysis.'}</p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
