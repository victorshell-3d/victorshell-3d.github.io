import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { GlassCard } from '../../components/ui';

// ── Data ────────────────────────────────────────────────────────────────────

const MARKET_STATS = [
  { value: '$47B', label: 'Global 3D Commerce Market by 2030', source: 'Grand View Research' },
  { value: '94%', label: 'Consumers more likely to buy with 3D/AR', source: 'Shopify Research' },
  { value: '40%', label: 'Reduction in product returns with 3D', source: 'Harvard Business Review' },
  { value: '10x', label: 'ROI compared to traditional photography', source: 'Industry Avg.' },
];

const COMPETITOR_TABLE = [
  { feature: 'Business Model', victorshell: 'SaaS — subscribe & embed', others: 'Custom agency project' },
  { feature: 'Modules', victorshell: '6+ on one platform', others: '1–2 per vendor' },
  { feature: 'Plans', victorshell: 'Free pilot + custom setup', others: '$10K–$200K custom quote' },
  { feature: 'Integration', victorshell: '<30 minutes (SDK / API)', others: '6–18 months' },
  { feature: 'Renderer', victorshell: 'Three.js + WebGPU', others: 'Legacy WebGL' },
  { feature: 'Mobile FPS', victorshell: '60 FPS target', others: '15–25 FPS on budget devices' },
  { feature: 'Domain-Locked Keys', victorshell: '✅ RS256 JWT per root domain', others: '❌ Basic or none' },
  { feature: 'Offline Fail-Safe', victorshell: 'Keeps rendering on timeout', others: 'Fails if server is down' },
  { feature: 'Free Trial', victorshell: '✅ 1 month, no card', others: 'Demo call required' },
];

const WHY_ITEMS = [
  {
    number: '01',
    title: 'A Full SaaS Platform, Not a One-Off Tool',
    body: 'Skip bespoke agency projects. Get domain-locked API keys and a modern WebGPU stack ready to embed.',
    tag: 'PLATFORM',
  },
  {
    number: '02',
    title: 'One Platform. One API Key.',
    body: '3D Viewer, Jewelry, Sportswear, Packaging, Eyewear Try-On, and 360° Tours—all powered by one unified WebGPU engine and API.',
    tag: 'ALL-IN-ONE',
  },
  {
    number: '03',
    title: 'Live in 30 Minutes, Not 6 Months',
    body: 'Embed quickly with our drop-in widget or build custom UI with the headless Trikomi SDK.',
    tag: 'SPEED',
  },
  {
    number: '04',
    title: 'Built to Scale With You',
    body: 'Same enterprise infrastructure for growing DTC stores and global retailers, tailored to your store needs.',
    tag: 'SCALE',
  },
  {
    number: '05',
    title: 'Domain-Locked Security',
    body: 'RS256 JWT keys lock each viewer to your root domain so competitors cannot embed or reuse your assets.',
    tag: 'SECURITY',
  },
  {
    number: '06',
    title: 'Flexible, Startup-Friendly Plans',
    body: 'Start with a free 1-month pilot and scale into a plan tailored to your store—no long sales cycles.',
    tag: 'GLOBAL',
  },
];

const GLOBAL_IMPACT = [
  { icon: '🏭', title: 'In-House R&D', body: 'WebGPU engine, custom shaders, and SaaS platform built by our own engineering team.' },
  { icon: '💱', title: 'Global Reach', body: 'Serving e-commerce brands across the US, EU, Middle East, and Asia.' },
  { icon: '🏪', title: 'Accessible 3D', body: 'Brings interactive product visuals to small brands without six-figure budgets.' },
  { icon: '🛡️', title: 'Flexible Plans', body: 'Custom plans tailored to your store, starting with a free 1-month pilot.' },
  { icon: '🧑‍💻', title: 'Specialist Team', body: 'Graphics engineers, WebGPU specialists, and SaaS architects.' },
  { icon: '🌐', title: 'Web-Native First', body: 'Runs straight in modern browsers with zero app installs.' },
];

// ── Component ───────────────────────────────────────────────────────────────

