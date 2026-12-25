import React from 'react';
import { Helmet } from 'react-helmet-async';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { GlassCard, PageContainer, PageHeader } from '../../components/ui';

export const TermsAndConditions: React.FC = () => {
  return (
    <>
      <Helmet>
        <title>Terms and Conditions | VictorShell</title>
        <meta name="description" content="VictorShell Terms of Service and usage conditions." />
      </Helmet>

      <Navbar />

      <PageContainer size="md">
        <PageHeader
          title="Terms &"
          highlight="Conditions"
          subtitle={`Last updated: ${new Date().toLocaleDateString()}`}
        />

        <GlassCard>
          <div className="vs-prose">
            <p>
              Welcome to VictorShell. By accessing or using our website, software, or services, you agree to be bound by these Terms and Conditions. Please read them carefully.
            </p>

            <h2>1. Use of Services</h2>
            <p>
              VictorShell provides cloud-based 3D WebGL product configurators and related engineering services. You may use our services solely for your internal business operations and e-commerce integrations, in accordance with these Terms and any applicable subscription plans.
            </p>
            <p>
              You agree not to reverse engineer, decompile, or attempt to extract the source code of our 3D viewer, backend infrastructure, or proprietary rendering engine.
            </p>

            <h2>2. Account Registration and Security</h2>
            <p>
              To access certain features of the service, you must register for an account. You are responsible for maintaining the confidentiality of your account credentials (including API keys) and for all activities that occur under your account. You must notify us immediately of any unauthorized use.
            </p>

            <h2>3. Subscription, Licensing & API Keys</h2>
            <p>
              Access to premium 3D configurator rendering APIs requires an active subscription. Each base subscription grants license entitlement for designated production domain names.
            </p>
            <p>
              <strong>API Key Revocation & Regeneration Limit:</strong> To protect platform integrity and prevent unauthorized key distribution, each base subscription seat permits a maximum of <strong>three (3) API key revocations/regenerations</strong>. After reaching this limit, API key regeneration is locked. Subscribers requiring additional key rotations or secondary staging/production domains must purchase an <strong>Extra Domain Seat (+50% base rate)</strong>.
            </p>

            <h2>4. Domain Authorization & Anti-Abuse</h2>
            <p>
              API keys issue ES256 cryptographically-signed JWT licenses scoped to your configured domains. Our domain normalizer matches exact hostnames including subdomains and multi-part ccTLDs (e.g., <code>.co.uk</code>, <code>.com.au</code>, <code>.co.in</code>). Attempting to bypass domain validation or execute client-side rendering on unauthorized hostnames is a violation of these Terms.
            </p>

            <h2>5. Intellectual Property</h2>
            <p>
              VictorShell retains all intellectual property rights in our platform, code, and generic 3D assets provided as part of the service. You retain all rights to any custom 3D models, textures, logos, and data you upload to the platform. By uploading content, you grant us a limited license to host and serve that content solely to provide the service to you.
            </p>

            <h2>6. Limitation of Liability</h2>
            <p>
              To the maximum extent permitted by law, VictorShell shall not be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising out of your use of the service.
            </p>

            <h2>7. Termination</h2>
            <p>
              We may suspend or terminate your access to the service at any time, with or without cause, including for violations of these Terms. Upon termination, your right to use the service will immediately cease.
            </p>

            <h2>8. Changes to Terms</h2>
            <p>
              We reserve the right to modify these Terms at any time. We will notify you of any material changes by posting the new Terms on this site. Your continued use of the service after any such changes constitutes your acceptance of the new Terms.
            </p>

            <h2>9. Contact Us</h2>
            <p>
              If you have any questions about these Terms, please contact us at:<br />
              <strong>legal@victorshell.com</strong>
            </p>
          </div>
        </GlassCard>
      </PageContainer>
      <Footer />
    </>
  );
};
