const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const OUTPUT_DIR = 'C:/Users/Aditya Jadhav/.gemini/antigravity/brain/f5ba0fdc-a999-4113-8cae-ab3a6025d8c0/screenshots';
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function capture() {
  const browser = await puppeteer.launch({
    headless: 'new',
    defaultViewport: { width: 1440, height: 900, deviceScaleFactor: 1 }
  });

  const page = await browser.newPage();

  // Dismiss welcome modal by seeding localStorage
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('nexa_onboarding_dismissed', 'true');
    localStorage.setItem('nexa_tour_completed', 'true');
  });

  const pagesToCapture = [
    { url: 'http://127.0.0.1:5173/', file: '01_executive_overview_premium.png' },
    { url: 'http://127.0.0.1:5173/analytics/aggregations', file: '02_analytics_aggregations_page.png' },
    { url: 'http://127.0.0.1:5173/analytics/trends', file: '03_analytics_trends_page.png' },
    { url: 'http://127.0.0.1:5173/datasets/quality', file: '04_datasets_quality_audit.png' },
    { url: 'http://127.0.0.1:5173/datasets/correlations', file: '05_dataset_correlations_matrix.png' },
    { url: 'http://127.0.0.1:5173/ml/anomalies', file: '06_ml_anomalies_detection.png' },
    { url: 'http://127.0.0.1:5173/ml/clustering', file: '07_ml_clustering_page.png' },
  ];

  for (const item of pagesToCapture) {
    console.log(`Navigating to ${item.url}...`);
    try {
      await page.goto(item.url, { waitUntil: 'networkidle0', timeout: 15000 });
      await new Promise(r => setTimeout(r, 1200)); // allow charts to animate
      const targetPath = path.join(OUTPUT_DIR, item.file);
      await page.screenshot({ path: targetPath, fullPage: false });
      console.log(`✓ Saved ${item.file}`);
    } catch (err) {
      console.error(`✗ Error capturing ${item.file}:`, err.message);
    }
  }

  await browser.close();
  console.log('Capture finished!');
}

capture().catch(console.error);