export const WhyVictorShell = () => {
  return (
    <>
      <Helmet>
        <title>Why VictorShell | India's WebGPU-First 3D Commerce Platform</title>
        <meta name="description" content="Why VictorShell wins: proprietary WebGPU engine, complete 3D commerce suite on one platform, 30-minute integration, and enterprise security." />
      </Helmet>

      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="vs-hero-banner">
        <p className="vs-eyebrow vs-eyebrow--pink" style={{ marginBottom: '1.5rem' }}>
          The Case for VictorShell
        </p>
        <h1 style={{ maxWidth: '900px' }}>
          Why the World's Brands<br />
          <span style={{ background: 'linear-gradient(90deg, var(--accent-pink), var(--accent-purple), var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Choose VictorShell
          </span>
        </h1>
        <p className="vs-hero-lead" style={{ maxWidth: '620px' }}>
          A WebGPU-first 3D engine, a full suite of configurators, and 30-minute integration—built for modern e-commerce.
        </p>
        <div className="vs-row vs-row--center">
          <Link to="/pilot" className="cta-button primary large">
            Start Free Trial
          </Link>
          <Link to="/contact" className="cta-button secondary large">
            Talk to Sales
          </Link>
        </div>
      </section>

      {/* ── Market Stats ─────────────────────────────────────────────── */}
      <section className="vs-section-band">
        <div className="vs-section-band-inner">
          <p className="vs-eyebrow vs-eyebrow--center" style={{ marginBottom: '3rem' }}>
            Market Context
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 220px), 1fr))', gap: '1.5rem' }}>
            {MARKET_STATS.map(s => (
              <GlassCard key={s.label} style={{ textAlign: 'center', padding: '2rem' }}>
                <div style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, var(--accent-pink), var(--accent-purple))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: '0.5rem' }}>
                  {s.value}
                </div>
                <p style={{ color: 'var(--text-main)', fontWeight: 600, fontSize: '0.9rem', marginBottom: '0.4rem', lineHeight: 1.4 }}>{s.label}</p>
                <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', fontFamily: 'var(--font-mono)', margin: 0 }}>{s.source}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── 6 Reasons ────────────────────────────────────────────────── */}
      <section className="vs-section" style={{ maxWidth: '1000px' }}>
        <p className="vs-eyebrow">Six Reasons</p>
        <h2 className="vs-section-title" style={{ marginBottom: '3rem' }}>
          The VictorShell Advantage
        </h2>
        <div>
          {WHY_ITEMS.map((item) => (
            <div key={item.number} className="vs-reason-row">
              <div className="vs-reason-num">{item.number}</div>
              <div>
                <span className="vs-tag-pill">{item.tag}</span>
                <h3 className="vs-card-title" style={{ fontSize: '1.25rem' }}>{item.title}</h3>
                <p className="vs-card-body" style={{ lineHeight: 1.85, fontSize: '0.95rem', margin: 0 }}>
                  {item.body}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Competitor Comparison ─────────────────────────────────────── */}
      <section className="vs-section-band">
        <div className="vs-section-band-inner" style={{ maxWidth: '1100px' }}>
          <p className="vs-eyebrow vs-eyebrow--center">Competitive Landscape</p>
          <h2 className="vs-section-title vs-section-title--center">
            VictorShell vs. The Market
          </h2>
          <div className="vs-comparison-wrap">
            <table className="vs-comparison-table">
              <thead>
                <tr>
                  <th>FEATURE</th>
                  <th className="vs-comparison-table__hl">VICTORSHELL</th>
                  <th>TYPICAL ALTERNATIVES</th>
                </tr>
              </thead>
              <tbody>
                {COMPETITOR_TABLE.map((row) => (
                  <tr key={row.feature}>
                    <td className="vs-comparison-table__feature">{row.feature}</td>
                    <td className="vs-comparison-table__hl">{row.victorshell}</td>
                    <td>{row.others}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── Global Impact ─────────────────────────────────────────────── */}
      <section className="vs-section">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '3rem', alignItems: 'start' }}>
          <div>
            <p className="vs-eyebrow" style={{ color: 'var(--status-warning-text)' }}>
              🌍 Global Vision
            </p>
            <h2 className="vs-section-title">
              Engineering Excellence.<br />Global Scale.
            </h2>
            <p className="vs-solution-desc" style={{ marginBottom: 0 }}>
              We focus on product engineering—not agency services—so any brand can launch fast, interactive 3D without heavy budgets.
            </p>
          </div>
          <div className="vs-impact-grid">
            {GLOBAL_IMPACT.map(item => (
              <GlassCard key={item.title} style={{ padding: '1.5rem' }}>
                <div className="vs-card-icon--sm">{item.icon}</div>
                <h4 className="vs-card-title" style={{ fontSize: '0.9rem', marginBottom: '0.5rem' }}>{item.title}</h4>
                <p className="vs-card-body" style={{ fontSize: '0.82rem', lineHeight: 1.65, margin: 0 }}>{item.body}</p>
              </GlassCard>
            ))}
          </div>
        </div>
      </section>

      {/* ── Final CTA ─────────────────────────────────────────────────── */}
      <section className="vs-section-band" style={{ borderBottom: 'none', textAlign: 'center', background: 'radial-gradient(ellipse at 50% 100%, var(--accent-bg-subtle) 0%, transparent 70%)' }}>
        <div className="vs-section--narrow" style={{ margin: '0 auto' }}>
          <h2 className="vs-section-title">
            The Question Isn't <em>Why</em> VictorShell.
          </h2>
          <p className="vs-solution-desc" style={{ maxWidth: '540px', margin: '0 auto 2.5rem' }}>
            Give shoppers interactive 3D instead of flat product photos.
          </p>
          <div className="vs-row vs-row--center">
            <Link to="/pilot" className="cta-button primary large">
              Start Free — No Card Required
            </Link>
            <Link to="/about-us" className="cta-button secondary large">
              Our Story →
            </Link>
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};
