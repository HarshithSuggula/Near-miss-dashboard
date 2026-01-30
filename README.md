
# Near Miss Analytics Dashboard

A premium, interactive dashboard for visualizing Near Miss incident data, built with **React**, **Vite**, and **Recharts**.
<img width="1920" height="893" alt="Screenshot 2026-01-30 211107" src="https://github.com/user-attachments/assets/19789fdd-6139-4b54-a01d-5d70674b3612" />
<img width="1751" height="568" alt="Screenshot 2026-01-30 211122" src="https://github.com/user-attachments/assets/47e54685-e8c7-45e0-9714-6904ebb4b916" />
<img width="1812" height="625" alt="Screenshot 2026-01-30 211134" src="https://github.com/user-attachments/assets/e04ef0c7-5ca9-4966-8e5d-62ba10772b99" />
<img width="1793" height="696" alt="Screenshot 2026-01-30 211140" src="https://github.com/user-attachments/assets/ca7b61e7-4f22-48a3-b48a-4df9d9f7d188" />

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

- 
