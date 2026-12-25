import { Helmet } from 'react-helmet-async';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Link } from 'react-router-dom';
import { GlassCard } from '../../components/ui';

const PILLARS = [
  {
    icon: '⚡',
    title: 'Three.js + WebGPU Stack',
    desc: 'WebGPU-first renderer with WebGL 2.0 fallback and custom shaders for fast, reliable browser 3D.',
  },
  {
    icon: '🏗️',
    title: 'Multi-Tenant Cloud',
    desc: 'Isolated tenants, auto-scaling infrastructure, and consistent uptime for busy storefronts.',
  },
  {
    icon: '🔗',
    title: 'Platform Agnostic',
    desc: 'Drop-in widget or headless SDK—integrates with Shopify, WooCommerce, Magento, or custom stacks in under 30 minutes.',
  },
  {
    icon: '🔐',
    title: 'Domain-Locked Licensing',
    desc: 'RS256 JWT keys protect your domains, with an offline fail-safe so viewers keep rendering during outages.',
  },
  {
    icon: '🌍',
    title: 'Built for Global Scale',
    desc: 'Engineered in India and ready for international e-commerce brands from day one.',
  },
  {
    icon: '🎮',
    title: 'Full 3D Product Suite',
    desc: 'Viewers, configurators, AR try-ons, and 360° virtual tours under one roof.',
  },
];

const VALUES = [
  { label: 'Founded', value: '2024' },
  { label: 'Products', value: '6+' },
  { label: 'Renderer', value: 'WebGPU' },
  { label: 'Team', value: 'India' },
];

export const AboutUs = () => {
  return (
    <>
      <Helmet>
        <title>About Us | VictorShell — The Global Web3D SaaS Platform</title>
        <meta
          name="description"
          content="VictorShell is the leading Web3D SaaS Platform. Learn about our mission to democratize high-performance 3D experiences for global e-commerce brands."
        />
      </Helmet>

      <Navbar />

      {/* ── Hero ───────────────────────────────────────────────────── */}
      <section className="vs-hero-banner">
        <h1>
          We Are Building The Global<br />
          <span className="vs-gradient-text">
            Web3D SaaS Platform
          </span>
        </h1>
        <p className="vs-hero-lead">
          VictorShell builds browser-based 3D commerce infrastructure—configurators, virtual try-ons, and 360° tours served through one simple API.
        </p>
        <div className="vs-stat-row">
          {VALUES.map(v => (
            <div key={v.label}>
              <div className="vs-stat-value">{v.value}</div>
              <div className="vs-stat-label">{v.label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Mission ─────────────────────────────────────────────────── */}
      <section className="vs-section">
        <div className="vs-grid-2">
          <div>
            <p className="vs-eyebrow vs-eyebrow--cyan">Our Mission</p>
            <h2 className="vs-section-title">
              Democratising High-Performance 3D for Every Brand
            </h2>
            <p className="vs-solution-desc">
              Traditional 3D tools are slow, app-heavy, and expensive to build. We make fast, interactive browser 3D available to any brand in under an hour.
            </p>
          </div>
          <GlassCard>
            <p className="vs-eyebrow vs-eyebrow--purple">The Problem We Solve</p>
            <p className="vs-text-muted"><strong>❌ Before VictorShell</strong></p>
            <p className="vs-card-body">6–18 months of custom dev</p>
            <p className="vs-card-body">$50,000–$500,000 in project costs</p>
            <p className="vs-card-body">Clunky WebAR apps with poor UX</p>
            <p className="vs-card-body">Vendor lock-in &amp; platform dependency</p>
            <div className="vs-divider" />
            <p><strong>✅ With VictorShell</strong></p>
            <p className="vs-card-body">Deploy in under 30 minutes</p>
            <p className="vs-card-body">1-month free pilot, flexible custom plans</p>
            <p className="vs-card-body">60 FPS WebGPU-first, zero plugins</p>
            <p className="vs-card-body">API-first, platform agnostic</p>
          </GlassCard>
        </div>
      </section>

      {/* ── Tech Pillars ─────────────────────────────────────────────── */}
      <section className="vs-section-band">
        <div className="vs-section-band-inner">
          <p className="vs-eyebrow vs-eyebrow--blue vs-eyebrow--center">Technology</p>
          <h2 className="vs-section-title vs-section-title--center">
            Six Engineering Pillars
          </h2>
          <div className="vs-grid">
            {PILLARS.map(p => (
              <GlassCard key={p.title}>
                <div className="vs-card-icon">{p.icon}</div>
                <h3 className="vs-card-title">{p.title}</h3>
                <p className="vs-card-body">{p.desc}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── Roadmap ────────────────────────────────────────────────────── */}
      <section className="vs-section">
        <div className="vs-grid-2">
          <div>
            <p className="vs-eyebrow vs-eyebrow--pink">The Roadmap</p>
            <h2 className="vs-section-title">
              Pioneering the Next Era of Spatial Commerce
            </h2>
            <p className="vs-solution-desc">
              Next, we're expanding beyond single-product viewers into multi-user showrooms and edge AI workflows.
            </p>
          </div>
          <div className="vs-stack">
            <GlassCard>
              <div className="vs-card-icon--sm">🏛️</div>
              <h4 className="vs-card-title">3D Virtual Exhibitions</h4>
              <p className="vs-card-body">
                Browser-based multiplayer showrooms for trade shows and flagship stores—no app required.
              </p>
            </GlassCard>
            <GlassCard>
              <div className="vs-card-icon--sm">🧠</div>
              <h4 className="vs-card-title">Local On-Device AI</h4>
              <p className="vs-card-body">
                Edge AI running directly in WebGPU/WebNN for fast, private spatial assistance.
              </p>
            </GlassCard>
            <GlassCard>
              <div className="vs-card-icon--sm">🎲</div>
              <h4 className="vs-card-title">Interactive 3D Learning</h4>
              <p className="vs-card-body">
                Browser-based educational 3D experiences and classic games reimagined in real-time 3D.
              </p>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* ── CTA ───────────────────────────────────────────────────────── */}
      <section className="vs-section vs-section--narrow">
        <p className="vs-eyebrow">Get Started</p>
        <h2 className="vs-section-title">
          Ready to bring your products to life in 3D?
        </h2>
        <p className="vs-solution-desc">
          Start with a free 1-month trial or talk to our team about custom setups.
        </p>
        <div className="vs-row vs-row--center">
          <Link to="/contact" className="cta-button primary large">
            Contact Sales
          </Link>
          <Link to="/pilot" className="cta-button secondary large">
            Start Free →
          </Link>
        </div>
      </section>

      <Footer />
    </>
  );
};
