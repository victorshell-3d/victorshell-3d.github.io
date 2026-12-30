import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const templatePath = path.join(distDir, 'index.html');

if (!fs.existsSync(templatePath)) {
  console.error(`Missing build output: ${templatePath}`);
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

const routes = [
  'partners',
  'about-us',
  'contact',
  'book-demo',
  'pilot',
  'privacy-policy',
  'privacy',
  'terms',
  'why-victorshell',
  'platform-capabilities',
  'solutions/sportswear',
];

for (const route of routes) {
  const outDir = path.join(distDir, route);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), template, 'utf8');
  console.log(`Generated dist/${route}/index.html`);
}
