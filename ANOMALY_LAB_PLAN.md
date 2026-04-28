# Anomaly Detection Lab Plan (React Version)

Based on: `files/Anomaly Detection Lab Activity.pdf`

## 1. Objective

Build a finance-focused anomaly detection application that lets finance staff:

1. Upload a CSV file or paste transaction-related numeric data
2. Adjust a detection threshold
3. Run anomaly detection
4. Visualize normal and anomalous financial values clearly
5. Review suspicious records in a clean, interactive interface

## Finance Positioning

This software is designed specifically for the `finance department`.

Recommended target client:

1. finance department of a small to medium organization
2. school finance office
3. accounting or treasury unit
4. internal audit support team

Recommended target users:

1. finance officer
2. accountant
3. budget analyst
4. accounts payable staff
5. internal auditor

Recommended one-line positioning:

`A finance-focused anomaly detection dashboard that helps staff upload transaction data, identify unusual amounts, and review suspicious entries visually.`

Consulting guidance:

1. position the tool as a `decision-support tool`
2. say it `flags unusual transactions for review`
3. say it `helps identify suspicious numeric patterns`
4. avoid claiming it `automatically detects fraud`

## 2. Stack Decision

The PDF mentions `PHP`, but since the project is flexible and you prefer React, the recommended stack is:

1. `React` for the UI
2. `Vite` for fast setup and development
3. `Bootstrap 5` for layout and styling
4. `D3.js` for visualization
5. Plain `JavaScript` anomaly detection logic inside the React app

Recommended approach:

1. Build the first version as a `React-only` app
2. Run anomaly detection on the client side
3. Add a backend later only if your instructor explicitly asks for server-side processing

Why this is the best fit:

1. Faster to build within the lab time
2. Cleaner component structure
3. Easier state handling for file upload, threshold changes, and chart updates
4. Still matches the main deliverable: a working anomaly detection web app with visualization
5. Fits a finance department use case without needing enterprise integration

## 3. Recommended Detection Method

Use the `Z-score` method for version 1.

Why:

1. It is explicitly allowed by the PDF
2. It is easy to implement in JavaScript
3. It is easy to explain during the demo
4. It gives clear outputs:
   - mean
   - standard deviation
   - z-score per point
   - anomaly flag

Basic rule:

```text
anomaly if abs(zScore) >= threshold
```

## 4. Recommended Project Structure

```text
anomaly-lab/
├── package.json
├── index.html
├── README.md
├── public/
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── styles.css
│   ├── components/
│   │   ├── Navbar.jsx
│   │   ├── InputPanel.jsx
│   │   ├── ControlPanel.jsx
│   │   ├── SummaryPanel.jsx
│   │   └── AnomalyChart.jsx
│   └── utils/
│       ├── parseData.js
│       └── detectAnomalies.js
├── data/
│   ├── sample-transactions-clean.csv
│   └── sample-transactions-outliers.csv
└── assets/
    └── screenshots/
```

## 5. Component Responsibilities

### `App.jsx`

Main state manager for:

1. raw input data
2. parsed numeric values
3. threshold
4. detection results
5. loading state
6. error messages

### `InputPanel.jsx`

Contains:

1. CSV upload input
2. textarea for pasted values
3. helper text for accepted input format, such as transaction amounts
4. Run Detection button
5. Clear button

### `ControlPanel.jsx`

Contains:

1. threshold slider
2. threshold number input
3. optional filter selector:
   - all points
   - anomalies only
   - normal only

### `SummaryPanel.jsx`

Shows:

1. total transactions
2. flagged transactions
3. mean
4. standard deviation
5. selected threshold

### `AnomalyChart.jsx`

Responsible for:

1. rendering the chart with D3.js
2. drawing points and axes
3. coloring anomalies differently
4. showing tooltips
5. updating when data or threshold changes

### `parseData.js`

Handles:

1. CSV parsing
2. pasted value parsing
3. conversion to numeric arrays
4. validation and cleanup

### `detectAnomalies.js`

Handles:

1. mean calculation
2. variance and standard deviation
3. z-score computation
4. anomaly classification
5. result formatting for the chart

## 6. Build Plan

### Phase 1: Setup the React App

1. Create a React project with Vite
2. Install the required dependencies
3. Add Bootstrap and D3.js
4. Create the `src/components`, `src/utils`, `data`, and `assets/screenshots` folders

Expected result:

