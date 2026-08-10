const https = require('https');
const fs = require('fs');
const path = require('path');

function postJson(url, data) {
    return new Promise((resolve, reject) => {
        const parsedUrl = new URL(url);
        const postData = JSON.stringify(data);

        const options = {
            hostname: parsedUrl.hostname,
            path: parsedUrl.pathname + parsedUrl.search,
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(postData)
            }
        };

        const req = https.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    try {
                        resolve(JSON.parse(body));
                    } catch (e) {
                        reject(new Error(`Failed to parse response JSON: ${e.message}`));
                    }
                } else {
                    reject(new Error(`HTTP Status ${res.statusCode}: ${body}`));
                }
            });
        });

        req.on('error', reject);
        req.write(postData);
        req.end();
    });
}

function fetchJson(url) {
    return new Promise((resolve, reject) => {
        https.get(url, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                if (res.statusCode >= 200 && res.statusCode < 300) {
                    try {
                        resolve(JSON.parse(body));
                    } catch (e) {
                        reject(new Error(`Failed to parse JSON: ${e.message}`));
                    }
                } else {
                    reject(new Error(`HTTP Status ${res.statusCode}: ${body}`));
                }
            });
        }).on('error', reject);
    });
}

async function main() {
    const apifyToken = process.env.APIFY_TOKEN;
    const bookingUrl = process.env.BOOKING_URL;
    const apifyTaskId = process.env.APIFY_TASK_ID;

    const jsonPath = path.join(__dirname, '../opinie/opinie.json');

    // Read existing file as fallback
    let existingData = { rating: "9.8", reviews: [] };
    if (fs.existsSync(jsonPath)) {
        try {
            existingData = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
        } catch (e) {}
    }

    if (!apifyToken) {
        console.log('APIFY_TOKEN environment variable is missing. Skipping reviews sync.');
        return;
    }

    let rawItems = [];

    try {
        if (apifyTaskId) {
            console.log(`Fetching last run dataset from Apify Task ID: ${apifyTaskId}...`);
            const url = `https://api.apify.com/v2/actor-tasks/${apifyTaskId}/runs/last/dataset/items?token=${apifyToken}`;
            rawItems = await fetchJson(url);
        } else if (bookingUrl) {
            console.log(`Running Apify Booking Reviews Scraper for URL: ${bookingUrl}...`);
            const url = `https://api.apify.com/v2/acts/voyager~booking-reviews-scraper/run-sync-get-dataset-items?token=${apifyToken}&timeout=120`;
            const payload = {
                startUrls: [{ url: bookingUrl }],
                maxReviews: 30
            };
            rawItems = await postJson(url, payload);
        } else {
            console.log('Neither BOOKING_URL nor APIFY_TASK_ID is set. Skipping reviews sync.');
            return;
        }

        console.log(`Received ${rawItems.length} items from Apify.`);

        const reviews = [];
        let apifyHotelRating = null;

        for (const item of rawItems) {
            // Map Apify items fields
            const author = item.userName || item.guestName || item.author || "Gość";
            const country = item.userCountry || item.country || "PL";
            const date = item.reviewDate || item.date || "";
            const score = item.reviewScore || item.score || item.rating || "10";
            const title = item.reviewTitle || item.title || "";
            // Build a clean, multi-line comment from pros, cons and review text
            const rawComment = item.reviewText || item.comment || item.text || "";
            const reviewText = item.reviewText || item.comment || item.text || "";
            const pros = item.pros || item.positiveText || "";
            const cons = item.cons || item.negativeText || "";

            let commentParts = [];
            if (reviewText) {
                commentParts.push(reviewText.trim());
            }
            if (pros) {
                const cleanPros = pros.trim();
                commentParts.push(cleanPros.startsWith('+') ? cleanPros : `+ ${cleanPros}`);
            }
            if (cons) {
                const cleanCons = cons.trim();
                commentParts.push(cleanCons.startsWith('-') ? cleanCons : `- ${cleanCons}`);
            }
            const comment = commentParts.join("\n\n");

            // Check if Apify actor returned the overall hotel score/rating in this item
            const possibleHotelRating = item.hotelRating || item.hotelScore || item.overallScore || item.aggregateRating || item.overallRating;
            if (possibleHotelRating && !apifyHotelRating) {
                const parsed = parseFloat(String(possibleHotelRating).replace(',', '.'));
                if (!isNaN(parsed) && parsed > 0 && parsed <= 10) {
                    apifyHotelRating = parsed.toFixed(1);
                }
            }

            if (comment.trim() || title.trim()) {
                reviews.push({
                    author: String(author).trim(),
                    country: String(country).toUpperCase().substring(0, 2),
                    date: String(date).trim(),
                    score: String(score).trim(),
                    title: String(title).trim(),
                    comment: comment.trim(),
                    source: "Booking.com"
                });
            }
        }

        // Determine final rating:
        // 1. If Apify returned an official hotel score, use it.
        // 2. Otherwise, preserve the existing rating from opinie.json (so manual edits to 9.8 won't be overwritten by a 30-review average).
        let rating = existingData.rating || "9.8";
        if (apifyHotelRating) {
            console.log(`Using official hotel rating from Apify dataset: ${apifyHotelRating}`);
            rating = apifyHotelRating;
        } else {
            console.log(`Apify did not return hotel rating. Preserving existing rating: ${rating}`);
        }

        // Merge new reviews with existing reviews based on unique key (author + date + score)
        const allReviewsMap = new Map();

        // 1. Add existing reviews from opinie.json
        if (existingData && Array.isArray(existingData.reviews)) {
            for (const r of existingData.reviews) {
                const key = `${r.author}_${r.date}_${r.score}`;
                allReviewsMap.set(key, r);
            }
        }

        // 2. Add newly scraped reviews (overwriting existing duplicate keys to get updated comments if any)
        for (const r of reviews) {
            const key = `${r.author}_${r.date}_${r.score}`;
            allReviewsMap.set(key, r);
        }

        // 3. Convert back to array
        const mergedReviews = Array.from(allReviewsMap.values());

        // Sort newest first
        function parseDateToTimestamp(dateStr) {
            if (!dateStr) return 0;
            const parsed = Date.parse(dateStr);
            if (!isNaN(parsed)) return parsed;
            const yearMatch = String(dateStr).match(/\b(20\d\d)\b/);
            return yearMatch ? parseInt(yearMatch[1], 10) : 0;
        }
        mergedReviews.sort((a, b) => parseDateToTimestamp(b.date) - parseDateToTimestamp(a.date));

        const updatedData = {
            rating: rating,
            reviews: mergedReviews
        };

        fs.writeFileSync(jsonPath, JSON.stringify(updatedData, null, 2), 'utf8');
        console.log(`Successfully updated opinie.json with ${updatedData.reviews.length} reviews and rating ${updatedData.rating}.`);

    } catch (err) {
        console.error('Error syncing reviews with Apify:', err.message);
        // Keep existing file on error
    }
}

main().catch(err => {
    console.error('Critical script failure:', err);
});
