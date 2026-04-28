const currencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const compactCurrencyFormatter = new Intl.NumberFormat('en-PH', {
  style: 'currency',
  currency: 'PHP',
  notation: 'compact',
  minimumFractionDigits: 1,
  maximumFractionDigits: 1,
});

export function formatCurrency(value) {
  return currencyFormatter.format(value);
}

export function formatCompactCurrency(value) {
  return compactCurrencyFormatter.format(value);
}

export function formatNumber(value, digits = 2) {
  return Number(value).toFixed(digits);
}
