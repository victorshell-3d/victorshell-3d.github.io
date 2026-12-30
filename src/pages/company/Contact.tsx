import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Alert, Button, Checkbox, GlassCard, Input, PageContainer, PageHeader, Select, Stack, Textarea } from '../../components/ui';
import { BACKEND_ENABLED, openInquiryEmail, submitToGoogleSheet } from '../../config/backend';

export const Contact = () => {
  const [formData, setFormData] = useState({ name: '', email: '', company: '', message: '', platform: '' });
  const [consent, setConsent] = useState(false);
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) return;
    if (!BACKEND_ENABLED) {
      setStatus('submitting');
      const ok = await submitToGoogleSheet({
        type: 'Sales',
        name: formData.name,
        email: formData.email,
        org: formData.company,
        category: formData.platform || 'Shopify',
        message: formData.message,
      });
      if (ok) {
        setStatus('success');
        setFormData({ name: '', email: '', company: '', message: '', platform: '' });
      } else {
        openInquiryEmail(`VictorShell Sales Inquiry — ${formData.name || 'New Lead'}`, {
          Name: formData.name,
          Email: formData.email,
          Platform: formData.platform || 'Shopify',
          Message: formData.message,
        });
        setStatus('error');
      }
      return;
    }
    setStatus('submitting');
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });
      if (response.ok) {
        setStatus('success');
        setFormData({ name: '', email: '', company: '', message: '', platform: '' });
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  };

  return (
    <>
      <Helmet>
        <title>Contact Sales | VictorShell</title>
        <meta name="description" content="Get in touch with the VictorShell team to discuss your custom 3D configurator needs." />
      </Helmet>

      <Navbar />

      <PageContainer size="sm">
        <PageHeader
          title="Contact"
          highlight="Sales"
          subtitle="Tell us about your store or project. We reply within 24 hours."
          align="center"
        />

        {status === 'success' ? (
          <Alert variant="success">
            Thank you! Your message has been received successfully. Our team will be in touch shortly.
          </Alert>
        ) : (
          <GlassCard>
            <form onSubmit={handleContactSubmit}>
              <Stack gap="md">
                <Input
                  label="Full Name"
                  type="text"
                  placeholder="John Doe"
                  required
                  value={formData.name}
                  onChange={e => setFormData({...formData, name: e.target.value})}
                />
                <Input
                  label="Business Email"
                  type="email"
                  placeholder="john@example.com"
                  required
                  value={formData.email}
                  onChange={e => setFormData({...formData, email: e.target.value})}
                />
                <Select
                  label="E-Commerce Platform"
                  options={['Shopify', 'WooCommerce', 'Magento', 'BigCommerce', 'Custom / Other']}
                  value={formData.platform || 'Shopify'}
                  onChange={e => setFormData({...formData, platform: e.target.value})}
                />
                <Textarea
                  label="Project Details"
                  rows={4}
                  placeholder="Tell us about your vision..."
                  required
                  value={formData.message}
                  onChange={e => setFormData({...formData, message: e.target.value})}
                />
                <Checkbox
                  checked={consent}
                  onChange={setConsent}
                  required
                  label={
                    <>
                      I agree to the{' '}
                      <Link to="/privacy-policy" style={{ color: 'var(--accent-1)', textDecoration: 'none', fontWeight: 600 }}>
                        Privacy Policy
                      </Link>{' '}
                      and consent to GDPR data processing.
                    </>
                  }
                />
                {status === 'error' && (
                  <Alert variant="warning">Message failed to send. Please try again or email us directly.</Alert>
                )}
                <Button type="submit" variant="primary" fullWidth disabled={status === 'submitting'}>
                  {status === 'submitting' ? 'Sending...' : 'Send Message'}
                </Button>
              </Stack>
            </form>
          </GlassCard>
        )}
      </PageContainer>
      <Footer />
    </>
  );
};