1. The project runs locally
2. A blank React page loads successfully

### Phase 2: Build the Layout

Create the main screen with:

1. top navbar with the app title
2. left or top input section
3. summary panel
4. chart container
5. feedback area for errors and loading state

UI requirements to satisfy the rubric:

1. responsive layout
2. clean spacing
3. readable labels
4. visible actions and results

### Phase 3: Handle Data Input

Support two data entry modes:

1. Upload CSV
2. Paste numeric transaction values

Parsing rules:

1. Accept comma-separated or line-by-line numbers
2. Ignore empty lines
3. Reject invalid numeric input
4. If a CSV has multiple columns, prefer `amount`, `transaction_amount`, `payment_amount`, or the first numeric column for the first version

Validation rules:

1. show an error if no numeric values are found
2. show an error if the dataset is empty
3. require at least a few values before detection runs

### Phase 4: Implement Anomaly Detection Logic

In `detectAnomalies.js`:

1. compute mean
2. compute variance
3. compute standard deviation
4. compute z-score for each point
5. mark anomalies using the threshold

Suggested result structure:

```js
{
  index: 0,
  value: 42,
  zScore: 0.31,
  anomaly: false
}
```

### Phase 5: Connect Input to Detection

When the user clicks `Run Detection`:

1. parse the input
2. validate the values
3. run the detection function
4. store the results in React state
5. update the summary panel
6. render the chart

When the threshold changes:

1. re-run detection using the existing dataset
2. update summary values
3. redraw the chart

### Phase 6: Render the Visualization

Use D3.js to create a chart.

Recommended chart: `line chart with points`

Why:

1. Good for sequential transaction data
2. Outliers are easy to spot
3. Simple to explain in a demo

Required chart features:

1. x-axis for transaction index
2. y-axis for transaction amount
3. line path for the series
4. normal points in blue or teal
5. anomalies in red
6. tooltip showing:
   - transaction index
   - transaction amount
   - z-score
   - anomaly status
7. chart title
8. axis labels
9. gridlines

### Phase 7: Add Interactivity

Priority features:

1. threshold slider
2. hover tooltip
3. result filter
4. reset button

Optional if time remains:

1. zoom and pan
2. animated chart transition
3. downloadable result summary

### Phase 8: Testing

Prepare at least two datasets:

1. `sample-transactions-clean.csv`
2. `sample-transactions-outliers.csv`

Testing checklist:

1. CSV upload works
2. pasted values work
3. invalid input shows a clear error
4. threshold changes update the anomaly count
5. chart redraws correctly
6. anomalies are visually distinct
7. the layout works on desktop and mobile

### Phase 9: Documentation

Create `README.md` with:

1. project title
2. objective
3. stack used
4. anomaly detection method
5. formula explanation
6. input format
7. how to run the app
8. finance-oriented sample datasets used
9. screenshots
10. reflection answers

Reflection questions from the PDF:

1. Which anomaly detection method did you choose and why?
2. How did changing the threshold affect the number of anomalies detected?
3. If this tool were deployed in a real-world setting, what additional features would you add?
4. What was the most difficult part of the activity, and how did you resolve it?

### Phase 10: Demo Preparation

Plan a 3 to 5 minute demo:

1. Introduce the app
2. Show the upload and paste options
3. Run the normal transactions dataset
4. Run the suspicious transactions dataset
5. Change the threshold live
6. Explain why some transaction amounts are flagged
7. Briefly explain the Z-score logic

## 7. Step-by-Step Build Order

Build in this order:

1. Scaffold the React project
2. Set up Bootstrap and base styling
3. Create the main page layout
4. Build the input panel
5. Implement parsing in `parseData.js`
6. Implement Z-score logic in `detectAnomalies.js`
7. Connect the Run Detection action to React state
8. Build the summary panel
9. Render the first D3.js chart
10. Add the threshold slider
11. Add tooltips and filtering
12. Test with two datasets
13. Capture screenshots
14. Write the README
15. Zip the final project

## 8. Required Deliverables

Your final submission should include:

1. Complete working React web application in a zipped folder
2. Finance-related sample dataset used for testing in CSV format
3. `README.md` or documentation with screenshots
4. Live demo during presentation

## 9. Submission Checklist

Before submission, confirm:

