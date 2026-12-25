import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { GlassCard, PageContainer } from '../../components/ui';
import { Cpu, Battery, Code2, Globe, Cuboid, Zap } from 'lucide-react';

// ── Data ────────────────────────────────────────────────────────────────────

const CAPABILITIES = [
  {
    icon: <Zap size={32} color="var(--accent-pink)" />,
    title: 'WebGPU-First Engine',
    subtitle: 'Beyond Legacy WebGL',
    body: 'Built on Three.js Shading Language (TSL) for fast WebGPU rendering, with automatic WebGL 2.0 fallback on older devices.',
  },
  {
    icon: <Cuboid size={32} color="var(--accent-purple)" />,
    title: 'Client-Side Refraction',
    subtitle: 'Zero Cloud Rendering Costs',
    body: 'Real-time diamond dispersion and reflections run directly on the shopper’s device—no expensive render servers.',
  },
  {
    icon: <Battery size={32} color="var(--status-success)" />,
    title: 'Battery Saver Mode',
    subtitle: 'On-Demand Rendering',
    body: 'Pauses GPU work when the scene is idle and wakes instantly on interaction for cooler, longer mobile sessions.',
  },
  {
    icon: <Globe size={32} color="var(--accent-blue)" />,
    title: 'Root-Domain Licensing',
    subtitle: 'One Key Per Brand',
    body: 'Use one license across staging, subdomains, and regional TLDs without paying for extra seats.',
  },
  {
    icon: <Code2 size={32} color="var(--status-warning)" />,
    title: 'Headless SDK',
    subtitle: 'No Restrictive Iframes',
    body: 'Build custom React, Vue, or plain HTML interfaces directly over reactive engine state.',
  },
  {
    icon: <Cpu size={32} color="var(--status-error)" />,
    title: 'Offline Export & Caching',
    subtitle: 'OPFS & Standalone Bundles',
    body: 'Caches heavy 360° tour assets locally and exports standalone .zip bundles for simple static hosting.',
  },
];

// ── Component ───────────────────────────────────────────────────────────────

export const PlatformCapabilities = () => {
  return (
    <>
      <Helmet>
        <title>Core Capabilities | Trikomi Enterprise Engine</title>
        <meta name="description" content="Discover the Trikomi Engine: WebGPU architecture, client-side ray tracing, smart battery saving, and headless SDK integrations." />
      </Helmet>

      <Navbar />

      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section className="vs-hero-banner">
        <p className="vs-eyebrow vs-eyebrow--purple" style={{ marginBottom: '1.5rem' }}>
          The Trikomi Engine
        </p>
        <h1 style={{ maxWidth: '900px' }}>
          <span className="gradient-text">Enterprise Capabilities.</span>
          <br />
          <span className="vs-gradient-text">Zero Compromises.</span>
        </h1>
        <p className="vs-hero-lead" style={{ maxWidth: '640px' }}>
          A high-performance WebGPU 3D stack engineered for fast, reliable e-commerce.
        </p>
        <div className="vs-row vs-row--center">
          <Link to="/contact" className="cta-button primary large">
            Speak to Engineering
          </Link>
          <Link to="/pilot" className="cta-button secondary large">
            Join Pilot Program
          </Link>
        </div>
      </section>

      {/* ── Capabilities Grid ────────────────────────────────────────── */}
      <PageContainer size="lg">
        <div className="vs-grid">
          {CAPABILITIES.map((cap, idx) => (
            <GlassCard key={idx}>
              <div className="vs-icon-box">{cap.icon}</div>
              <h3 className="vs-card-title" style={{ fontSize: '1.35rem', marginBottom: '0.4rem' }}>{cap.title}</h3>
              <h4 style={{ fontSize: '0.78rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '1rem', fontFamily: 'var(--font-mono)' }}>
                {cap.subtitle}
              </h4>
              <p className="vs-card-body" style={{ lineHeight: 1.65, fontSize: '0.95rem', margin: 0 }}>
                {cap.body}
              </p>
            </GlassCard>
          ))}
        </div>
      </PageContainer>

      <Footer />
    </>
  );
};
