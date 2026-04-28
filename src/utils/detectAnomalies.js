function calculateMean(values) {
  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function calculateVariance(values, mean) {
  return values.reduce((sum, value) => sum + (value - mean) ** 2, 0) / values.length;
}

function normalizeRecord(record, index) {
  if (typeof record === 'number') {
    return {
      value: record,
      category: 'Other',
      transactionId: '',
      description: '',
      date: '',
      label: `Txn #${index + 1}`,
    };
  }

  return {
    value: record.value,
    category: record.category || 'Other',
    transactionId: record.transactionId || '',
    description: record.description || '',
    date: record.date || '',
    label: record.label || record.transactionId || record.description || `Txn #${index + 1}`,
  };
}

export function detectAnomalies(records, threshold) {
  if (!records.length) {
    return {
      summary: {
        total: 0,
        anomalyCount: 0,
        mean: 0,
        stdDev: 0,
        threshold,
      },
      results: [],
    };
  }

  const normalizedRecords = records.map(normalizeRecord);
  const values = normalizedRecords.map((record) => record.value);
  const mean = calculateMean(values);
  const variance = calculateVariance(values, mean);
  const stdDev = Math.sqrt(variance);

  const results = normalizedRecords.map((record, index) => {
    const zScore = stdDev > 0 ? (record.value - mean) / stdDev : 0;
    return {
      index,
      ...record,
      zScore,
      anomaly: stdDev > 0 ? Math.abs(zScore) >= threshold : false,
    };
  });

  return {
    summary: {
      total: values.length,
      anomalyCount: results.filter((entry) => entry.anomaly).length,
      mean,
      stdDev,
      threshold,
    },
    results,
  };
}