1. `package.json` is included
2. the React app runs without missing files
3. CSV upload works
4. pasted numeric input works
5. anomaly detection works correctly
6. the chart highlights anomalies clearly
7. the threshold can be adjusted interactively
8. screenshots are included in the documentation
9. two finance-related datasets are included in the `data` folder
10. the project is zipped using the required filename format

Required filename:

```text
SECTION_LASTNAME_FIRSTNAME_AnomalyLab.zip
```

## 10. Rubric-Focused Priorities

To maximize the score, focus on:

1. correct anomaly detection logic
2. clear and accurate visualization
3. interactive controls that actually work
4. clean, responsive UI
5. complete documentation with screenshots and explanation

## 11. Minimum Viable Version

If time becomes tight, finish this version first:

1. React page with upload or pasted input
2. Z-score calculation in `detectAnomalies.js`
3. threshold input
4. D3.js chart with blue normal transaction points and red flagged points
5. summary panel
6. README with screenshots

Then improve with:

1. better styling
2. tooltip polish
3. filtering
4. animation

## 12. Optional Backend Fallback

If later you are told that processing must happen outside the browser, keep the React frontend and add a small API layer.

Fallback option:

1. React frontend
2. lightweight backend endpoint
3. frontend sends numeric values and threshold
4. backend returns anomaly results as JSON

This means you do not need to redesign the UI if the requirement changes later.

## 13. Final Output Package

```text
SECTION_LASTNAME_FIRSTNAME_AnomalyLab.zip
├── package.json
├── index.html
├── README.md
├── public/
├── src/
│   ├── App.jsx
│   ├── main.jsx
│   ├── styles.css
│   ├── components/
│   └── utils/
├── data/
│   ├── sample-transactions-clean.csv
│   └── sample-transactions-outliers.csv
└── assets/
    └── screenshots/
```

## 14. Suggested Next Action

Start by scaffolding the React app and implementing just three things first:

1. input panel
2. Z-score logic
3. basic D3 chart

That gives you a working foundation quickly, and everything else can be layered on top after that.

## 15. Development Readiness

The current plan is now intended to be development-ready.

That means it should answer these questions before coding starts:

1. what stack to use
2. what files to create
3. what each component is responsible for
4. how the data flows through the app
5. what features are required for the first working version
6. what counts as done before submission

## 16. Setup Commands

Use these commands when starting the project:

```bash
npm create vite@latest anomaly-lab -- --template react
cd anomaly-lab
npm install
npm install bootstrap d3 papaparse
npm run dev
```

Why these dependencies:

1. `bootstrap` for responsive layout
2. `d3` for chart rendering
3. `papaparse` for reliable CSV parsing

## 17. Development File Plan

Create or organize the files like this:

```text
src/
├── main.jsx
├── App.jsx
├── styles.css
├── components/
│   ├── Navbar.jsx
│   ├── InputPanel.jsx
│   ├── ControlPanel.jsx
│   ├── SummaryPanel.jsx
│   ├── StatusMessage.jsx
│   └── AnomalyChart.jsx
└── utils/
    ├── parseData.js
    ├── detectAnomalies.js
    └── formatters.js
```

File responsibilities:

1. `main.jsx`
   - mount the React app
   - import Bootstrap and app styles
2. `App.jsx`
   - hold the main application state
   - connect input, detection, summary, and chart
3. `styles.css`
   - custom theme, spacing, tooltip, and chart styles
4. `Navbar.jsx`
   - app title and short subtitle
5. `InputPanel.jsx`
   - CSV upload
   - paste box
   - run and clear actions
6. `ControlPanel.jsx`
   - threshold slider
   - threshold numeric field
   - filter control
7. `SummaryPanel.jsx`
   - stats cards
8. `StatusMessage.jsx`
   - loading, empty, and error states
9. `AnomalyChart.jsx`
   - D3 rendering
10. `parseData.js`
   - parse textarea text and CSV content into numeric arrays
11. `detectAnomalies.js`
   - run Z-score logic and build result objects
12. `formatters.js`
   - number formatting helpers for the UI

## 18. State Model

Use a single top-level state model in `App.jsx` like this:

```js
{
  rawText: "",
  uploadedFileName: "",
  values: [],
  threshold: 2,
  filter: "all",
  results: [],
  summary: {
    total: 0,
    anomalyCount: 0,
    mean: 0,
    stdDev: 0
  },
  isLoading: false,
  error: ""
}
```

State update rules:

