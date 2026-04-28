# Gasta

Gasta is a React-based anomaly detection dashboard for finance teams. It helps users upload transaction CSV files, adjust a sensitivity threshold, and visually review unusual transaction amounts using a Z-score model and a D3.js chart.

## Stack

- React
- Vite
- Bootstrap 5
- D3.js
- Papa Parse

## Features

- CSV upload with preferred finance columns such as `transaction_amount`
- Manual transaction amount input
- Z-score anomaly detection in the browser
- Threshold slider and exact threshold field
- D3.js transaction timeline with highlighted anomalies
- Flagged transaction review panel

## Run Locally

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Sample Data

Use the CSV files in [`data/`](/Users/mcclave/Documents/activity/AI/finals/3 anomaly/data):

- [sample-transactions-clean.csv](/Users/mcclave/Documents/activity/AI/finals/3 anomaly/data/sample-transactions-clean.csv)
- [sample-transactions-outliers.csv](/Users/mcclave/Documents/activity/AI/finals/3 anomaly/data/sample-transactions-outliers.csv)
- [sample-expense-breakdown.csv](/Users/mcclave/Documents/activity/AI/finals/3 anomaly/data/sample-expense-breakdown.csv)

`sample-expense-breakdown.csv` is the best file to test the clickable category breakdown in the chart because it includes categories like `Food`, `Transpo`, `Office`, `Utilities`, `Software`, and `Other`.

## Detection Logic

The application uses the Z-score method:

```text
z = (value - mean) / standard deviation
```

A transaction is flagged when:

```text
abs(z) >= threshold
```

## Suggested Screenshots

Capture these for submission:

1. Main dashboard before running detection
2. Clean dataset result
3. Outlier dataset result
4. Threshold change in action

## Project Notes

- This tool is framed as a finance decision-support dashboard.
- A flagged transaction is not automatically fraudulent.
- The output is intended to help finance staff prioritize manual review.
