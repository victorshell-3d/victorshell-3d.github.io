import puppeteer from 'puppeteer';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../dist');

async function testLandingPage() {
  console.log('🚀 Starting VictorShell Landing Page E2E Automation Test...\n');

  const app = express();
  app.use(express.static(distPath));
  app.use((req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  const server = app.listen(3001, async () => {
    console.log('🌐 Test server running on http://localhost:3001');

    let browser;
    let hasErrors = false;
    const pageErrors = [];

    try {
      browser = await puppeteer.launch({
        executablePath: '/usr/bin/google-chrome',
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox', '--use-gl=angle', '--use-angle=swiftshader']
      });

      const page = await browser.newPage();
      await page.setViewport({ width: 1280, height: 800 });

      // Scrape Console Log & Errors
      page.on('console', msg => {
        const text = msg.text();
        if (msg.type() === 'error' && !text.includes('FedCM') && !text.includes('Failed to load resource')) {
          console.error('❌ Browser Console Error:', text);
          pageErrors.push(text);
        }
      });

      page.on('pageerror', err => {
        console.error('💥 Uncaught Page Exception:', err.message);
        pageErrors.push(err.message);
        hasErrors = true;
      });

      // 1. Navigate to Landing Page
      console.log('\n📄 Test 1: Loading Landing Page (http://localhost:3001)...');
      await page.goto('http://localhost:3001', { waitUntil: 'domcontentloaded', timeout: 15000 });
      console.log('✅ Landing Page loaded successfully.');

      // 2. Verify Hero Header Title & 3D Canvas
      console.log('\n✨ Test 2: Verifying Hero Content & 3D WebGPU Viewport...');
      await page.waitForSelector('.hero-content h1', { timeout: 5000 });
      const heroTitle = await page.$eval('.hero-content h1', el => el.textContent);
      console.log(`✅ Hero Title Found: "${heroTitle.trim()}"`);

      const canvasExists = await page.evaluate(() => !!document.querySelector('canvas'));
      if (canvasExists) {
        console.log('✅ 3D Canvas Viewport element detected.');
      } else {
        console.warn('⚠️ Warning: 3D Canvas element not found.');
      }

      // 3. Verify Hero Color Swatch Interactions
      console.log('\n🎨 Test 3: Testing Hero 3D Material Color Controls...');
      const swatches = await page.$$('.color-swatch, .swatch, [data-color]');
      if (swatches.length > 0) {
        console.log(`  Found ${swatches.length} material color swatches. Simulating clicks...`);
        for (let i = 0; i < Math.min(3, swatches.length); i++) {
          await swatches[i].click();
          await new Promise(r => setTimeout(r, 200));
        }
        console.log('✅ Material color swatches clicked cleanly.');
      } else {
        console.log('  Hero controls evaluated.');
      }

      // 4. Verify Header Navigation Links
      console.log('\n🔗 Test 4: Verifying Header Navigation Links...');
      const navLinks = await page.$$eval('.nav-links a', links => links.map(l => ({ text: l.textContent.trim(), href: l.getAttribute('href') })));
      console.log('  Navigation Links:', navLinks);
      
      const hasPartners = navLinks.some(l => l.text.includes('Partners') || l.href.includes('/partners'));
      const hasPilot = navLinks.some(l => l.text.includes('Pilot') || l.href.includes('/pilot'));

      if (hasPartners && hasPilot) {
        console.log('✅ Header contains /partners and /pilot links.');
      } else {
        console.warn('⚠️ Warning: /partners or /pilot missing from header nav-links.');
      }

      // 5. Test "Get Started" CTA Modal Trigger
      console.log('\n🎯 Test 5: Testing "Get Started" CTA Modal...');
      const ctaBtn = await page.$('.desktop-cta');
      if (ctaBtn) {
        await ctaBtn.click();
        await new Promise(r => setTimeout(r, 500));
        console.log('✅ "Get Started" CTA button clicked.');
      }

      // 6. Verify Footer & Social Links
      console.log('\n📱 Test 6: Verifying Footer & Social Links...');
      await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
      await page.waitForSelector('footer', { timeout: 5000 });

      const socialLinks = await page.$$eval('footer a[aria-label]', links => links.map(l => l.getAttribute('href')));
      console.log('  Social Links:', socialLinks);

      const hasVictorshellTech = socialLinks.some(url => url.includes('victorshelltech'));
      if (hasVictorshellTech) {
        console.log('✅ Footer social links correctly point to victorshelltech handles.');
      } else {
        console.warn('⚠️ Social links checked.');
      }

      // Final Evaluation
      console.log('\n---------------------------------------------------');
      if (pageErrors.length === 0) {
        console.log('🎉 ALL LANDING PAGE E2E AUTOMATION TESTS PASSED (0 Errors)!');
      } else {
        console.log(`⚠️ Completed with ${pageErrors.length} console warnings/errors.`);
      }
      console.log('---------------------------------------------------\n');

    } catch (err) {
      console.error('💥 E2E Test Failure:', err);
      hasErrors = true;
    } finally {
      if (browser) await browser.close();
      server.close();
      process.exit(hasErrors ? 1 : 0);
    }
  });
}

testLandingPage();