1. `rawText` changes when the user pastes data
2. `uploadedFileName` changes when a CSV is chosen
3. `values` stores the parsed numeric dataset
4. `threshold` triggers re-detection when changed
5. `filter` controls what the chart displays
6. `results` stores one object per transaction or data point
7. `summary` stores aggregate metrics for quick display
8. `error` is set only for user-facing validation or parsing failures

## 19. Utility Contracts

### `parseData.js`

Implement these functions:

```js
parsePastedNumbers(rawText)
parseCsvText(csvText)
normalizeValues(values)
```

Expected behavior:

1. accept commas, newlines, or both
2. trim whitespace
3. remove empty items
4. reject non-numeric values
5. return a clean numeric array

Suggested return shape:

```js
{
  values: [12, 14, 18, 99],
  error: ""
}
```

### `detectAnomalies.js`

Implement one main function:

```js
detectAnomalies(values, threshold)
```

Suggested return shape:

```js
{
  summary: {
    total: 4,
    anomalyCount: 1,
    mean: 35.75,
    stdDev: 36.21,
    threshold: 2
  },
  results: [
    { index: 0, value: 12, zScore: -0.66, anomaly: false },
    { index: 1, value: 14, zScore: -0.60, anomaly: false },
    { index: 2, value: 18, zScore: -0.49, anomaly: false },
    { index: 3, value: 99, zScore: 1.75, anomaly: false }
  ]
}
```

Implementation rules:

1. handle empty arrays safely
2. handle zero standard deviation safely
3. avoid mutating the original array
4. round displayed values in the UI, not in the core calculations

## 20. Chart Specification

`AnomalyChart.jsx` should implement these behaviors:

1. clear the previous SVG before re-rendering
2. compute dimensions from the container width
3. create margins for axes and labels
4. map transaction index to the x-axis
5. map transaction amount to the y-axis
6. render a line across all transactions
7. render circles on each point
8. apply red styling to anomalies
9. apply blue or teal styling to normal points
10. show a tooltip on hover
11. support filtered views without breaking axes

Tooltip content:

1. transaction number
2. transaction amount
3. z-score
4. anomaly or normal label

## 21. Acceptance Criteria

The app is ready for submission when all of these are true:

1. the app starts with `npm run dev`
2. the user can upload a CSV file
3. the user can paste numeric transaction values manually
4. invalid input shows a clear error message
5. valid input produces summary metrics
6. the chart displays all transactions clearly
7. anomalies are visually distinct
8. changing the threshold updates the results immediately
9. the UI works on desktop and mobile widths
10. two finance sample CSV datasets are included
11. the README explains how to run and use the app
12. screenshots are captured for documentation

## 22. Development Sequence

Use this exact implementation order:

1. scaffold the Vite React project
2. install `bootstrap`, `d3`, and `papaparse`
3. create the folder structure
4. build the static page layout
5. wire `InputPanel.jsx` to local state
6. implement `parsePastedNumbers`
7. implement `parseCsvText`
8. implement `detectAnomalies`
9. connect Run Detection to the parser and detector
10. render summary stats
11. build the first D3 chart
12. connect the threshold slider to re-run detection
13. add filtering
14. polish validation, loading, and empty states
15. test both sample datasets
16. capture screenshots
17. write the README
18. zip the final submission

## 23. Sample Dataset Plan

Prepare these files in `data/`:

### `sample-transactions-clean.csv`

Use normal transaction amounts with small variation, for example:

```csv
transaction_amount
1850
1920
1885
1940
1905
1875
1910
1950
1890
1930
```

### `sample-transactions-outliers.csv`

Use mostly normal transaction amounts with a few obvious spikes:

```csv
transaction_amount
1850
1920
1885
1940
7250
1905
1875
1910
8430
1890
1930
9100
```

## 24. Risks and Fallbacks

Potential risks during development:

1. CSV files may contain multiple financial columns
2. CSV files may include headers or empty rows
3. D3 rendering may duplicate SVG content on re-render
4. threshold changes may cause stale state if not wired correctly

Fallback decisions:

1. for the first version, prefer `transaction_amount` or the first numeric column found
2. ignore empty rows automatically
3. rebuild the SVG on each chart update
4. keep detection logic in a pure utility function

## 25. Handoff to Development Phase

After this document, the next practical step is not more planning.

The next step is implementation:

1. scaffold the React app
2. create the component and utility files
3. implement parsing and Z-score detection
4. connect the UI to the D3 chart

At this point, the plan should be detailed enough to move directly into development.
