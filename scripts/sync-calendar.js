const https = require('https');
const fs = require('fs');
const path = require('path');

function fetchUrl(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            if (res.statusCode !== 200) {
                reject(new Error(`HTTP Status ${res.statusCode}`));
                return;
            }
            let data = '';
            res.on('data', chunk => data += chunk);
            res.on('end', () => resolve(data));
        }).on('error', reject);
    });
}

function parseYYYYMMDD(str) {
    const y = parseInt(str.substring(0, 4), 10);
    const m = parseInt(str.substring(4, 6), 10) - 1; // 0-indexed
    const d = parseInt(str.substring(6, 8), 10);
    return new Date(Date.UTC(y, m, d));
}

function getDatesInRange(startStr, endStr) {
    const dates = [];
    const start = parseYYYYMMDD(startStr);
    const end = parseYYYYMMDD(endStr);
    
    let current = new Date(start.getTime());
    // iCal end date is exclusive (check-out date is free for next guests check-in)
    while (current < end) {
        const y = current.getUTCFullYear();
        const m = String(current.getUTCMonth() + 1).padStart(2, '0');
        const d = String(current.getUTCDate()).padStart(2, '0');
        dates.push(`${y}-${m}-${d}`);
        current.setUTCDate(current.getUTCDate() + 1);
    }
    return dates;
}

function parseIcal(icalText) {
    const lines = icalText.split(/\r?\n/);
    const blockedDates = new Set();
    
    let inEvent = false;
    let dtStart = null;
    let dtEnd = null;
    
    for (let line of lines) {
        line = line.trim();
        if (line.startsWith('BEGIN:VEVENT')) {
            inEvent = true;
            dtStart = null;
            dtEnd = null;
        } else if (line.startsWith('END:VEVENT')) {
            inEvent = false;
            if (dtStart && dtEnd) {
                const dates = getDatesInRange(dtStart, dtEnd);
                dates.forEach(d => blockedDates.add(d));
            }
        } else if (inEvent) {
            if (line.startsWith('DTSTART')) {
                const match = line.match(/\d{8}/);
                if (match) dtStart = match[0];
            } else if (line.startsWith('DTEND')) {
                const match = line.match(/\d{8}/);
                if (match) dtEnd = match[0];
            }
        }
    }
    
    return Array.from(blockedDates).sort();
}

async function main() {
    const urlMorze = process.env.ICAL_URL_MORZE;
    const urlPlaza = process.env.ICAL_URL_PLAZA;
    
    const availability = {
        morze: [],
        plaza: []
    };
    
    if (urlMorze) {
        console.log('Fetching iCal for Apartment Morze...');
        try {
            const icalText = await fetchUrl(urlMorze);
            availability.morze = parseIcal(icalText);
            console.log(`Morze: found ${availability.morze.length} blocked days.`);
        } catch (err) {
            console.error('Error fetching Morze iCal:', err.message);
            process.exit(1);
        }
    } else {
        console.log('ICAL_URL_MORZE env is not set. Skipping Morze.');
    }
    
    if (urlPlaza) {
        console.log('Fetching iCal for Apartment Plaza...');
        try {
            const icalText = await fetchUrl(urlPlaza);
            availability.plaza = parseIcal(icalText);
            console.log(`Plaza: found ${availability.plaza.length} blocked days.`);
        } catch (err) {
            console.error('Error fetching Plaza iCal:', err.message);
            process.exit(1);
        }
    } else {
        console.log('ICAL_URL_PLAZA env is not set. Skipping Plaza.');
    }
    
    const filePath = path.join(__dirname, '../opinie/availability.json');
    
    let existingData = {};
    if (fs.existsSync(filePath)) {
        try {
            existingData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        } catch (e) {
            existingData = {};
        }
    }
    
    const finalData = {
        morze: urlMorze ? availability.morze : (existingData.morze || []),
        plaza: urlPlaza ? availability.plaza : (existingData.plaza || [])
    };
    
    fs.writeFileSync(filePath, JSON.stringify(finalData, null, 2), 'utf8');
    console.log('Successfully updated availability.json');
}

main().catch(err => {
    console.error('Critical script failure:', err);
    process.exit(1);
});
