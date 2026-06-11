const { chromium } = require('@playwright/test');
const fs = require('fs');
const path = require('path');

const targetDir = 'C:/Users/shahe/.gemini/antigravity/brain/8500307c-b4fd-4e8c-9ec3-f17f0ffb8b40';

async function run() {
  console.log('Launching browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    deviceScaleFactor: 2, // higher resolution
  });
  const page = await context.newPage();

  // 1. Landing Page
  console.log('Navigating to Landing Page...');
  await page.goto('http://localhost:3000/');
  await page.waitForTimeout(2000); // let animations run
  await page.screenshot({ path: path.join(targetDir, 'landing_page.png') });
  console.log('Landing page screenshot saved.');

  // 2. Login Page
  console.log('Navigating to Login Page...');
  await page.goto('http://localhost:3000/login');
  await page.waitForTimeout(1000);
  await page.screenshot({ path: path.join(targetDir, 'login_page.png') });
  console.log('Login page screenshot saved.');

  // Fill credentials and submit
  console.log('Logging in...');
  await page.fill('input[type="email"]', 'demo@jobtracker.dev');
  await page.fill('input[type="password"]', 'Demo1234!');
  await page.click('button[type="submit"]');

  // Wait for navigation/dashboard
  console.log('Waiting for dashboard...');
  await page.waitForURL('**/dashboard');
  await page.waitForTimeout(3000); // let charts & entrance animations finish
  await page.screenshot({ path: path.join(targetDir, 'dashboard.png') });
  console.log('Dashboard screenshot saved.');

  // 3. Kanban Board
  console.log('Navigating to Kanban Board...');
  await page.goto('http://localhost:3000/applications/kanban');
  await page.waitForTimeout(2000);
  await page.screenshot({ path: path.join(targetDir, 'kanban_board.png') });
  console.log('Kanban board screenshot saved.');

  // 4. Application Details Page
  console.log('Navigating to Applications List...');
  await page.goto('http://localhost:3000/applications');
  await page.waitForTimeout(2000);
  
  // Click on the first application to view details
  console.log('Clicking on first application in list...');
  // Find a link or row to click. In our table, we should have a link/button to view.
  // We can also just navigate directly to a known id, but let's click the first element.
  const firstRow = page.locator('table tbody tr').first();
  if (await firstRow.count() > 0) {
    await firstRow.click();
    await page.waitForTimeout(3000); // Wait for page load & animations
    await page.screenshot({ path: path.join(targetDir, 'application_detail.png') });
    console.log('Application details screenshot saved.');
  } else {
    console.log('No applications found in the list to click.');
  }

  await browser.close();
  console.log('Done capturing screenshots!');
}

run().catch(err => {
  console.error('Error running screenshot script:', err);
  process.exit(1);
});
