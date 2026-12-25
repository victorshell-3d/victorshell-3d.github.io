import puppeteer from 'puppeteer';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distPath = path.resolve(__dirname, '../dist');

async function run() {
  const app = express();
  
  // Serve static files from dist
  app.use(express.static(distPath));
  
  // SPA fallback
  app.use((req, res) => {
    res.sendFile(path.join(distPath, 'index.html'));
  });

  const server = app.listen(3000, async () => {
    console.log('Server started on http://localhost:3000 for prerendering...');
    
    let browser;
    try {
      browser = await puppeteer.launch({
        executablePath: '/usr/bin/google-chrome',
        headless: true,
        args: ['--no-sandbox', '--disable-setuid-sandbox']
      });
      
      const page = await browser.newPage();
      
      page.on('console', msg => console.log('PAGE LOG:', msg.text()));
      page.on('pageerror', err => console.log('PAGE ERROR:', err.toString()));
      
      // Inject a flag so the React app knows it's being prerendered
      // We do this before navigating so it's available immediately
      await page.evaluateOnNewDocument(() => {
        window.__PRERENDER_INJECTED = true;
      });
      
      const routes = [
        { path: '/', output: 'index.html', waitSelector: '.hero-content h1' },
        { path: '/platform-capabilities', output: 'platform-capabilities.html', waitSelector: 'h1' },
        { path: '/why-victorshell', output: 'why-victorshell.html', waitSelector: 'h1' }
      ];

      for (const route of routes) {
        console.log(`Navigating to http://localhost:3000${route.path}...`);
        await page.goto(`http://localhost:3000${route.path}`, { waitUntil: 'domcontentloaded', timeout: 30000 });
        
        await page.waitForSelector(route.waitSelector, { timeout: 10000 });
        await new Promise(r => setTimeout(r, 1000)); // Buffer for rendering
        
        let html = await page.content();
        
        // Remove duplicate <title> tags if react-helmet appended rather than replaced
        const titleMatches = html.match(/<title>.*?<\/title>/gi);
        if (titleMatches && titleMatches.length > 1) {
          // Keep the first title rendered by the specific route/helmet and remove extra fallback titles
          const firstTitle = titleMatches[0];
          html = html.replace(/<title>.*?<\/title>/gi, '');
          html = html.replace('</head>', `  ${firstTitle}\n</head>`);
        }

        const outPath = path.join(distPath, route.output);
        fs.writeFileSync(outPath, html);
        console.log(`Successfully prerendered ${route.output}!`);
      }
      
    } catch (err) {
      console.error('Error during prerendering:', err);
      process.exitCode = 1;
    } finally {
      if (browser) await browser.close();
      server.close();
      console.log('Prerender complete.');
    }
  });
}

run();
