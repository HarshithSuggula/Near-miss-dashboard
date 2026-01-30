
# Near Miss Analytics Dashboard

A premium, interactive dashboard for visualizing Near Miss incident data, built with **React**, **Vite**, and **Recharts**.

## Features
- **Data Visualization**: Interactive charts for Trends, Categories, and Severity distribution.
- **Premium UI**: Clean, modern design with Dark Mode support (system preference).
- **Performance**: Optimized data aggregation and responsive Layout.
- **ETL Process**: Includes a script to process raw JSON into CSV and clean web-ready JSON.

## Setup Instructions

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Process Data** (Optional - Data is already processed in `public/data`)
    If you want to re-run the ETL pipeline on new data:
    ```bash
    node scripts/process-data.cjs
    ```

3.  **Run Locally**
    ```bash
    npm run dev
    ```
    Open http://localhost:5173 to view the dashboard.

4.  **Build for Production**
    ```bash
    npm run build
    ```

## Assumptions & Limitations
- **Data Quality**: The dataset contained unix timestamps which were normalized. Missing categories were labeled "Uncategorized".
- **Browser Support**: Optimized for modern evergreen browsers (Chrome, Edge, Firefox).
- **Status Field**: The dataset lacked a clear "Open/Closed" status, so "Open Cases" is a simulated metric or derived from risk level.

## Technologies
- React 18
- Vite
- Recharts (Visualization)
- Lucide React (Icons)
- CSS Variables (Theming)
