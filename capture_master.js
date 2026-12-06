const path = require('path');
const fs = require('fs');
const puppeteer = require(path.join(__dirname, 'frontend', 'node_modules', 'puppeteer'));

const delay = (ms) => new Promise((r) => setTimeout(r, ms));

const OUTPUT_DIR = path.join(__dirname, 'screenshots');
if (!fs.existsSync(OUTPUT_DIR)) {
  fs.mkdirSync(OUTPUT_DIR, { recursive: true });
}

async function captureMaster() {
  console.log('Launching headless browser for Master Suite...');
  const browser = await puppeteer.launch({
    headless: 'new',
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  // 1. First-time welcome experience (1920x1080) - 3 Options
  console.log('1. Capturing Welcome Experience (Spacious 3 Options)...');
  await page.setViewport({ width: 1920, height: 1080 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await page.evaluate(() => {
    localStorage.removeItem('nexa_onboarding_dismissed');
    localStorage.removeItem('nexa_tour_completed');
  });
  await page.reload({ waitUntil: 'networkidle0' });
  await delay(1200);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '01_welcome_spacious_options.png') });

  // 1b. Welcome modal - Industry Workspace Browser tab
  console.log('1b. Capturing Welcome Modal - Industry Workspace Browser tab...');
  try {
    const browseBtn = await page.$('button ::-p-text(Browse 8 Industry Workspaces)');
    if (browseBtn) {
      await browseBtn.click();
      await delay(800);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '01_welcome_workspace_browser.png') });
    }
  } catch (e) {
    console.error('Browse workspaces tab error:', e.message);
  }

  // Dismiss welcome modal for subsequent tests
  await page.evaluate(() => {
    localStorage.setItem('nexa_onboarding_dismissed', 'true');
    localStorage.setItem('nexa_tour_completed', 'true');
  });

  // 2. Workspace Directory
  console.log('2. Capturing Workspace Directory...');
  await page.goto('http://127.0.0.1:5173/workspaces', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '02_workspaces_directory.png') });

  // 3. Spotlight Tour (Quick & Full mode pill)
  console.log('3. Capturing Spotlight Tour...');
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await delay(1000);
  try {
    const tourBtn = await page.$('button[title="Start Interactive Spotlight Tour"]');
    if (tourBtn) {
      await tourBtn.click();
      await delay(800);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '03_spotlight_tour_quick.png') });
      const escBtn = await page.$('button[title="Skip tour (Esc)"]');
      if (escBtn) await escBtn.click();
    }
  } catch (e) {
    console.error('Tour capture error:', e.message);
  }
  await delay(600);

  // 4. Technology Workspace Overview - Executive View (1920x1080)
  console.log('4a. Capturing Tech Overview - Executive View...');
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '04_overview_tech_executive.png') });

  // 4b. Tech Overview - Operational View
  console.log('4b. Capturing Tech Overview - Operational View...');
  try {
    const opBtn = await page.$('button ::-p-text(Operational)');
    if (opBtn) {
      await opBtn.click();
      await delay(800);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '04_overview_tech_operational.png') });
    }
  } catch (e) {
    console.error('Operational view error:', e.message);
  }

  // 4c. Tech Overview - Diagnostic View
  console.log('4c. Capturing Tech Overview - Diagnostic View...');
  try {
    const diagBtn = await page.$('button ::-p-text(Diagnostic)');
    if (diagBtn) {
      await diagBtn.click();
      await delay(800);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '04_overview_tech_diagnostic.png') });
    }
  } catch (e) {
    console.error('Diagnostic view error:', e.message);
  }

  // 4d. Tech Overview - Light Mode
  console.log('4d. Capturing Tech Overview - Light Mode...');
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    localStorage.setItem('nexa-theme', 'light');
  });
  // Switch back to executive view
  try {
    const execBtn = await page.$('button ::-p-text(Executive)');
    if (execBtn) await execBtn.click();
  } catch (e) {}
  await delay(800);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '04_overview_tech_light.png') });

  // Revert to dark theme
  await page.evaluate(() => {
    document.documentElement.setAttribute('data-theme', 'dark');
    localStorage.setItem('nexa-theme', 'dark');
  });
  await delay(400);

  // 5. Banking & Finance Overview (demo-banking)
  console.log('5. Capturing Banking & Finance Workspace...');
  await page.goto('http://127.0.0.1:5173/workspaces', { waitUntil: 'networkidle0' });
  await delay(800);
  try {
    const bankingCard = await page.$('h3 ::-p-text(Atlas Financial Group)');
    if (bankingCard) {
      await bankingCard.click();
      await delay(1200);
      // Switch to Operational to show Financial Risk guardrails
      const opBtn = await page.$('button ::-p-text(Operational)');
      if (opBtn) await opBtn.click();
      await delay(800);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '05_overview_banking.png') });
    }
  } catch (e) {
    console.error('Banking workspace error:', e.message);
  }

  // 6. Manufacturing Workspace (demo-manufacturing)
  console.log('6. Capturing Manufacturing Workspace...');
  await page.goto('http://127.0.0.1:5173/workspaces', { waitUntil: 'networkidle0' });
  await delay(800);
  try {
    const mfgCard = await page.$('h3 ::-p-text(Precision Manufacturing)');
    if (mfgCard) {
      await mfgCard.click();
      await delay(1200);
      const opBtn = await page.$('button ::-p-text(Operational)');
      if (opBtn) await opBtn.click();
      await delay(800);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '06_overview_manufacturing.png') });
    }
  } catch (e) {
    console.error('Manufacturing workspace error:', e.message);
  }

  // 7. Healthcare Workspace (demo-hospital)
  console.log('7. Capturing Healthcare Workspace...');
  await page.goto('http://127.0.0.1:5173/workspaces', { waitUntil: 'networkidle0' });
  await delay(800);
  try {
    const hospitalCard = await page.$('h3 ::-p-text(MedCare Central Hospital)');
    if (hospitalCard) {
      await hospitalCard.click();
      await delay(1200);
      const opBtn = await page.$('button ::-p-text(Operational)');
      if (opBtn) await opBtn.click();
      await delay(800);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '07_overview_healthcare.png') });
    }
  } catch (e) {
    console.error('Healthcare workspace error:', e.message);
  }

  // Switch back to NovaTech Solutions (tech company)
  await page.goto('http://127.0.0.1:5173/workspaces', { waitUntil: 'networkidle0' });
  await delay(800);
  try {
    const techCard = await page.$('h3 ::-p-text(NovaTech Solutions)');
    if (techCard) await techCard.click();
  } catch (e) {}
  await delay(1000);

  // 8. Analytics Workbench
  console.log('8. Capturing Analytics Workbench...');
  await page.goto('http://127.0.0.1:5173/analytics', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '08_analytics_workbench.png') });

  // 9. Custom Dashboards
  console.log('9. Capturing Custom Dashboards Builder...');
  await page.goto('http://127.0.0.1:5173/dashboards', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '09_custom_dashboards.png') });

  // 10. AI Copilot
  console.log('10. Capturing AI Copilot...');
  await page.goto('http://127.0.0.1:5173/copilot', { waitUntil: 'networkidle0' });
  await delay(1000);
  try {
    const chip = await page.$('button ::-p-text(What is the top performing category?)');
    if (chip) {
      await chip.click();
      await delay(1500);
    }
  } catch (e) {}
  await page.screenshot({ path: path.join(OUTPUT_DIR, '10_ai_copilot_grounded.png') });

  // 11. Real-Time Telemetry
  console.log('11. Capturing Real-Time Telemetry...');
  await page.goto('http://127.0.0.1:5173/realtime', { waitUntil: 'networkidle0' });
  await delay(2500);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '11_realtime_telemetry.png') });

  // 12. Data Ingestion Engine
  console.log('12. Capturing Data Sources Engine...');
  await page.goto('http://127.0.0.1:5173/data-sources', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '12_data_ingestion.png') });

  // 13. Resolution 1600x900
  console.log('13. Capturing 1600x900 Resolution...');
  await page.setViewport({ width: 1600, height: 900 });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await delay(800);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '13_resolution_1600x900.png') });

  // 14. Resolution 1440x900
  console.log('14. Capturing 1440x900 Resolution...');
  await page.setViewport({ width: 1440, height: 900 });
  await delay(800);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '14_resolution_1440x900.png') });

  // 15. Resolution 1366x768 (Compact Laptop)
  console.log('15. Capturing 1366x768 Resolution...');
  await page.setViewport({ width: 1366, height: 768 });
  await delay(800);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '15_resolution_1366x768.png') });

  // 16. Mobile Layout (390x844)
  console.log('16. Capturing Mobile Layout...');
  await page.setViewport({ width: 390, height: 844, isMobile: true });
  await page.goto('http://127.0.0.1:5173/', { waitUntil: 'networkidle0' });
  await delay(1000);
  await page.screenshot({ path: path.join(OUTPUT_DIR, '16_resolution_mobile_390.png') });

  try {
    const menuBtn = await page.$('button[aria-label="Open menu"]');
    if (menuBtn) {
      await menuBtn.click();
      await delay(500);
      await page.screenshot({ path: path.join(OUTPUT_DIR, '16_resolution_mobile_drawer.png') });
    }
  } catch (e) {}

  await browser.close();
  console.log('Master visual test suite completed! Output stored in:', OUTPUT_DIR);
}

captureMaster().catch(err => {
  console.error('Master capture error:', err);
  process.exit(1);
});
