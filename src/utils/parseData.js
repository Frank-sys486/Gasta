import Papa from 'papaparse';

function parseNumberish(value) {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (value === null || value === undefined) {
    return null;
  }

  let text = String(value).trim();
  if (!text) {
    return null;
  }

  let negative = false;
  if (text.startsWith('(') && text.endsWith(')')) {
    negative = true;
    text = text.slice(1, -1);
  }

  text = text.replace(/[₱$€£¥%\s]/g, '').replace(/,/g, '');

  if (!/^[-+]?\d*\.?\d+$/.test(text)) {
    return null;
  }

  const number = Number(text);
  if (!Number.isFinite(number)) {
    return null;
  }

  return negative ? -number : number;
}

function cleanText(value) {
  if (value === null || value === undefined) {
    return '';
  }

  return String(value).trim();
}

function normalizeHeader(value) {
  return cleanText(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
}

function formatCategory(value) {
  const text = cleanText(value);
  if (!text) {
    return 'Other';
  }

  return text
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map((segment) => segment.charAt(0).toUpperCase() + segment.slice(1).toLowerCase())
    .join(' ');
}

function getHeaderIndex(headers, exactNames, partialNames = []) {
  for (const name of exactNames) {
    const foundIndex = headers.findIndex((header) => header === name);
    if (foundIndex >= 0) {
      return foundIndex;
    }
  }

  return headers.findIndex((header) => partialNames.some((partial) => header.includes(partial)));
}

function getPreferredAmountColumnIndex(headers) {
  return getHeaderIndex(
    headers,
    ['transaction_amount', 'amount', 'expense_amount', 'payment_amount', 'cost', 'total_amount', 'value', 'total'],
    ['amount', 'expense', 'payment', 'cost', 'revenue', 'value', 'total'],
  );
}

function getBestNumericColumn(rows) {
  const maxWidth = rows.reduce((largest, row) => Math.max(largest, row.length), 0);
  let bestColumn = -1;
  let bestScore = -1;

  for (let columnIndex = 0; columnIndex < maxWidth; columnIndex += 1) {
    let numericCount = 0;
    let populatedCount = 0;

    for (const row of rows) {
      const cell = row[columnIndex];
      if (cell === undefined || cell === null || cleanText(cell) === '') {
        continue;
      }

      populatedCount += 1;
      if (parseNumberish(cell) !== null) {
        numericCount += 1;
      }
    }

    const score = populatedCount ? numericCount / populatedCount : 0;
    if (numericCount > 0 && score > bestScore) {
      bestScore = score;
      bestColumn = columnIndex;
    }
  }

  return bestColumn;
}

function buildCsvRecords(rows) {
  if (!rows.length) {
    return [];
  }

  const firstRow = rows[0].map(cleanText);
  const hasHeader =
    firstRow.some((cell) => /[a-zA-Z]/.test(cell)) &&
    firstRow.some((cell) => parseNumberish(cell) === null);

  const headers = hasHeader ? firstRow.map(normalizeHeader) : rows[0].map((_, index) => `column_${index + 1}`);
  const dataRows = hasHeader ? rows.slice(1) : rows;
  const amountIndex = (() => {
    const preferredIndex = hasHeader ? getPreferredAmountColumnIndex(headers) : -1;
    return preferredIndex >= 0 ? preferredIndex : getBestNumericColumn(dataRows);
  })();

  if (amountIndex < 0) {
    return [];
  }

  const categoryIndex = hasHeader
    ? getHeaderIndex(
        headers,
        ['category', 'expense_category', 'transaction_category', 'cost_category', 'expense_type', 'type', 'group'],
        ['category', 'expense_type', 'cost_type', 'type', 'group'],
      )
    : -1;

  const dateIndex = hasHeader
    ? getHeaderIndex(headers, ['transaction_date', 'date', 'expense_date', 'posted_date'], ['date'])
    : -1;

  const transactionIdIndex = hasHeader
    ? getHeaderIndex(headers, ['transaction_id', 'id', 'reference', 'receipt_no'], ['transaction_id', 'reference', 'receipt'])
    : -1;

  const descriptionIndex = hasHeader
    ? getHeaderIndex(
        headers,
        ['description', 'merchant', 'vendor', 'payee', 'particulars', 'details', 'note'],
        ['description', 'merchant', 'vendor', 'payee', 'details', 'note'],
      )
    : -1;

  return dataRows
    .map((row, rowIndex) => {
      const value = parseNumberish(row[amountIndex]);
      if (value === null) {
        return null;
      }

      const transactionId = transactionIdIndex >= 0 ? cleanText(row[transactionIdIndex]) : '';
      const description = descriptionIndex >= 0 ? cleanText(row[descriptionIndex]) : '';
      const date = dateIndex >= 0 ? cleanText(row[dateIndex]) : '';

      return {
        value,
        category: categoryIndex >= 0 ? formatCategory(row[categoryIndex]) : 'Other',
        transactionId,
        description,
        date,
        label: transactionId || description || `Txn #${rowIndex + 1}`,
      };
    })
    .filter(Boolean);
}

export function normalizeValues(values) {
  const normalized = [];

  for (const value of values) {
    const parsed = parseNumberish(value);
    if (parsed !== null) {
      normalized.push(parsed);
    }
  }

  return normalized;
}

export function parsePastedNumbers(rawText) {
  if (!rawText.trim()) {
    return {
      values: [],
      records: [],
      error: 'Provide at least one transaction amount before running detection.',
    };
  }

  const tokens = rawText.split(/[\n,;]+/).map((token) => token.trim());
  const invalidTokens = [];
  const values = [];

  for (const token of tokens) {
    if (!token) {
      continue;
    }

    const parsed = parseNumberish(token);
    if (parsed === null) {
      invalidTokens.push(token);
      continue;
    }

    values.push(parsed);
  }

  if (invalidTokens.length) {
    return {
      values: [],
      records: [],
      error: `Remove non-numeric transaction values before continuing. Invalid entries: ${invalidTokens
        .slice(0, 3)
        .join(', ')}${invalidTokens.length > 3 ? '...' : ''}`,
    };
  }

  if (values.length < 3) {
    return {
      values: [],
      records: [],
      error: 'Use at least three transaction amounts so the anomaly scan has enough context.',
    };
  }

  return {
    values,
    records: values.map((value, index) => ({
      value,
      category: 'Other',
      transactionId: '',
      description: 'Manual entry',
      date: '',
      label: `Manual entry ${index + 1}`,
    })),
    error: '',
  };
}

export function parseCsvText(csvText) {
  const parsed = Papa.parse(csvText.trim(), {
    skipEmptyLines: true,
  });

  if (parsed.errors.length) {
    return {
      values: [],
      records: [],
      error: 'The CSV file could not be parsed. Check the delimiter and row formatting.',
    };
  }

  const rows = parsed.data.filter((row) => Array.isArray(row) && row.length);
  const records = buildCsvRecords(rows);
  const values = records.map((record) => record.value);

  if (!values.length) {
    return {
      values: [],
      records: [],
      error: 'No usable numeric finance column was found in the CSV file.',
    };
  }

  if (values.length < 3) {
    return {
      values: [],
      records: [],
      error: 'The CSV file needs at least three numeric transaction amounts.',
    };
  }

  return { values, records, error: '' };
}
