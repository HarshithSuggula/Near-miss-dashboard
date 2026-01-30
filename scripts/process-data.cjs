
const fs = require('fs');
const path = require('path');
const Papa = require('papaparse');

const INPUT_PATH = path.join(__dirname, '../public/data/dataset.json');
const OUTPUT_JSON_PATH = path.join(__dirname, '../public/data/cleaned_dataset.json');
const OUTPUT_CSV_PATH = path.join(__dirname, '../public/data/dataset.csv');

async function processData() {
    try {
        console.log('Reading dataset...');
        if (!fs.existsSync(INPUT_PATH)) {
            console.error(`File not found: ${INPUT_PATH}`);
            process.exit(1);
        }
        const rawData = fs.readFileSync(INPUT_PATH, 'utf8');
        const data = JSON.parse(rawData);

        console.log(`Total records: ${data.length}`);

        const cleanedData = data.map(item => {
            // Convert timestamps to ISO dates
            const incidentDate = item.incident_date ? new Date(item.incident_date) : null;

            return {
                id: item.id || (item._id && item._id.$oid) || 'unknown',
                date: incidentDate ? incidentDate.toISOString() : null,
                year: item.year || (incidentDate ? incidentDate.getFullYear() : null),
                month: item.month || (incidentDate ? incidentDate.getMonth() + 1 : null),
                week: item.week,
                day_of_year: item.day_of_year,

                region: item.region || 'Unknown',
                location: item.location || 'Unknown',
                job: item.job || 'Unknown',

                severity: item.severity_level ?? 0,
                risk_level: item.violation_risk_severity_level ?? 0,

                category: item.primary_category || 'Uncategorized',
                sub_category: item.near_miss_sub_category || 'None',
                cause: item.action_cause || 'Other',
                behavior_type: item.behavior_type || 'Unknown',
                unsafe_type: item.unsafe_condition_or_behavior || 'Unknown',

                is_lcv: item.is_lcv || false
            };
        });

        // Write Cleaned JSON
        console.log('Writing cleaned JSON...');
        fs.writeFileSync(OUTPUT_JSON_PATH, JSON.stringify(cleanedData, null, 2));

        // Convert to CSV
        console.log('Converting to CSV...');
        const csv = Papa.unparse(cleanedData);
        fs.writeFileSync(OUTPUT_CSV_PATH, csv);

        console.log('ETL Process Completed Successfully!');
        console.log(`JSON saved to: ${OUTPUT_JSON_PATH}`);
        console.log(`CSV saved to: ${OUTPUT_CSV_PATH}`);

    } catch (error) {
        console.error('Error processing data:', error);
        process.exit(1);
    }
}

processData();
