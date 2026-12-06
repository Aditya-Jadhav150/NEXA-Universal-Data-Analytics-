import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';

const OUT_DIR_1 = 'd:\\DATA_ANALYTICS\\nexa-analytics\\screenshots';
const OUT_DIR_2 = 'C:\\Users\\Aditya Jadhav\\.gemini\\antigravity\\brain\\f5ba0fdc-a999-4113-8cae-ab3a6025d8c0\\screenshots';

for (const dir of [OUT_DIR_1, OUT_DIR_2]) {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

async function saveScreenshot(page, filename) {
  const file1 = path.join(OUT_DIR_1, filename);
  const file2 = path.join(OUT_DIR_2, filename);
  await page.screenshot({ path: file1, fullPage: false });
  fs.copyFileSync(file1, file2);
  console.log(`Saved screenshot: ${filename}`);
}

async function run() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // Test 1: Welcome Modal (720px width, clean 3 cards)
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 800));
  await saveScreenshot(page, '01_welcome_modal_redesign.png');

  // Dismiss welcome modal
  await page.evaluate(() => {
    localStorage.setItem('nexa_onboarding_dismissed', 'true');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await new Promise(r => setTimeout(r, 1000));

  // Test 2: Overview 1920x1080 Desktop Dark
  await page.setViewport({ width: 1920, height: 1080 });
  await new Promise(r => setTimeout(r, 800));
  await saveScreenshot(page, '02_overview_1920_dark.png');

  // Test 3: Overview 1440x900 Laptop Dark
  await page.setViewport({ width: 1440, height: 900 });
  await new Promise(r => setTimeout(r, 800));
  await saveScreenshot(page, '03_overview_1440_dark.png');

  // Test 4: Overview 1280x800 Compact Dark
  await page.setViewport({ width: 1280, height: 800 });
  await new Promise(r => setTimeout(r, 800));
  await saveScreenshot(page, '04_overview_1280_dark.png');

  // Test 5: Overview 1440x900 Light Theme
  await page.setViewport({ width: 1440, height: 900 });
  try {
    const themeBtn = await page.$('button[title*="light"]');
    if (themeBtn) {
      await themeBtn.click();
      await new Promise(r => setTimeout(r, 600));
    }
  } catch (e) {
    console.log('Theme toggle error:', e.message);
  }
  await saveScreenshot(page, '05_overview_1440_light.png');

  // Switch back to dark theme
  try {
    const darkBtn = await page.$('button[title*="dark"]');
    if (darkBtn) await darkBtn.click();
    await new Promise(r => setTimeout(r, 400));
  } catch {}

  // Test 6: Mobile 390x844
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await new Promise(r => setTimeout(r, 800));
  await saveScreenshot(page, '06_overview_390_mobile.png');

  await browser.close();
  console.log('All screenshots captured successfully.');
}

run().catch(err => {
  console.error('Capture failed:', err);
  process.exit(1);
});
