const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer'));

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const OUTPUT_DIR = path.join(__dirname, 'screenshots');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function capture() {
  console.log('Launching headless browser...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // 1. First-time welcome experience (1920x1080)
  console.log('Capturing 1. Welcome Screen...');
  await page.setViewport({ width: 1920, height: 1080 });
  // Clear any existing localStorage so welcome modal triggers
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.removeItem('nexa_onboarding_dismissed');
    localStorage.removeItem('nexa_tour_completed');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await delay(1200);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '01_welcome_experience.png') });

  // 2. Workspace Selection dialog / page
  console.log('Capturing 2. Workspace Selection...');
  await page.evaluate(() => {
    localStorage.setItem('nexa_onboarding_dismissed', 'true');
  });
  await page.goto('http://127.0.0.1:5173/workspaces', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '02_workspaces_directory.png') });

  // 3. Spotlight Tour
  console.log('Capturing 3. Spotlight Tour...');
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.setItem('nexa_onboarding_dismissed', 'true');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await delay(1000);

  // Click "Interactive Tour" button in overview header
  try {
    const tourBtn = await page.$('button[title="Start Interactive Spotlight Tour"]');
    if (tourBtn) {
      await tourBtn.click();
      await delay(800);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '03_spotlight_tour_step1.png') });
      
      // Advance to Step 4 (KPI Grid)
      for (let i = 0; i < 3; i++) {
        const nextBtn = await page.$('button ::-p-text(Next)');
        if (nextBtn) {
          await nextBtn.click();
          await delay(500);
        }
      }
      await page.screenshot({ path: path.join(OUTPUT_DIR, '03_spotlight_tour_step4.png') });
    }
  } catch (e) {
    console.error('Tour button click error:', e.message);
  }

  // Dismiss tour for subsequent clean screenshots
  await page.evaluate(() => {
    localStorage.setItem('nexa_tour_completed', 'true');
    localStorage.setItem('nexa_onboarding_dismissed', 'true');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await delay(1000);

  // 4. Overview Dashboard (1920x1080 & 1440x900)
  console.log('Capturing 4. Overview Dashboard...');
  await page.setViewport({ width: 1920, height: 1080 });
  await delay(800);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '04_overview_dashboard_1080p.png') });

  await page.setViewport({ width: 1440, height: 900 });
  await delay(600);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '04_overview_dashboard_1440p.png') });

  // Overview in Light Mode
  console.log('Capturing 4b. Overview Dashboard (Light Mode)...');
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('nexa-theme', 'light');
  });
  await delay(600);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '04_overview_dashboard_light.png') });

  // Revert to Dark Mode
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('nexa-theme', 'dark');
  });
  await delay(400);

  // 5. Analytics page
  console.log('Capturing 5. Analytics Page...');
  await page.goto('http://127.0.0.1:5173/analytics', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '05_analytics_page.png') });

  // 6. Dashboard Builder
  console.log('Capturing 6. Dashboard Builder...');
  await page.goto('http://127.0.0.1:5173/dashboards', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '06_dashboards_builder.png') });

  // 7. AI Copilot
  console.log('Capturing 7. AI Copilot...');
  await page.goto('http://127.0.0.1:5173/copilot', { waitUntil: 'networkidle0' });
  await delay(1000);
  // Click a prompt chip
  try {
    const chip = await page.$('button ::-p-text(What is the top performing category?)');
    if (chip) {
      await chip.click();
      await delay(1500);
    }
  } catch (e) {
    console.error('Copilot prompt chip error:', e.message);
  }
  await page.screenshot({ path: path.join(OUTPUT_DIR, '07_ai_copilot.png') });

  // 8. Data Sources
  console.log('Capturing 8. Data Sources...');
  await page.goto('http://127.0.0.1:5173/data-sources', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '08_data_sources.png') });

  // 9. Real-Time Telemetry
  console.log('Capturing 9. Real-Time Monitoring...');
  await page.goto('http://127.0.0.1:5173/realtime', { waitUntil: 'networkidle0' });
  await delay(2500);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '09_realtime_monitoring.png') });

  // 10. Mobile Layout (390x844 - iPhone 14 / modern smartphone)
  console.log('Capturing 10. Mobile Layout...');
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '10_mobile_overview.png') });

  // Open mobile drawer
  try {
    const menuBtn = await page.$('button[aria-label="Open menu"]');
    if (menuBtn) {
      await menuBtn.click();
      await delay(500);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '10_mobile_drawer.png') });
    }
  } catch (e) {
    console.error('Mobile menu error:', e.message);
  }

  // 11. Help Documentation Drawer
  console.log('Capturing 11. Help Drawer...');
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await delay(800);
  try {
    const helpBtn = await page.$('button[aria-label="Documentation and Help"]');
    if (helpBtn) {
      await helpBtn.click();
      await delay(600);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '11_help_drawer.png') });
    }
  } catch (e) {
    console.error('Help drawer error:', e.message);
  }

  await browser.close();
  console.log('All screenshots captured successfully in:', OUTPUT_DIR);
}

capture().catch(err => {
  console.error('Capture error:', err);
  process.exit(1);
});
