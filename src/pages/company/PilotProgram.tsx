import React, { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Alert, Button, Checkbox, GlassCard, Input, Select, Stack, Textarea } from '../../components/ui';
import { BACKEND_ENABLED, openInquiryEmail, submitToGoogleSheet } from '../../config/backend';

const PILOT_PERKS = [
  {
    icon: '🎁',
    title: 'Free 1-Month Commercial License',
    description: 'Full access to the VictorShell 3D suite free for 1 month.'
  },
  {
    icon: '⚙️',
    title: 'Direct Setup Support',
    description: 'Hands-on help preparing your models and embedding the SDK.'
  },
  {
    icon: '⚡',
    title: 'Lightweight Embed',
    description: 'Fast load times alongside your existing product galleries with no native app required.'
  },
  {
    icon: '💎',
    title: 'Priority Requests',
    description: 'Influence our roadmap with custom workflows tailored to your store.'
  },
  {
    icon: '🏅',
    title: 'Pioneer Partner Badge',
    description: 'Display the official VictorShell Partner badge on your storefront.'
  },
  {
    icon: '🎯',
    title: '20–30% Renewal Discount',
    description: 'Lock in a founder discount if you continue after your pilot.'
  },
  {
    icon: '📰',
    title: 'Featured Case Study',
    description: 'Optional co-branded case study highlighting your store.'
  },
  {
    icon: '🚀',
    title: 'Early App Access',
    description: 'First access to upcoming VictorShell 3D apps and tools.'
  }
];

const CATEGORY_OPTIONS = [
  { value: 'Sportswear', label: 'Sportswear & Team Apparel' },
  { value: 'Jewelry', label: 'Jewelry & Gemstone Rings' },
  { value: 'Eyewear', label: 'Eyewear & Sunglasses' },
  { value: 'Packaging', label: 'Packaging & Custom Boxes' },
  { value: 'Furniture', label: 'Furniture & Home Decor' }
];

const TRAFFIC_OPTIONS = [
  { value: 'Under 10k', label: 'Under 10,000 visitors/mo' },
  { value: '10k-50k', label: '10,000 - 50,000 visitors/mo' },
  { value: '50k-200k', label: '50,000 - 200,000 visitors/mo' },
  { value: '200k+', label: '200,000+ visitors/mo' }
];

