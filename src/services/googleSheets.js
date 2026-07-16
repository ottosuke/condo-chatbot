const { google } = require('googleapis');
require('dotenv').config();

const auth = new google.auth.JWT(
    process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
    null,
    process.env.GOOGLE_PRIVATE_KEY.replace(/\\n/g, '\n'),
    ['https://www.googleapis.com/auth/spreadsheets.readonly']
);

const sheets = google.sheets({ version: 'v4', auth });

async function getCondoData() {
    try {
        const response = await sheets.spreadsheets.values.get({
            spreadsheetId: process.env.GOOGLE_SHEET_ID,
            range: 'Sheet1!A2:D', // Assuming columns: Name, Size, Floor, Price
        });
        
        const rows = response.data.values;
        if (!rows || rows.length === 0) {
            return [];
        }

        return rows.map(row => ({
            name: row[0],
            size: row[1],
            floor: row[2],
            price: row[3]
        }));
    } catch (error) {
        console.error('Error fetching Google Sheets data:', error);
        return [];
    }
}

module.exports = { getCondoData };
