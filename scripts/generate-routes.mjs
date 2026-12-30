import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');
const templatePath = path.join(distDir, 'index.html');
const SITE_URL = 'https://victorshell.com';

if (!fs.existsSync(templatePath)) {
  console.error(`Missing build output: ${templatePath}`);
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

const routes = [
  {
    path: 'partners',
    title: 'Partner Program | VictorShell Studio',
    description: 'Partner with VictorShell Studio to deliver interactive 3D configurators and virtual try-ons for your clients.',
  },
  {
    path: 'about-us',
    title: 'About Us | VictorShell Studio',
    description: 'Learn about VictorShell Studio and the team building high-performance 3D commerce experiences.',
  },
  {
    path: 'brand-kit',
    title: 'Brand Kit | VictorShell Studio',
    description: 'Official VictorShell Studio logos, colors, and brand guidelines for partners and press.',
  },
  {
    path: 'contact',
    title: 'Contact Sales | VictorShell',
    description: 'Get in touch with the VictorShell team to discuss your custom 3D configurator needs.',
  },
  {
    path: 'book-demo',
    title: 'Book a Live Demo | VictorShell',
    description: 'Schedule a 30-minute live demo of VictorShell interactive 3D product configurators and virtual try-ons.',
  },
  {
    path: 'pilot',
    title: 'Design Partner Pilot | VictorShell Studio',
    description: 'Join the VictorShell Design Partner Pilot and launch a custom 3D configurator on your store.',
  },
  {
    path: 'privacy-policy',
    title: 'Privacy Policy | VictorShell Studio',
    description: 'Read how VictorShell Studio collects, uses, and protects your data.',
  },
  {
    path: 'privacy',
    canonicalPath: 'privacy-policy',
    title: 'Privacy Policy | VictorShell Studio',
    description: 'Read how VictorShell Studio collects, uses, and protects your data.',
  },
  {
    path: 'terms',
    title: 'Terms & Conditions | VictorShell Studio',
    description: 'Review the terms and conditions governing the use of VictorShell Studio services and website.',
  },
  {
    path: 'refund-policy',
    title: 'Refund Policy | VictorShell Studio',
    description: 'Read the VictorShell Studio refund and cancellation policy for subscriptions and pilot plans.',
  },
  {
    path: 'why-victorshell',
    title: 'Why VictorShell | VictorShell Studio',
    description: 'Discover why modern retail brands choose VictorShell for fast, browser-native 3D commerce.',
  },
  {
    path: 'platform-capabilities',
    title: 'The Trikomi Engine | VictorShell Studio',
    description: 'Explore the Trikomi 3D engine capabilities: WebGPU rendering, configurators, virtual try-on, and AR.',
  },
  {
    path: 'solutions/sportswear',
    title: 'Sportswear Configurator | VictorShell Studio',
    description: 'Interactive 3D sportswear customization with real-time patterns, colors, logos, and tech pack export.',
  },
];

function escapeAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
}

function applyMeta(html, route) {
  const url = `${SITE_URL}/${route.canonicalPath ?? route.path}`;
  const title = escapeAttr(route.title);
  const desc = escapeAttr(route.description);

  let updated = html
    .replace(/<title>[\s\S]*?<\/title>/i, `<title>${title}</title>`)
    .replace(/<meta\s+name="description"[^>]*>/i, `<meta name="description" content="${desc}" />`)
    .replace(/<meta\s+property="og:url"[^>]*>/i, `<meta property="og:url" content="${url}" />`)
    .replace(/<meta\s+property="og:title"[^>]*>/i, `<meta property="og:title" content="${title}" />`)
    .replace(/<meta\s+property="og:description"[^>]*>/i, `<meta property="og:description" content="${desc}" />`)
    .replace(/<meta\s+property="twitter:url"[^>]*>/i, `<meta property="twitter:url" content="${url}" />`)
    .replace(/<meta\s+property="twitter:title"[^>]*>/i, `<meta property="twitter:title" content="${title}" />`)
    .replace(/<meta\s+property="twitter:description"[^>]*>/i, `<meta property="twitter:description" content="${desc}" />`);

  if (/<link\s+rel="canonical"[^>]*>/i.test(updated)) {
    updated = updated.replace(/<link\s+rel="canonical"[^>]*>/i, `<link rel="canonical" href="${url}" />`);
  } else {
    updated = updated.replace('</head>', `  <link rel="canonical" href="${url}" />\n</head>`);
  }

  return updated;
}

for (const route of routes) {
  const outDir = path.join(distDir, route.path);
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, 'index.html'), applyMeta(template, route), 'utf8');
  console.log(`Generated dist/${route.path}/index.html`);
}