export const PilotProgram: React.FC = () => {
  const [formData, setFormData] = useState({
    storeName: '',
    email: '',
    storeUrl: '',
    productCategory: 'Sportswear',
    monthlyTraffic: '10k-50k',
    notes: ''
  });
  const [consent, setConsent] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!BACKEND_ENABLED) {
      const ok = await submitToGoogleSheet({
        type: 'Pilot',
        email: formData.email,
        org: formData.storeName,
        url: formData.storeUrl,
        category: formData.productCategory,
        traffic: formData.monthlyTraffic,
        message: formData.notes,
      });
      if (!ok) {
        openInquiryEmail(`Pilot Program Application — ${formData.storeName || 'Store'}`, {
          Store: formData.storeName,
          Email: formData.email,
          URL: formData.storeUrl,
          Category: formData.productCategory,
          'Monthly Traffic': formData.monthlyTraffic,
          Notes: formData.notes,
        });
      }
      setSubmitted(true);
      return;
    }
    try {
      await fetch('/api/pilot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify(formData)
      });
      setSubmitted(true);
    } catch {
      setSubmitted(true);
    }
  };

  return (
    <>
      <Helmet>
        <title>Design Partner Pilot Program | VictorShell 3D Commerce</title>
        <meta name="description" content="Apply for the VictorShell Design Partner Pilot Program. Receive a free 1-month commercial license for the full VictorShell 3D Configurator suite for your Shopify or WooCommerce store." />
      </Helmet>

      <Navbar />

      {/* Hero Section */}
      <section className="vs-hero-banner" style={{ borderBottom: 'none', paddingBottom: '3.5rem' }}>
        <div style={{ marginBottom: '1.5rem' }}>
          <span className="vs-badge vs-badge--cyan">
            1-MONTH FREE COMMERCIAL PILOT
          </span>
        </div>
        <h1>
          Add{' '}
          <span style={{ background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-blue))', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            3D &amp; AR
          </span>{' '}
          to Your Store — Free
        </h1>
        <p className="vs-hero-lead" style={{ maxWidth: '640px', marginBottom: 0 }}>
          Get a <strong style={{ color: 'var(--accent-cyan)' }}>free 1-month commercial license</strong>, setup help, and a 20–30% renewal discount in exchange for honest feedback.
        </p>
      </section>

      {/* Perks Grid */}
      <section className="vs-section" style={{ paddingTop: '1rem' }}>
        <div className="vs-grid">
          {PILOT_PERKS.map((p, idx) => (
            <GlassCard key={idx}>
              <div className="vs-card-icon">{p.icon}</div>
              <h3 className="vs-card-title" style={{ fontSize: '1.2rem' }}>{p.title}</h3>
              <p className="vs-card-body">{p.description}</p>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* Application Form Section */}
      <section className="vs-section" style={{ maxWidth: '720px', paddingTop: '1rem', paddingBottom: '6rem' }}>
        <GlassCard featured>
          <h2 style={{ fontSize: 'clamp(1.4rem, 3vw, 1.75rem)', fontWeight: 700, color: 'var(--text-main)', marginBottom: '0.5rem', textAlign: 'center', fontFamily: 'var(--font-display)' }}>
            Apply for Your Free 1-Month Commercial License
          </h2>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', textAlign: 'center', marginBottom: '2rem' }}>
            Applications are reviewed within 24 hours.
          </p>

          {submitted ? (
            <Alert variant="success">
              <div style={{ textAlign: 'center', padding: '1rem' }}>
                <span style={{ fontSize: '2.5rem', display: 'block', marginBottom: '0.75rem' }}>🛍️</span>
                <h3 style={{ color: 'var(--accent-cyan)', fontSize: '1.35rem', marginBottom: '0.5rem' }}>Application Received!</h3>
                <p style={{ color: 'var(--text-secondary)', margin: 0 }}>Thank you for applying. Our technical team will review your store and issue your 1-month commercial license within 24 hours.</p>
              </div>
            </Alert>
          ) : (
            <form onSubmit={handleSubmit}>
              <Stack gap="md">
                <Input
                  label="Store or Brand Name *"
                  required
                  type="text"
                  value={formData.storeName}
                  onChange={e => setFormData({ ...formData, storeName: e.target.value })}
                  placeholder="Aura Athleticwear"
                />
                <Input
                  label="Work Email *"
                  required
                  type="email"
                  value={formData.email}
                  onChange={e => setFormData({ ...formData, email: e.target.value })}
                  placeholder="founder@auraapparel.com"
                />
                <Input
                  label="Store URL *"
                  required
                  type="url"
                  value={formData.storeUrl}
                  onChange={e => setFormData({ ...formData, storeUrl: e.target.value })}
                  placeholder="https://aurastore.com"
                />
                <Select
                  label="Product Category"
                  options={CATEGORY_OPTIONS}
                  value={formData.productCategory}
                  onChange={e => setFormData({ ...formData, productCategory: e.target.value })}
                />
                <Select
                  label="Estimated Monthly Visitors"
                  options={TRAFFIC_OPTIONS}
                  value={formData.monthlyTraffic}
                  onChange={e => setFormData({ ...formData, monthlyTraffic: e.target.value })}
                />
                <Textarea
                  label="What 3D / AR feature do you need most?"
                  rows={3}
                  value={formData.notes}
                  onChange={e => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Tell us about the 3D models or customizer features you want on your product pages..."
                />
                <Checkbox
                  checked={consent}
                  onChange={setConsent}
                  required
                  label={
                    <>
                      I agree to the{' '}
                      <Link to="/privacy" style={{ color: 'var(--accent-cyan)', textDecoration: 'none', fontWeight: 600 }}>
                        Privacy Policy
                      </Link>{' '}
                      and consent to the processing of my personal data in accordance with the GDPR requirements.
                    </>
                  }
                />
                <Button type="submit" variant="primary" size="lg" fullWidth>
                  Apply for Free Pilot Access
                </Button>
              </Stack>
            </form>
          )}
        </GlassCard>
      </section>

      <Footer />
    </>
  );
};
