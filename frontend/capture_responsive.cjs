const puppeteer = require('puppeteer');
const path = require('path');
const fs = require('fs');

const OUTPUT_DIR = 'C:/Users/Aditya Jadhav/.gemini/antigravity/brain/f5ba0fdc-a999-4113-8cae-ab3a6025d8c0/screenshots';
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function captureResponsive() {
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Dismiss onboarding modal
  await page.evaluateOnNewDocument(() => {
    localStorage.setItem('nexa_onboarding_dismissed', 'true');
    localStorage.setItem('nexa_tour_completed', 'true');
  });

  const viewports = [
    { name: '10_overview_mobile_390', width: 390, height: 844, url: 'http://127.0.0.1:5173/' },
    { name: '11_analytics_mobile_390', width: 390, height: 844, url: 'http://127.0.0.1:5173/analytics' },
    { name: '12_overview_tablet_768', width: 768, height: 1024, url: 'http://127.0.0.1:5173/' },
    { name: '13_overview_desktop_1440', width: 1440, height: 900, url: 'http://127.0.0.1:5173/' },
    { name: '14_overview_desktop_1920', width: 1920, height: 1080, url: 'http://127.0.0.1:5173/' },
    { name: '15_analytics_trends_1440', width: 1440, height: 900, url: 'http://127.0.0.1:5173/analytics/trends' },
    { name: '16_datasets_quality_1440', width: 1440, height: 900, url: 'http://127.0.0.1:5173/datasets/quality' },
  ];

  for (const vp of viewports) {
    console.log(`Setting viewport ${vp.width}x${vp.height} for ${vp.name}...`);
    await page.setViewport({ width: vp.width, height: vp.height, deviceScaleFactor: 1 });
    try {
      await page.goto(vp.url, { waitUntil: 'networkidle0', timeout: 15000 });
      await new Promise(r => setTimeout(r, 1200));
      const targetPath = path.join(OUTPUT_DIR, `${vp.name}.png`);
      await page.screenshot({ path: targetPath, fullPage: false });
      console.log(`✓ Saved ${vp.name}.png`);
    } catch (err) {
      console.error(`✗ Error on ${vp.name}:`, err.message);
    }
  }

  await browser.close();
  console.log('Responsive captures complete!');
}

captureResponsive();
